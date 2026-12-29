const RESPONSE_SHEET_NAME = "Reponses RSVP";
const RESPONSE_HEADERS = [
  "Date",
  "Prenom",
  "Presence",
  "Alimentation",
  "Note",
  "Groupe"
];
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

    const name = String(guest.name || "").trim().slice(0, 200);
    const attendance = String(guest.attendance || "");
    const food = String(guest.food || "").trim().slice(0, 500);
    if (!name) {
      throw new Error(`Indiquez le nom de l’invité ${index + 1}.`);
    }
    if (!["yes", "no"].includes(attendance)) {
      throw new Error(`Indiquez la présence de l’invité ${index + 1}.`);
    }

    return {
      name,
      attendance: attendance === "yes" ? "Oui" : "Non",
      food: attendance === "yes" ? food : ""
    };
  });
  const note = String(payload.note || "").trim().slice(0, 1000);
  const groupId = Utilities.getUuid();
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
        .getRange(1, 1, 1, RESPONSE_HEADERS.length - 1)
        .getValues()[0];
      const expectedHeaders = RESPONSE_HEADERS.slice(0, -1);
      if (!expectedHeaders.every((header, index) => existingHeaders[index] === header)) {
        throw new Error("Les colonnes de la feuille des réponses ne correspondent pas.");
      }

      const groupHeader = responseSheet.getRange(1, RESPONSE_HEADERS.length).getValue();
      if (groupHeader && groupHeader !== "Groupe") {
        throw new Error("La colonne réservée au regroupement des invités est déjà utilisée.");
      }
      if (!groupHeader) {
        responseSheet.getRange(1, RESPONSE_HEADERS.length).setValue("Groupe");
      }
    }

    const rows = guests.map((guest) => [
      submittedAt,
      guest.name,
      guest.attendance,
      guest.food,
      note,
      groupId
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
