const RESPONSE_SHEET_NAME = "Reponses RSVP";
const RESPONSE_HEADERS = [
  "Date",
  "Prenom",
  "Presence",
  "Alimentation",
  "Note"
];

function doGet() {
  return HtmlService.createTemplateFromFile("Form")
    .evaluate()
    .setTitle("Réponse à l’invitation")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function submitRsvp(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("Réponse invalide.");
  }

  const name = String(payload.name || "").trim().slice(0, 200);
  const attendance = String(payload.attendance || "");
  const food = String(payload.food || "").trim().slice(0, 500);
  const note = String(payload.note || "").trim().slice(0, 1000);

  if (!name) {
    throw new Error("Indiquez votre nom.");
  }
  if (!["yes", "no"].includes(attendance)) {
    throw new Error("Veuillez indiquer votre présence.");
  }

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
      1,
      RESPONSE_HEADERS.length
    ).setValues([[
      new Date(),
      name,
      attendance === "yes" ? "Oui" : "Non",
      attendance === "yes" ? food : "",
      note
    ]]);
  } finally {
    lock.releaseLock();
  }

  return { saved: true };
}
