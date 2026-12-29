const RESPONSE_SHEET_NAME = "Reponses RSVP";
const RESPONSE_HEADERS = [
  "Prenom",
  "Nom",
  "Presence",
  "Alimentation",
  "Musique",
  "Note",
  "id",
  "Date"
];
const REQUIRED_EXISTING_HEADERS = ["Prenom", "Presence", "Alimentation", "Note", "Date"];
const MAX_GUESTS_PER_RESPONSE = 10;

function doGet() {
  return HtmlService.createTemplateFromFile("Form")
    .evaluate()
    .setTitle("Réponse à l’invitation")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function normalizeGuestName(value) {
  return String(value || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function guestNameKey(firstName, lastName) {
  return JSON.stringify(["name", normalizeGuestName(firstName), normalizeGuestName(lastName)]);
}

function getSubmittedGuestKeys(responseSheet) {
  const keys = new Set();
  if (!responseSheet || responseSheet.getLastRow() < 2) return keys;

  const lastColumn = responseSheet.getLastColumn();
  const headers = responseSheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  const firstNameColumn = headers.indexOf("Prenom");
  const lastNameColumn = headers.indexOf("Nom");
  if (firstNameColumn < 0) {
    throw new Error("La colonne des prénoms est introuvable dans la feuille RSVP.");
  }

  const responseRows = responseSheet
    .getRange(2, 1, responseSheet.getLastRow() - 1, lastColumn)
    .getValues();
  responseRows.forEach((row) => {
    const firstName = normalizeGuestName(row[firstNameColumn]);
    if (!firstName) return;

    const lastName = lastNameColumn < 0 ? "" : normalizeGuestName(row[lastNameColumn]);
    if (lastName) {
      keys.add(guestNameKey(firstName, lastName));
    } else {
      keys.add(JSON.stringify(["legacy", firstName]));
    }
  });
  return keys;
}

function ensureResponseSchema(responseSheet) {
  if (responseSheet.getLastRow() === 0) {
    responseSheet.getRange(1, 1, 1, RESPONSE_HEADERS.length)
      .setValues([RESPONSE_HEADERS]);
    return;
  }

  const lastColumn = responseSheet.getLastColumn();
  const existingHeaders = responseSheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  if (existingHeaders.length === RESPONSE_HEADERS.length &&
      RESPONSE_HEADERS.every((header, index) => existingHeaders[index] === header)) return;

  const sourceColumns = {};
  existingHeaders.forEach((header, index) => {
    const normalizedHeader = header === "Groupe" ? "id" : header;
    if (!normalizedHeader) return;
    if (!RESPONSE_HEADERS.includes(normalizedHeader)) {
      throw new Error(`La colonne « ${normalizedHeader} » n’est pas reconnue dans la feuille RSVP.`);
    }
    if (sourceColumns[normalizedHeader] !== undefined) {
      throw new Error(`La colonne « ${normalizedHeader} » apparaît plusieurs fois dans la feuille RSVP.`);
    }
    sourceColumns[normalizedHeader] = index;
  });

  const missingRequiredHeader = REQUIRED_EXISTING_HEADERS.find((header) =>
    sourceColumns[header] === undefined);
  if (missingRequiredHeader) {
    throw new Error(`La colonne « ${missingRequiredHeader} » est introuvable dans la feuille RSVP.`);
  }

  const dataRowCount = responseSheet.getLastRow() - 1;
  const existingRows = dataRowCount > 0
    ? responseSheet.getRange(2, 1, dataRowCount, lastColumn).getValues()
    : [];
  const orderedRows = existingRows.map((row) => RESPONSE_HEADERS.map((header) => {
    const sourceColumn = sourceColumns[header];
    return sourceColumn === undefined ? "" : row[sourceColumn];
  }));
  responseSheet.getRange(
    1,
    1,
    orderedRows.length + 1,
    RESPONSE_HEADERS.length
  ).setValues([RESPONSE_HEADERS, ...orderedRows]);
}

function hasGuestAlreadySubmitted(keys, firstName, lastName) {
  const fullName = normalizeGuestName(`${firstName} ${lastName}`);
  return keys.has(guestNameKey(firstName, lastName)) ||
    keys.has(JSON.stringify(["legacy", fullName]));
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
      throw new Error(`Les informations ${index + 1} sont invalides.`);
    }

    const firstName = String(guest.firstName || "").trim().slice(0, 100);
    const lastName = String(guest.lastName || "").trim().slice(0, 100);
    const attendance = String(guest.attendance || "");
    const food = String(guest.food || "").trim().slice(0, 500);
    const music = String(guest.music || "").trim().slice(0, 200);
    if (!firstName) {
      throw new Error(`Indiquez le prénom ${index + 1}.`);
    }
    if (!lastName) {
      throw new Error(`Indiquez le nom de famille ${index + 1}.`);
    }
    if (!["yes", "no"].includes(attendance)) {
      throw new Error(`Indiquez la présence ${index + 1}.`);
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

    ensureResponseSchema(responseSheet);

    const submittedGuestKeys = getSubmittedGuestKeys(responseSheet);
    const namesInRequest = new Set();
    const duplicateNames = new Set();
    const repeatedNames = new Set();
    const guestsToSave = guests.filter((guest) => {
      const key = guestNameKey(guest.firstName, guest.lastName);
      if (hasGuestAlreadySubmitted(submittedGuestKeys, guest.firstName, guest.lastName)) {
        duplicateNames.add(`${guest.firstName} ${guest.lastName}`);
        return false;
      }
      if (namesInRequest.has(key)) {
        repeatedNames.add(`${guest.firstName} ${guest.lastName}`);
        return false;
      }
      namesInRequest.add(key);
      return true;
    });

    if (guestsToSave.length > 0) {
      const rows = guestsToSave.map((guest) => [
        guest.firstName,
        guest.lastName,
        guest.attendance,
        guest.food,
        guest.music,
        note,
        requestId,
        submittedAt
      ]);
      responseSheet.getRange(
        responseSheet.getLastRow() + 1,
        1,
        rows.length,
        RESPONSE_HEADERS.length
      ).setValues(rows);
    }

    return {
      savedCount: guestsToSave.length,
      duplicateGuests: Array.from(duplicateNames),
      repeatedGuests: Array.from(repeatedNames)
    };
  } finally {
    lock.releaseLock();
  }
}
