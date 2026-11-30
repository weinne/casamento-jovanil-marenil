# Jovanil & Marenil — site do casamento

Site estático (HTML, CSS e JavaScript puros, sem build) para o casamento
religioso em **22 de janeiro de 2027, às 19h**, na Igreja Bom Jesus da Lapa —
Tijucal, Cuiabá/MT, com recepção no **Mirante das Torres**.

```
casamento-jovanil-marenil/
├── index.html                  página única
├── css/style.css               estilos
├── js/config.js                ⚙️  configuração (endpoint, WhatsApp, data)
├── js/main.js                  contagem regressiva, animações, formulários
├── assets/img/                 fotos já otimizadas
├── assets/fotos/               fotos originais do casal
├── assets/local/               fotos originais da igreja e do mirante
├── apps-script/Code.gs         script que grava as respostas no Google Sheets
└── casamento-jovanil-marenil.ics  arquivo "adicionar ao calendário"
```

---

## 1. Fazer a confirmação de presença funcionar

Como o site é estático, o formulário precisa de um lugar para guardar as
respostas. Usamos **Google Sheets + Apps Script** — gratuito, sem limite de
respostas e o casal acompanha tudo pelo celular. Leva uns 5 minutos.

1. Abra <https://sheets.new> e crie uma planilha chamada
   **“Casamento Jovanil e Marenil”**.
2. No menu, clique em **Extensões → Apps Script**.
3. Apague o conteúdo do editor e cole todo o arquivo
   [`apps-script/Code.gs`](apps-script/Code.gs).
4. Clique em **Implantar → Nova implantação**.
   - Tipo: **App da Web**
   - Executar como: **Eu**
   - Quem tem acesso: **Qualquer pessoa**
   - Clique em **Implantar**, autorize o acesso e **copie a URL** que termina
     em `/exec`.
5. Abra `js/config.js` e cole a URL em `rsvpEndpoint`:

   ```js
   rsvpEndpoint: "https://script.google.com/macros/s/AKfy.../exec",
   ```

6. Faça um teste: abra o site, envie uma confirmação e veja a linha aparecer
   na aba **Presenças** da planilha. Os recados vão para a aba **Recados**.

> **Alternativa sem planilha:** preencha `whatsapp: "5565999999999"` em
> `js/config.js`. Sem endpoint configurado, o botão envia a confirmação
> pronta pelo WhatsApp. O ideal é usar os dois.

---

## 2. Publicar

### GitHub Pages (grátis)

1. Crie um repositório, por exemplo `casamento-jovanil-marenil`.
2. Envie o conteúdo desta pasta para a raiz do repositório:
   ```bash
   git init
   git add .
   git commit -m "Site do casamento"
   git branch -M main
   git remote add origin https://github.com/USUARIO/casamento-jovanil-marenil.git
   git push -u origin main
   ```
3. No repositório: **Settings → Pages → Source: Deploy from a branch →
   Branch: `main` / `root` → Save**.
4. Em alguns minutos o site estará em
   `https://USUARIO.github.io/casamento-jovanil-marenil/`.

### Netlify (arrastar e soltar)

1. Acesse <https://app.netlify.com/drop>.
2. Arraste a pasta do projeto para a página.
3. Pronto — o endereço aparece na hora. Em **Site settings → Domain** dá para
   trocar por algo como `jovanilemarenil.netlify.app`.

O site não tem build, então qualquer hospedagem estática funciona.

---

## 3. O que editar

| O que | Onde |
|---|---|
| Data/hora da contagem regressiva | `js/config.js` → `dataISO` |
| Prazo e textos do RSVP | `index.html`, seção `#rsvp` |
| Nomes, textos e endereços | `index.html` |
| Cores | `css/style.css`, bloco `:root` |
| Fotos | substitua os arquivos em `assets/img/` mantendo os nomes |

### Paleta

Tirada das fotos e do local: vinho das roupas da Marenil, terracota do salão
do Mirante, dourado antigo e o creme da igreja.

```
vinho     #7c2233      creme     #faf5ec
vinho escuro #43141c   terracota #b4613c
dourado   #b08d57      verde     #4e5b45
```

### Fotos

- **Do casal:** vieram do site anterior (`noivos.casar.com/mare-y-jo`) e estão
  em `assets/fotos/`.
- **Igreja:** fotos reais da Paróquia Bom Jesus da Lapa, no Tijucal.
- **Recepção:** fotos do site oficial do Mirante das Torres.

As imagens em `assets/img/` já estão recortadas e comprimidas para a web.

---

## 4. Detalhes que valem conferir com o casal

- **Tempo juntos:** o texto diz “39 anos”, mas de 22/01/1987 a 22/01/2027 são
  **40 anos** — o site usa “quase quatro décadas” para não errar a conta.
  Vale confirmar a versão preferida.
- **Horário da recepção:** está como “logo após a cerimônia”. Se houver
  horário fechado no Mirante, é só atualizar.
- **Traje:** está como “social, com conforto para o calor de Cuiabá”.
- **Data limite do RSVP:** 10 de janeiro de 2027.

---

Feito com carinho para a família. ❤
