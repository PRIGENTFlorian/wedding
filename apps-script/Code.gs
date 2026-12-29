const RESPONSE_SHEET_NAME = "Reponses RSVP";
const RESPONSE_BASE_HEADERS = [
  "Date",
  "Prenom",
  "Presence",
  "Alimentation",
  "Note"
];
const RESPONSE_HEADERS = RESPONSE_BASE_HEADERS.concat(["id", "Nom", "Musique"]);
const MAX_GUESTS_PER_RESPONSE = 10;

function doGet() {
  return HtmlService.createTemplateFromFile("Form")
    .evaluate()
    .setTitle("Réponse à l’invitation")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function submitRsvp(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Réponse invalide.");
  }

  if (!Array.isArray(payload.guests) || payload.guests.length < 1 ||
      payload.guests.length > MAX_GUESTS_PER_RESPONSE) {
    throw new Error(`Une réponse doit contenir entre 1 et ${MAX_GUESTS_PER_RESPONSE} invités.`);
  }

  const guests = payload.guests.map((guest, index) => {
    if (!guest || typeof guest !== "object" || Array.isArray(guest)) {
      throw new Error(`Les informations de l’invité ${index + 1} sont invalides.`);
    }

    const firstName = String(guest.firstName || "").trim().slice(0, 100);
    const lastName = String(guest.lastName || "").trim().slice(0, 100);
    const attendance = String(guest.attendance || "");
    const food = String(guest.food || "").trim().slice(0, 500);
    const music = String(guest.music || "").trim().slice(0, 200);
    if (!firstName) {
      throw new Error(`Indiquez le prénom de l’invité ${index + 1}.`);
    }
    if (!lastName) {
      throw new Error(`Indiquez le nom de famille de l’invité ${index + 1}.`);
    }
    if (!["yes", "no"].includes(attendance)) {
      throw new Error(`Indiquez la présence de l’invité ${index + 1}.`);
    }

    return {
      firstName,
      lastName,
      attendance: attendance === "yes" ? "Oui" : "Non",
      food: attendance === "yes" ? food : "",
      music: attendance === "yes" ? music : ""
    };
  });
  const note = String(payload.note || "").trim().slice(0, 1000);
  const requestId = Utilities.getUuid();
  const submittedAt = new Date();

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let responseSheet = spreadsheet.getSheetByName(RESPONSE_SHEET_NAME);
    if (!responseSheet) {
      responseSheet = spreadsheet.insertSheet(RESPONSE_SHEET_NAME);
    }

    if (responseSheet.getLastRow() === 0) {
      responseSheet.getRange(1, 1, 1, RESPONSE_HEADERS.length)
        .setValues([RESPONSE_HEADERS]);
    } else {
      const existingHeaders = responseSheet
        .getRange(1, 1, 1, RESPONSE_BASE_HEADERS.length)
        .getValues()[0];
      if (!RESPONSE_BASE_HEADERS.every((header, index) => existingHeaders[index] === header)) {
        throw new Error("Les colonnes de la feuille des réponses ne correspondent pas.");
      }

      const idColumn = RESPONSE_BASE_HEADERS.length + 1;
      const idHeader = responseSheet.getRange(1, idColumn).getValue();
      if (idHeader && idHeader !== "Groupe" && idHeader !== "id") {
        throw new Error("La colonne réservée à l’identifiant des demandes est déjà utilisée.");
      }
      if (idHeader !== "id") {
        responseSheet.getRange(1, idColumn).setValue("id");
      }

      const lastNameColumn = idColumn + 1;
      const lastNameHeader = responseSheet.getRange(1, lastNameColumn).getValue();
      if (lastNameHeader && lastNameHeader !== "Nom") {
        throw new Error("La colonne réservée au nom de famille est déjà utilisée.");
      }
      if (!lastNameHeader) {
        responseSheet.getRange(1, lastNameColumn).setValue("Nom");
      }

      const musicColumn = lastNameColumn + 1;
      const musicHeader = responseSheet.getRange(1, musicColumn).getValue();
      if (musicHeader && musicHeader !== "Musique") {
        throw new Error("La colonne réservée aux musiques est déjà utilisée.");
      }
      if (!musicHeader) {
        responseSheet.getRange(1, musicColumn).setValue("Musique");
      }
    }

    const rows = guests.map((guest) => [
      submittedAt,
      guest.firstName,
      guest.attendance,
      guest.food,
      note,
      requestId,
      guest.lastName,
      guest.music
    ]);
    responseSheet.getRange(
      responseSheet.getLastRow() + 1,
      1,
      rows.length,
      RESPONSE_HEADERS.length
    ).setValues(rows);
  } finally {
    lock.releaseLock();
  }

  return { saved: true, guestCount: guests.length };
}
