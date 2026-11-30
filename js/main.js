/* =========================================================
   Jovanil & Marenil — 22.01.2027
   ========================================================= */
(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ───────────── Cabeçalho e menu mobile ───────────── */

  var topbar = document.getElementById("topbar");
  var nav = document.getElementById("nav");
  var menuToggle = document.getElementById("menuToggle");
  var toggleLabel = menuToggle ? menuToggle.querySelector(".topbar__toggle-label") : null;

  function onScroll() {
    if (!topbar) return;
    if (window.scrollY > 24) topbar.classList.add("is-stuck");
    else topbar.classList.remove("is-stuck");
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setMenuOpen(open) {
    if (!nav || !menuToggle) return;
    nav.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    if (toggleLabel) toggleLabel.textContent = open ? "Fechar" : "Menu";
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      var willOpen = !nav.classList.contains("is-open");
      setMenuOpen(willOpen);
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenuOpen(false);
    });

    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (!nav.contains(e.target) && !menuToggle.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* ───────────── Aparição suave ao rolar ───────────── */

  var revealItems = [].slice.call(document.querySelectorAll(".reveal"));

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObs.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });

    revealItems.forEach(function (el) {
      revealObs.observe(el);
    });
  } else {
    revealItems.forEach(function (el) { el.classList.add("in"); });
  }

  /* ───────────── Link ativo na navegação ───────────── */

  var sections = [].slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = [].slice.call(document.querySelectorAll(".nav a[href^='#']"));

  if ("IntersectionObserver" in window && sections.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.classList.contains("nav__cta")) return;
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-40% 0px -52% 0px" });

    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* ───────────── Contagem regressiva ───────────── */

  var cd = document.getElementById("countdown");
  var target = new Date(cfg.dataISO || "2027-01-22T19:00:00-04:00").getTime();

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function tick() {
    if (!cd) return;
    var diff = target - Date.now();

    if (diff <= 0) {
      cd.hidden = true;
      return;
    }

    var d = Math.floor(diff / 86400000);
    var h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var s = Math.floor((diff % 60000) / 1000);

    var map = { dias: d, horas: pad(h), min: pad(m), seg: pad(s) };
    Object.keys(map).forEach(function (k) {
      var el = cd.querySelector('[data-cd="' + k + '"]');
      if (el) el.textContent = map[k];
    });
  }

  tick();
  setInterval(tick, 1000);

  /* ───────────── Ampliar fotos do álbum (Lightbox) ───────────── */

  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCaption = document.getElementById("lightboxCaption");
  var lightboxClose = document.getElementById("lightboxClose");
  var albumBtns = [].slice.call(document.querySelectorAll(".album-card__btn"));

  if (lightbox && lightboxImg && typeof lightbox.showModal === "function") {
    albumBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var img = btn.querySelector("img");
        var src = btn.getAttribute("data-full") || (img ? img.src : "");
        var cap = btn.getAttribute("data-caption") || "";
        lightboxImg.src = src;
        lightboxImg.alt = img ? img.alt : cap;
        if (lightboxCaption) lightboxCaption.textContent = cap;
        lightbox.showModal();
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", function () {
        lightbox.close();
      });
    }

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) lightbox.close();
    });
  }

  /* ───────────── Envio para Google Sheets / WhatsApp ───────────── */

  function sendToEndpoint(data) {
    var payload = data.tipo === "recado"
      ? {
          tipo: "recado",
          nome: data.nome,
          cidade: data.cidade || "",
          recado: data.recado
        }
      : {
          tipo: "presenca",
          nome: data.nome,
          presenca: data.presenca,
          adultos: data.presenca === "Sim" ? data.adultos : "0",
          criancas: data.presenca === "Sim" ? (data.criancas || "0") : "0",
          telefone: data.telefone,
          email: data.email,
          recado: data.recado
        };

    return fetch(cfg.rsvpEndpoint, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
  }

  /* ───────────── Formulário de confirmação (RSVP) ───────────── */

  var form = document.getElementById("rsvpForm");
  var status = document.getElementById("formStatus");
  var submitBtn = document.getElementById("submitBtn");

  function setStatus(msg, isError) {
    if (!status) return;
    status.textContent = msg || "";
    status.classList.toggle("is-error", !!isError);
  }

  function showError(name, msg) {
    if (!form) return;
    var input = form.querySelector('[name="' + name + '"]');
    var box = form.querySelector('[data-error-for="' + name + '"]');
    if (box) box.textContent = msg || "";
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function validEmail(v) {
    return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }

  function collect() {
    return {
      tipo: "presenca",
      nome: form.nome.value.trim(),
      presenca: form.presenca.value,
      adultos: form.adultos.value,
      criancas: form.criancas.value,
      telefone: form.telefone.value.trim(),
      email: form.email.value.trim(),
      recado: form.recado.value.trim(),
      quando: new Date().toISOString()
    };
  }

  function validate(data) {
    var ok = true;
    showError("nome", "");
    showError("email", "");

    if (!data.nome) {
      showError("nome", "Por favor, escreva seu nome completo.");
      ok = false;
    }
    if (!validEmail(data.email)) {
      showError("email", "Confira se o e-mail está digitado corretamente.");
      ok = false;
    }
    if (!form.autorizacao.checked) {
      setStatus("Para enviar, marque a caixinha autorizando o uso dos dados.", true);
      ok = false;
    }
    return ok;
  }

  function waMessage(data) {
    var linhas = [
      "Confirmação de presença — Casamento Jovanil & Marenil",
      "Nome: " + data.nome,
      "Presença: " + data.presenca
    ];
    if (data.presenca === "Sim") {
      linhas.push("Adultos: " + data.adultos);
      linhas.push("Crianças: " + data.criancas);
    }
    if (data.telefone) linhas.push("Telefone: " + data.telefone);
    if (data.email) linhas.push("E-mail: " + data.email);
    if (data.recado) linhas.push("Mensagem: " + data.recado);
    return linhas.join("\n");
  }

  if (form) {
    var acompanhantes = document.getElementById("acompanhantes");
    form.addEventListener("change", function (e) {
      if (e.target.name === "presenca" && acompanhantes) {
        var vai = form.presenca.value === "Sim";
        acompanhantes.style.display = vai ? "" : "none";
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      setStatus("");
      var data = collect();

      if (!validate(data)) {
        var bad = form.querySelector('[aria-invalid="true"]');
        if (bad) bad.focus();
        return;
      }

      if (cfg.rsvpEndpoint) {
        submitBtn.classList.add("is-loading");
        setStatus("Enviando sua confirmação…");
        sendToEndpoint(data)
          .then(function () {
            form.reset();
            if (acompanhantes) acompanhantes.style.display = "";
            setStatus("Sua presença foi registrada com sucesso! Muito obrigado.");
            submitBtn.classList.remove("is-loading");
          })
          .catch(function () {
            submitBtn.classList.remove("is-loading");
            setStatus("Não foi possível enviar agora. Verifique sua conexão e tente novamente.", true);
          });
        return;
      }

      if (cfg.whatsapp) {
        var url = "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(waMessage(data));
        window.open(url, "_blank", "noopener");
        setStatus("Abrimos o WhatsApp com sua mensagem pronta. Basta enviar!");
        return;
      }

      setStatus("Formulário pronto! Falta apenas configurar o endereço da planilha em js/config.js.", true);
    });
  }

  var waLink = document.getElementById("waLink");
  if (waLink) {
    if (cfg.whatsapp) {
      waLink.href = "https://wa.me/" + cfg.whatsapp +
        "?text=" + encodeURIComponent("Olá! Quero confirmar minha presença no casamento de Jovanil & Marenil.");
    } else {
      var fineprint = waLink.closest(".form__fineprint");
      if (fineprint) fineprint.style.display = "none";
    }
  }

  /* ───────────── Formulário de recados ───────────── */

  var recadoForm = document.getElementById("recadoForm");
  var recadoStatus = document.getElementById("recadoStatus");

  if (recadoForm && recadoStatus) {
    var recadoBtn = recadoForm.querySelector('button[type="submit"]');

    recadoForm.addEventListener("submit", function (e) {
      e.preventDefault();

      var nome = recadoForm.nome.value.trim();
      var msg = recadoForm.recado.value.trim();

      if (!nome || !msg) {
        recadoStatus.textContent = "Por favor, preencha seu nome e sua mensagem antes de enviar.";
        recadoStatus.classList.add("is-error");
        return;
      }

      var payload = {
        tipo: "recado",
        nome: nome,
        cidade: recadoForm.cidade.value.trim(),
        recado: msg,
        quando: new Date().toISOString()
      };

      function done() {
        recadoForm.reset();
        if (recadoBtn) recadoBtn.classList.remove("is-loading");
        recadoStatus.classList.remove("is-error");
        recadoStatus.textContent = "Sua mensagem foi enviada com carinho. Muito obrigado!";
      }

      if (cfg.rsvpEndpoint) {
        if (recadoBtn) recadoBtn.classList.add("is-loading");
        recadoStatus.classList.remove("is-error");
        recadoStatus.textContent = "Enviando sua mensagem…";
        sendToEndpoint(payload).then(done).catch(function () {
          if (recadoBtn) recadoBtn.classList.remove("is-loading");
          recadoStatus.textContent = "Não foi possível enviar agora. Tente novamente em instantes.";
          recadoStatus.classList.add("is-error");
        });
      } else if (cfg.whatsapp) {
        window.open("https://wa.me/" + cfg.whatsapp + "?text=" +
          encodeURIComponent("Recado para Jovanil & Marenil\n" + nome +
            (payload.cidade ? " (" + payload.cidade + ")" : "") + ": " + msg),
          "_blank", "noopener");
        done();
      } else {
        recadoStatus.textContent = "Formulário pronto! Falta apenas configurar a planilha em js/config.js.";
        recadoStatus.classList.add("is-error");
      }
    });
  }
})();
