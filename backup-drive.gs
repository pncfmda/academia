// Claudemir FIT — backup leve no Google Drive (Google Apps Script)
// Implantar como App da Web: Executar como "Eu", Acesso "Qualquer pessoa".
// Depois execute gerarLink() e cole o link no app (Calendário › Backup no Google Drive).
const PASTA = 'Claudemir FIT';
const ARQ = 'claudemir-fit-backup.json';

function chave() {
  const p = PropertiesService.getScriptProperties();
  let k = p.getProperty('K');
  if (!k) { k = Utilities.getUuid().replace(/-/g, ''); p.setProperty('K', k); }
  return k;
}
function pasta() {
  const it = DriveApp.getFoldersByName(PASTA);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PASTA);
}
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function doPost(e) {
  const b = JSON.parse(e.postData.contents);
  if (b.k !== chave()) return out({ ok: false, erro: 'chave' });
  const txt = JSON.stringify(b.dados);
  const it = pasta().getFilesByName(ARQ);
  if (it.hasNext()) it.next().setContent(txt); else pasta().createFile(ARQ, txt, 'application/json');
  return out({ ok: true, quando: new Date().toISOString(), bytes: txt.length });
}
function doGet(e) {
  if ((e.parameter || {}).k !== chave()) return out({ ok: false, erro: 'chave' });
  const it = pasta().getFilesByName(ARQ);
  if (!it.hasNext()) return out({ ok: true, dados: null });
  const f = it.next();
  return out({ ok: true, dados: JSON.parse(f.getBlob().getDataAsString()), quando: f.getLastUpdated() });
}
function gerarLink() {
  const link = ScriptApp.getService().getUrl().replace(/\/dev$/, '/exec') + '?k=' + chave();
  const nome = 'LINK DE CONEXÃO - copie e cole no app.txt';
  const it = pasta().getFilesByName(nome);
  if (it.hasNext()) it.next().setContent(link); else pasta().createFile(nome, link, 'text/plain');
  Logger.log('Link salvo na pasta Claudemir FIT');
}
