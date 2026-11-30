/**
 * ============================================================
 *  Jovanil & Marenil — recebimento das confirmações
 * ------------------------------------------------------------
 *  Este script grava as respostas do site numa planilha
 *  do Google Sheets. Instruções completas no README.md.
 * ============================================================
 */

// Deixe vazio para usar a planilha onde este script está vinculado.
// Se preferir, cole aqui o ID da planilha (o trecho entre /d/ e /edit).
const SHEET_ID = "";

const ABA_PRESENCAS = "Presenças";
const ABA_RECADOS = "Recados";

const CABECALHO_PRESENCAS = [
  "Recebido em", "Nome", "Vai comparecer", "Adultos", "Crianças",
  "Telefone", "E-mail", "Recado"
];

const CABECALHO_RECADOS = ["Recebido em", "Nome", "Cidade", "Recado"];

function doPost(e) {
  try {
    const dados = JSON.parse(e.postData.contents);
    const planilha = SHEET_ID
      ? SpreadsheetApp.openById(SHEET_ID)
      : SpreadsheetApp.getActiveSpreadsheet();

    const agora = Utilities.formatDate(
      new Date(), "America/Cuiaba", "dd/MM/yyyy HH:mm"
    );

    if (dados.tipo === "recado") {
      const aba = garantirAba(planilha, ABA_RECADOS, CABECALHO_RECADOS);
      aba.appendRow([
        agora,
        dados.nome || "",
        dados.cidade || "",
        dados.recado || ""
      ]);
    } else {
      const aba = garantirAba(planilha, ABA_PRESENCAS, CABECALHO_PRESENCAS);
      aba.appendRow([
        agora,
        dados.nome || "",
        dados.presenca || "",
        dados.adultos || "",
        dados.criancas || "",
        dados.telefone || "",
        dados.email || "",
        dados.recado || ""
      ]);
    }

    return resposta({ ok: true });
  } catch (erro) {
    return resposta({ ok: false, erro: String(erro) });
  }
}

function doGet() {
  return resposta({ ok: true, mensagem: "Formulário do casamento ativo." });
}

function garantirAba(planilha, nome, cabecalho) {
  let aba = planilha.getSheetByName(nome);

  if (!aba) {
    aba = planilha.insertSheet(nome);
  }

  if (aba.getLastRow() === 0) {
    aba.appendRow(cabecalho);
    aba.getRange(1, 1, 1, cabecalho.length)
       .setFontWeight("bold")
       .setBackground("#f2e7d6");
    aba.setFrozenRows(1);
    aba.autoResizeColumns(1, cabecalho.length);
  }

  return aba;
}

function resposta(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
