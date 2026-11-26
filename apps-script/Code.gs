const SHARED_GUEST_PASSWORD = "140527";
const RESPONSE_SHEET_NAME = "Reponses RSVP";
const RESPONSE_HEADERS = [
  "Date",
  "Id",
  "Prenom",
  "Presence",
  "Alimentation",
  "Note"
];

function doGet() {
  const template = HtmlService.createTemplateFromFile("Form");
  template.parentOriginsJson = JSON.stringify([
    "https://prigentflorian.github.io",
    "http://127.0.0.1:8765"
  ]);
  return template
    .evaluate()
    .setTitle("Réponse à l’invitation")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getInvitationData(identifier, password) {
  if (String(password || "") !== SHARED_GUEST_PASSWORD) {
    throw new Error("Identifiant ou mot de passe incorrect.");
  }

  const invited = findInvitationGuests_(identifier);
  if (!invited.guests.length) {
    throw new Error("Identifiant ou mot de passe incorrect.");
  }

  return invited;
}

function submitRsvp(payload) {
  if (!payload || String(payload.password || "") !== SHARED_GUEST_PASSWORD) {
    throw new Error("Identifiant ou mot de passe incorrect.");
  }

  const invitation = findInvitationGuests_(payload.identifier);
  if (!invitation.guests.length) {
    throw new Error("Invitation introuvable.");
  }

  const guestRows = invitation.guests.map((guest) => guest.rowNumber);
  const presentRows = Array.isArray(payload.presentRowNumbers)
    ? payload.presentRowNumbers.map(Number)
    : [];
  const presentSet = new Set(presentRows);
  if (
    presentSet.size !== presentRows.length ||
    presentRows.some((rowNumber) => !guestRows.includes(rowNumber))
  ) {
    throw new Error("La sélection des invités est invalide.");
  }

  const isGroup = invitation.hasGroupId;
  const attendanceResponse = String(payload.attendanceResponse || "");
  if (!isGroup) {
    if (
      !["yes", "no"].includes(attendanceResponse) ||
      (attendanceResponse === "yes" && presentRows.length !== 1) ||
      (attendanceResponse === "no" && presentRows.length !== 0) ||
      payload.partialAttendanceConfirmed
    ) {
      throw new Error("Veuillez indiquer votre présence.");
    }
  } else if (
    (attendanceResponse === "all" && presentRows.length !== guestRows.length) ||
    (attendanceResponse === "none" && presentRows.length !== 0) ||
    (
      attendanceResponse === "some" &&
      (
        presentRows.length === 0 ||
        presentRows.length === guestRows.length ||
        !payload.partialAttendanceConfirmed
      )
    ) ||
    !["all", "some", "none"].includes(attendanceResponse) ||
    (attendanceResponse !== "some" && payload.partialAttendanceConfirmed)
  ) {
    throw new Error("La réponse de présence est invalide.");
  }

  const foodByRow = payload.foodByRow || {};
  const note = String(payload.note || "").trim().slice(0, 1000);
  const responseRows = invitation.guests.map((guest, index) => {
    const present = presentSet.has(guest.rowNumber);
    const food = present
      ? String(foodByRow[String(guest.rowNumber)] || "").trim().slice(0, 500)
      : "";
    return [
      new Date(),
      invitation.identifier,
      guest.firstName,
      present ? "Oui" : "Non",
      food,
      index === 0 ? note : ""
    ];
  });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let responseSheet = spreadsheet.getSheetByName(RESPONSE_SHEET_NAME);
    if (!responseSheet) {
      responseSheet = spreadsheet.insertSheet(RESPONSE_SHEET_NAME);
      responseSheet.getRange(1, 1, 1, RESPONSE_HEADERS.length)
        .setValues([RESPONSE_HEADERS]);
    }
    responseSheet.getRange(
      responseSheet.getLastRow() + 1,
      1,
      responseRows.length,
      RESPONSE_HEADERS.length
    ).setValues(responseRows);
  } finally {
    lock.releaseLock();
  }

  return { saved: true };
}

function findInvitationGuests_(identifier) {
  const normalizedIdentifier = normalize_(identifier);
  if (!normalizedIdentifier) {
    throw new Error("Identifiant manquant.");
  }

  const sheet = getGuestSheet_();
  const values = sheet.getDataRange().getDisplayValues();
  if (values.length < 2) throw new Error("La liste d’invités est vide.");

  const headers = values[0].map((value) => normalize_(value));
  const idIndex = headers.indexOf("id");
  const firstNameIndex = headers.indexOf("prenom");
  if (idIndex < 0 || firstNameIndex < 0) {
    throw new Error("La feuille doit contenir les colonnes Id et Prenom.");
  }

  const guests = values.slice(1).map((row, index) => ({
    rowNumber: index + 2,
    id: String(row[idIndex] || "").trim(),
    firstName: String(row[firstNameIndex] || "").trim()
  })).filter((guest) => guest.firstName);

  const idMatches = guests.filter(
    (guest) => normalize_(guest.id) === normalizedIdentifier
  );
  if (idMatches.length) {
    return {
      identifier: idMatches[0].id,
      hasGroupId: true,
      guests: idMatches
    };
  }

  const nameMatches = guests.filter(
    (guest) => !guest.id && normalize_(guest.firstName) === normalizedIdentifier
  );
  return {
    identifier: nameMatches.length ? nameMatches[0].firstName : "",
    hasGroupId: false,
    guests: nameMatches
  };
}

function getGuestSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  for (const sheet of spreadsheet.getSheets()) {
    if (sheet.getName() === RESPONSE_SHEET_NAME) continue;

    const headers = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1))
      .getDisplayValues()[0]
      .map((value) => normalize_(value));
    if (headers.includes("id") && headers.includes("prenom")) return sheet;
  }
  throw new Error("Impossible de trouver la feuille d’invités.");
}

function normalize_(value) {
  return String(value || "").trim().toLocaleLowerCase("fr");
}
