/* =========================================================
   Configuração do site
   ---------------------------------------------------------
   Preencha os campos abaixo (veja o README.md, passo 1).
   ========================================================= */

window.SITE_CONFIG = {

  /* URL do Web App do Google Apps Script que grava as
     confirmações na planilha. Cole aqui entre aspas.
     Ex.: "https://script.google.com/macros/s/AKfy.../exec" */
  rsvpEndpoint: "https://script.google.com/macros/s/AKfycbwGf7FwN4vZ03nM2N-tDX3Bz6YszwZgEC9A9I4WCo1YnzKxuwv9qFTMxbWnq3Fj_-VoxA/exec",

  /* Se o endpoint acima estiver vazio, o formulário oferece
     enviar a confirmação pelo WhatsApp. Informe o número
     com DDI + DDD, só dígitos. Ex.: "5565999999999" */
  whatsapp: "",

  /* Data e hora da cerimônia (usada na contagem regressiva
     e no arquivo de calendário). Cuiabá = UTC-4. */
  dataISO: "2027-01-22T19:00:00-04:00"
};
