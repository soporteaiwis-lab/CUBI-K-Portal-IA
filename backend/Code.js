/**
 * ============================================================================
 * BACKEND - GOOGLE APPS SCRIPT
 * Archivo: Code.gs
 * Despliegue: Implementar como Web App
 * ============================================================================
 */

/* 1. SERVIR LA APLICACIÓN WEB */
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('index')
      .setTitle('CUBI-K | Portal IA')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* 2. CONEXIÓN CON GEMINI API (v1.5 Flash) */
// Nota: Debes configurar la Clave de API en Propiedades del Script
const GEMINI_API_KEY = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

function callGeminiAPI(transcriptText, mode) {
  let prompt = "";
  
  if (mode === 'quiz') {
    prompt = `
      Actúa como un profesor experto. Basándote ÚNICAMENTE en la siguiente transcripción, 
      genera un objeto JSON con 5 preguntas de selección múltiple.
      Formato JSON esperado: [{"question": "...", "options": ["A","B","C","D"], "correctAnswer": 0}]
      Transcripción: ${transcriptText.substring(0, 10000)}... (truncado por límites)
    `;
  } else if (mode === 'summary') {
    prompt = `Resume la siguiente clase en 3 oraciones clave. Transcripción: ${transcriptText.substring(0, 5000)}`;
  }

  const payload = {
    contents: [{
      parts: [{ text: prompt }]
    }]
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    const response = UrlFetchApp.fetch(GEMINI_ENDPOINT, options);
    const json = JSON.parse(response.getContentText());
    const aiText = json.candidates[0].content.parts[0].text;
    
    // Limpieza básica de markdown si Gemini devuelve ```json ... ```
    if (mode === 'quiz') {
      const cleanJson = aiText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJson);
    }
    
    return aiText;
  } catch (e) {
    Logger.log("Error llamando a Gemini: " + e.toString());
    return null;
  }
}

/* 3. PERMISOS DE DRIVE Y METADATA DE VIDEO */
// Asegúrate de actualizar appsscript.json con "oauthScopes": ["https://www.googleapis.com/auth/drive.readonly"]

function fetchMeetContent(fileId) {
  try {
    const file = DriveApp.getFileById(fileId);
    return {
      title: file.getName(),
      mimeType: file.getMimeType(),
      owner: file.getOwner().getEmail(),
      url: file.getUrl(),
      // Nota: Para obtener la transcripción real de Meet, necesitaríamos buscar el archivo Docs asociado
      // que Meet guarda automáticamente en la misma carpeta o adjunto al evento de Calendar.
    };
  } catch (e) {
    throw new Error("No se pudo acceder al archivo. Verifica permisos o ID.");
  }
}

/* 4. GUARDAR EN SHEETS */
function saveClassToSheet(classData) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Clases');
  
  sheet.appendRow([
    classData.id,
    classData.title,
    classData.description,
    classData.phase,
    classData.week,
    classData.videoSource,
    classData.fileId,
    classData.thumbnailUrl,
    classData.transcript,
    classData.aiSummary,
    JSON.stringify(classData.quiz),
    JSON.stringify(classData.resources)
  ]);
  
  return { success: true };
}