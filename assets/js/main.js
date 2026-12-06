/* ==========================================================================
   Nachtsilber Interactive – Website-Skript
   Alle Prozesse sind simuliert: Warenkorb (localStorage), Kasse ohne Zahlung,
   Kontaktformular ohne Versand, Analytics nur als lokale Attrappe.
   Es werden keine Daten an Server gesendet.
   ========================================================================== */
(function () {
  "use strict";

  var STORE = {
    cart: "ns-cart",
    consent: "ns-consent",
    analytics: "ns-analytics-mock"
  };

  /* ---------- Produktkatalog ---------- */
  var PRODUCTS = {
    "velmarath-standard":   { name: "VELMARATH – Standard-Edition", price: 39.99 },
    "velmarath-deluxe":     { name: "VELMARATH – Deluxe-Edition", price: 54.99 },
    "velmarath-chronisten": { name: "VELMARATH – Chronisten-Edition", price: 74.99 },
    "dlc-abtei":            { name: "Erweiterung: Die versunkene Abtei", price: 14.99 },
    "dlc-erben":            { name: "Erweiterung: Erben der Schwelle (Vorbestellung)", price: 19.99 },
    "soundtrack":           { name: "Original-Soundtrack (digital)", price: 9.99 },
    "artbook":              { name: "Digitales Artbook", price: 9.99 }
  };
  var MAX_QTY = 5;
  var VAT = 0.20;

  /* ---------- Hilfsfunktionen ---------- */
  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* Speicher nicht verfügbar */ }
  }
  var euro = new Intl.NumberFormat("de-AT", { style: "currency", currency: "EUR" });
  function formatPrice(n) { return euro.format(n); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Ansage für Screenreader */
  function announce(message) {
    var region = document.getElementById("live-region");
    if (!region) return;
    region.textContent = "";
    window.setTimeout(function () { region.textContent = message; }, 60);
  }

  /* ---------- Navigation (Burger-Menü) ---------- */
  function initNav() {
    var toggle = $(".nav-toggle");
    var nav = document.getElementById("hauptnavigation");
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    }
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Einblenden beim Scrollen ---------- */
  function initReveal() {
    var items = $all(".reveal");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Animation anhalten (WCAG 2.2.2) ---------- */
  function initMotionToggle() {
    $all("[data-motion-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var paused = btn.getAttribute("aria-pressed") !== "true";
        btn.setAttribute("aria-pressed", String(paused));
        document.documentElement.classList.toggle("motion-paused", paused);
      });
    });
  }

  /* ---------- Marken: Klangmarke und Bewegungsmarke nur auf Klick ---------- */
  function initBrand() {
    var current = null;
    $all("[data-play-audio]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (current) { current.pause(); current.currentTime = 0; }
        current = new Audio(btn.getAttribute("data-play-audio"));
        current.play().then(function () {
          announce("Klangmarke wird abgespielt.");
        }).catch(function () {
          announce("Die Klangmarke konnte nicht abgespielt werden.");
        });
      });
    });
    $all("[data-play-motion]").forEach(function (btn) {
      var mark = btn.parentElement.querySelector("[data-motion-mark]");
      if (!mark) return;
      btn.addEventListener("click", function () {
        mark.classList.remove("is-playing");
        void mark.getBoundingClientRect(); // Neustart der Animation erzwingen
        mark.classList.add("is-playing");
      });
    });
  }

  /* ---------- Analytics-Attrappe ----------
     Speichert Ereignisse nur lokal im Browser und nur mit Einwilligung.
     Es gibt keine Übertragung an Dritte.                                  */
  var analytics = {
    enabled: function () {
      var c = readJSON(STORE.consent, null);
      return !!(c && c.analytics);
    },
    track: function (event, data) {
      if (!analytics.enabled()) return;
      var log = readJSON(STORE.analytics, []);
      log.push({ event: event, data: data || {}, page: location.pathname.split("/").pop() || "index.html", time: new Date().toISOString() });
      if (log.length > 200) log = log.slice(-200);
      writeJSON(STORE.analytics, log);
      if (window.console && console.info) console.info("[Analytics-Attrappe]", event, data || "");
    }
  };
  window.nsAnalytics = analytics;

  /* ---------- Cookie-/Einwilligungs-Banner ---------- */
  function initConsent() {
    var banner = document.getElementById("consent");
    if (!banner) return;
    var analyticsBox = document.getElementById("consent-analytics");

    function updateBannerSpace() {
      var h = 0;
      if (!banner.hidden) h = banner.offsetHeight;
      document.documentElement.style.setProperty("--banner-h", h + "px");
    }
    function show(focus) {
      var current = readJSON(STORE.consent, null);
      if (analyticsBox) analyticsBox.checked = !!(current && current.analytics);
      banner.hidden = false;
      updateBannerSpace();
      if (focus) {
        var heading = document.getElementById("consent-title");
        if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus(); }
      }
    }
    function save(analyticsAllowed) {
      writeJSON(STORE.consent, { necessary: true, analytics: !!analyticsAllowed, date: new Date().toISOString() });
      if (!analyticsAllowed) {
        try { window.localStorage.removeItem(STORE.analytics); } catch (e) { /* ignorieren */ }
      }
      banner.hidden = true;
      updateBannerSpace();
      announce("Ihre Cookie-Einstellungen wurden gespeichert.");
      if (analyticsAllowed) analytics.track("page_view");
    }

    banner.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-consent]");
      if (!btn) return;
      var action = btn.getAttribute("data-consent");
      if (action === "all") save(true);
      else if (action === "necessary") save(false);
      else if (action === "save") save(analyticsBox && analyticsBox.checked);
    });

    $all("[data-open-consent]").forEach(function (btn) {
      btn.addEventListener("click", function () { show(true); });
    });

    window.addEventListener("resize", updateBannerSpace);

    if (readJSON(STORE.consent, null) === null) show(false);
    else analytics.track("page_view");
  }

  /* ---------- Warenkorb ---------- */
  function getCart() {
    var cart = readJSON(STORE.cart, {});
    Object.keys(cart).forEach(function (id) {
      if (!PRODUCTS[id] || !(cart[id] > 0)) delete cart[id];
    });
    return cart;
  }
  function setCart(cart) {
    writeJSON(STORE.cart, cart);
    updateCartCount();
  }
  function cartCount(cart) {
    return Object.keys(cart).reduce(function (sum, id) { return sum + cart[id]; }, 0);
  }
  function cartTotal(cart) {
    return Object.keys(cart).reduce(function (sum, id) { return sum + PRODUCTS[id].price * cart[id]; }, 0);
  }
  function updateCartCount() {
    var n = cartCount(getCart());
    $all("[data-cart-count]").forEach(function (el) { el.textContent = String(n); });
  }

  function initAddToCart() {
    $all("[data-add-to-cart]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-add-to-cart");
        if (!PRODUCTS[id]) return;
        var cart = getCart();
        if ((cart[id] || 0) >= MAX_QTY) {
          announce("Von „" + PRODUCTS[id].name + "“ sind höchstens " + MAX_QTY + " Lizenzen pro Bestellung möglich.");
          return;
        }
        cart[id] = (cart[id] || 0) + 1;
        setCart(cart);
        announce("„" + PRODUCTS[id].name + "“ wurde in den Warenkorb gelegt. Artikel im Warenkorb: " + cartCount(cart) + ".");
        analytics.track("add_to_cart", { product: id });
      });
    });
  }

  function initCartPage() {
    var root = document.querySelector("[data-cart-root]");
    if (!root) return;

    function render() {
      var cart = getCart();
      var ids = Object.keys(cart);
      if (!ids.length) {
        root.innerHTML =
          '<p>Ihr Warenkorb ist leer.</p>' +
          '<p><a class="btn" href="shop.html">Zum Shop</a></p>';
        return;
      }
      var rows = ids.map(function (id) {
        var p = PRODUCTS[id];
        var name = escapeHTML(p.name);
        return '<tr>' +
          '<th scope="row">' + name + '</th>' +
          '<td class="num">' + formatPrice(p.price) + '</td>' +
          '<td><div class="qty" role="group" aria-label="Anzahl für ' + name + '">' +
            '<button type="button" data-qty="-1" data-id="' + id + '" aria-label="Eine Lizenz weniger: ' + name + '">−</button>' +
            '<output aria-live="off">' + cart[id] + '</output>' +
            '<button type="button" data-qty="1" data-id="' + id + '" aria-label="Eine Lizenz mehr: ' + name + '">+</button>' +
          '</div></td>' +
          '<td class="num">' + formatPrice(p.price * cart[id]) + '</td>' +
          '<td><button type="button" class="link-button" data-remove="' + id + '">Entfernen<span class="visually-hidden">: ' + name + '</span></button></td>' +
        '</tr>';
      }).join("");
      var total = cartTotal(cart);
      var vat = total - total / (1 + VAT);
      root.innerHTML =
        '<div class="table-wrap" tabindex="0" role="region" aria-labelledby="cart-caption">' +
        '<table>' +
          '<caption id="cart-caption">Artikel im Warenkorb</caption>' +
          '<thead><tr><th scope="col">Produkt</th><th scope="col" class="num">Einzelpreis</th><th scope="col">Anzahl</th><th scope="col" class="num">Summe</th><th scope="col"><span class="visually-hidden">Aktion</span></th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
          '<tfoot>' +
            '<tr><th scope="row" colspan="3">Gesamt</th><td class="num">' + formatPrice(total) + '</td><td></td></tr>' +
            '<tr><td colspan="3">darin enthalten 20 % USt.</td><td class="num">' + formatPrice(vat) + '</td><td></td></tr>' +
          '</tfoot>' +
        '</table></div>' +
        '<div class="cart-actions">' +
          '<a href="shop.html">Weiter einkaufen</a>' +
          '<a class="btn" href="kasse.html">Zur Kasse</a>' +
        '</div>';
    }

    root.addEventListener("click", function (e) {
      var qtyBtn = e.target.closest("[data-qty]");
      var removeBtn = e.target.closest("[data-remove]");
      var cart = getCart();
      if (qtyBtn) {
        var id = qtyBtn.getAttribute("data-id");
        var next = (cart[id] || 0) + Number(qtyBtn.getAttribute("data-qty"));
        if (next > MAX_QTY) { announce("Höchstens " + MAX_QTY + " Lizenzen pro Produkt."); return; }
        if (next <= 0) delete cart[id]; else cart[id] = next;
        setCart(cart);
        render();
        var again = root.querySelector('[data-id="' + id + '"][data-qty="' + qtyBtn.getAttribute("data-qty") + '"]');
        if (again) again.focus(); else focusCartHeading();
        if (next <= 0) announce("„" + PRODUCTS[id].name + "“ wurde entfernt.");
        else announce("Anzahl von „" + PRODUCTS[id].name + "“: " + next + ".");
      } else if (removeBtn) {
        var rid = removeBtn.getAttribute("data-remove");
        delete cart[rid];
        setCart(cart);
        render();
        focusCartHeading();
        announce("„" + PRODUCTS[rid].name + "“ wurde aus dem Warenkorb entfernt.");
      }
    });

    function focusCartHeading() {
      var h = document.getElementById("cart-heading");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
    }

    render();
  }

  /* ---------- Formularprüfung (gemeinsam für Kontakt und Kasse) ---------- */
  var MESSAGES = {
    valueMissing: function (label) { return "Bitte füllen Sie das Feld „" + label + "“ aus."; },
    typeMismatch: function () { return "Bitte geben Sie eine gültige E-Mail-Adresse ein, zum Beispiel name@beispiel.at."; },
    tooShort: function (label, el) { return "„" + label + "“ muss mindestens " + el.getAttribute("minlength") + " Zeichen lang sein."; },
    checkbox: function (label) { return "Bitte bestätigen Sie: " + label; },
    radio: function (label) { return "Bitte wählen Sie eine Option bei „" + label + "“."; }
  };

  function fieldLabel(el) {
    if (el.type === "radio") {
      var fs = el.closest("fieldset");
      var lg = fs && fs.querySelector("legend");
      if (lg) return lg.textContent.replace("*", "").trim();
      return el.name;
    }
    var label = document.querySelector('label[for="' + el.id + '"]');
    if (!label) return el.name;
    return label.getAttribute("data-short") || label.textContent.replace("*", "").trim();
  }

  function errorElementFor(el) {
    var key = el.id;
    if (el.type === "radio") key = el.name;
    return document.getElementById(key + "-error");
  }

  function validateForm(form) {
    var errors = [];
    var seenRadio = {};
    $all("input, select, textarea", form).forEach(function (el) {
      if (el.disabled || el.type === "hidden" || el.type === "submit") return;
      if (el.type === "radio") {
        if (seenRadio[el.name]) return;
        seenRadio[el.name] = true;
      }
      var errEl = errorElementFor(el);
      var msg = "";
      var v = el.validity;
      if (!v.valid) {
        var label = fieldLabel(el);
        if (el.type === "checkbox") msg = MESSAGES.checkbox(label);
        else if (el.type === "radio" || el.tagName === "SELECT") msg = MESSAGES.radio(label);
        else if (v.valueMissing) msg = MESSAGES.valueMissing(label);
        else if (v.typeMismatch) msg = MESSAGES.typeMismatch(label);
        else if (v.tooShort || (el.minLength > 0 && el.value.trim().length < el.minLength)) msg = MESSAGES.tooShort(label, el);
        else msg = "Bitte prüfen Sie das Feld „" + label + "“.";
      } else if (el.minLength > 0 && el.value.trim().length > 0 && el.value.trim().length < el.minLength) {
        msg = MESSAGES.tooShort(fieldLabel(el), el);
      }
      var targets = [el];
      if (el.type === "radio") targets = $all('input[name="' + el.name + '"]', form);
      targets.forEach(function (t) {
        if (msg) t.setAttribute("aria-invalid", "true"); else t.removeAttribute("aria-invalid");
      });
      if (errEl) errEl.textContent = msg;
      if (msg) errors.push({ el: el, msg: msg });
    });
    return errors;
  }

  function showErrorSummary(form, errors) {
    var box = form.querySelector(".error-summary");
    if (!box) return;
    if (!errors.length) { box.hidden = true; box.innerHTML = ""; return; }
    var countText = errors.length + " Fehler";
    if (errors.length === 1) countText = "einen Fehler";
    box.innerHTML =
      '<h2 id="' + form.id + '-summary-title" tabindex="-1">Bitte korrigieren Sie ' + countText + '</h2>' +
      '<ul>' + errors.map(function (er) {
        return '<li><a href="#' + er.el.id + '">' + escapeHTML(er.msg) + '</a></li>';
      }).join("") + '</ul>';
    box.hidden = false;
    box.querySelector("h2").focus();
  }

  function initForms() {
    $all("form[data-validate]").forEach(function (form) {
      form.setAttribute("novalidate", "");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var errors = validateForm(form);
        showErrorSummary(form, errors);
        if (errors.length) return;
        var handler = form.getAttribute("data-validate");
        if (handler === "contact") handleContact(form);
        if (handler === "checkout") handleCheckout(form);
      });
      /* Fehler beim Verlassen eines Feldes erneut prüfen, sobald es einmal markiert war */
      form.addEventListener("focusout", function (e) {
        var el = e.target;
        if (el.getAttribute && el.getAttribute("aria-invalid") === "true") validateField(el);
      });
    });
  }
  function validateField(el) {
    var errEl = errorElementFor(el);
    if (el.validity.valid && !(el.minLength > 0 && el.value.trim().length < el.minLength && el.value.trim().length > 0)) {
      el.removeAttribute("aria-invalid");
      if (errEl) errEl.textContent = "";
    }
  }

  /* Kontaktformular: kein Versand */
  function handleContact(form) {
    var status = document.getElementById("contact-status");
    form.reset();
    if (status) {
      status.innerHTML =
        '<h2 tabindex="-1">Vielen Dank für Ihre Nachricht</h2>' +
        '<p>Dies ist eine Demo-Website: Ihre Nachricht wurde <strong>nicht</strong> versendet und nirgends gespeichert.</p>';
      status.querySelector("h2").focus();
    }
    analytics.track("contact_submit");
  }

  /* ---------- Kasse ---------- */
  function randomBlock() {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var s = "";
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    return s;
  }

  function renderCheckoutSummary() {
    var box = document.querySelector("[data-checkout-summary]");
    if (!box) return;
    var cart = getCart();
    var ids = Object.keys(cart);
    var form = document.getElementById("checkout-form");
    if (!ids.length) {
      box.innerHTML = '<h2>Ihre Bestellung</h2><p>Ihr Warenkorb ist leer.</p><p><a href="shop.html">Zum Shop</a></p>';
      if (form) form.hidden = true;
      var empty = document.getElementById("checkout-empty");
      if (empty) empty.hidden = false;
      return;
    }
    var total = cartTotal(cart);
    box.innerHTML =
      '<h2>Ihre Bestellung</h2><ul>' +
      ids.map(function (id) {
        return '<li><span>' + cart[id] + ' × ' + escapeHTML(PRODUCTS[id].name) + '</span><span>' + formatPrice(PRODUCTS[id].price * cart[id]) + '</span></li>';
      }).join("") +
      '</ul><p class="summary-total"><span>Gesamt</span><span>' + formatPrice(total) + '</span></p>' +
      '<p class="hint">inkl. 20 % USt. (' + formatPrice(total - total / (1 + VAT)) + ')</p>' +
      '<p><a href="warenkorb.html">Warenkorb bearbeiten</a></p>';
  }

  function handleCheckout(form) {
    var cart = getCart();
    var ids = Object.keys(cart);
    if (!ids.length) return;
    var order = "NS-" + new Date().getFullYear() + "-" + Math.floor(100000 + Math.random() * 900000);
    var keys = [];
    ids.forEach(function (id) {
      for (var i = 0; i < cart[id]; i++) {
        keys.push('<li>' + escapeHTML(PRODUCTS[id].name) + ': <span class="license-key">' +
          randomBlock() + "-" + randomBlock() + "-" + randomBlock() + "-" + randomBlock() + '</span></li>');
      }
    });
    var total = cartTotal(cart);
    analytics.track("checkout_complete", { items: cartCount(cart), total: total });
    setCart({});
    form.hidden = true;
    var summary = document.querySelector("[data-checkout-summary]");
    if (summary) summary.hidden = true;
    var done = document.getElementById("checkout-done");
    done.innerHTML =
      '<h2 tabindex="-1">Bestellung abgeschlossen (Demo)</h2>' +
      '<p>Bestellnummer: <strong>' + order + '</strong> · Summe: <strong>' + formatPrice(total) + '</strong></p>' +
      '<p>Es wurde <strong>keine Zahlung</strong> durchgeführt und keine E-Mail versendet. Die folgenden Lizenzschlüssel sind zufällig erzeugt und ohne Funktion:</p>' +
      '<ul>' + keys.join("") + '</ul>' +
      '<p><a class="btn" href="index.html">Zur Startseite</a></p>';
    done.hidden = false;
    done.querySelector("h2").focus();
    announce("Bestellung abgeschlossen. Dies war nur eine Demo.");
  }

  /* ---------- Untertitel ein-/ausschalten (Trailer) ---------- */
  // Feste Beschriftung "Untertitel"; der Zustand steht nur in aria-pressed.
  // Ohne JavaScript bleibt die Schaltfläche verborgen (Attribut hidden).
  function initSubtitleToggle() {
    var btn = document.querySelector("[data-subtitle-toggle]");
    if (!btn) return;
    var figure = btn.closest("figure");
    var video = figure && figure.querySelector("video");
    if (!video || !video.textTracks || !video.textTracks.length) return;
    var track = null;
    for (var i = 0; i < video.textTracks.length; i++) {
      var k = video.textTracks[i].kind;
      if (k === "captions" || k === "subtitles") { track = video.textTracks[i]; break; }
    }
    if (!track) return;
    track.mode = "showing";
    function sync() { btn.setAttribute("aria-pressed", String(track.mode === "showing")); }
    btn.addEventListener("click", function () {
      if (track.mode === "showing") track.mode = "hidden";
      else track.mode = "showing";
      sync();
    });
    // Falls die Untertitel über die Videosteuerung umgeschaltet werden
    video.textTracks.addEventListener("change", sync);
    sync();
    var wrap = btn.closest(".trailer-controls");
    if (wrap) wrap.hidden = false;
  }

  /* ---------- Start ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initReveal();
    initMotionToggle();
    initBrand();
    initSubtitleToggle();
    initConsent();
    updateCartCount();
    initAddToCart();
    initCartPage();
    renderCheckoutSummary();
    initForms();
  });
})();
