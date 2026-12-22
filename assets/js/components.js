/* TRIPLEEÉ Studios — componentes de la web (Web Components sin Shadow DOM, para que usen las clases de Tailwind).
   <tp-header>, <tp-footer>, <tp-lang-toggle>, <tp-store-badges>, <tp-gallery>, <tp-copy-email>
   El encabezado y el pie aceptan product="nueva-palermo|bocado" (por defecto, Nueva Palermo): sus enlaces de ayuda
   llevan al soporte, la privacidad y los términos de ese producto.
   <tp-indice>: el índice de los textos largos (privacidad y términos), sacado de sus títulos.
   Ademas: idioma (es/en) recordado y aviso flotante (toast). Las escenas de la portada van en escenas.js. */
(function () {
  "use strict";
  var html = document.documentElement;
  html.classList.add("js");

  // ---------- Idioma ----------
  var LANG_KEY = "tripleee_lang";
  function storedLang() { try { return localStorage.getItem(LANG_KEY); } catch (e) { return null; } }
  // Los robots de buscadores (Google, Bing...) leen siempre la version en espanol, el idioma principal del sitio
  var isBot = /bot|crawl|spider|slurp|mediapartners|lighthouse/i.test(navigator.userAgent);
  var lang = isBot ? "es" : (storedLang() || ((navigator.language || "es").toLowerCase().indexOf("es") === 0 ? "es" : "en"));
  function setLang(next) {
    lang = next;
    html.setAttribute("data-lang", next);
    html.setAttribute("lang", next);
    try { localStorage.setItem(LANG_KEY, next); } catch (e) {}
    document.querySelectorAll("tp-lang-toggle").forEach(function (t) { t.sync(); });
  }
  html.setAttribute("data-lang", lang);
  html.setAttribute("lang", lang);

  var MAIL = "erneyjonathan@gmail.com";

  // Juegos y apps del estudio: carpeta y nombre. Cada uno tiene soporte.html, privacidad.html y terminos.html
  var PRODUCTS = {
    "nueva-palermo": { path: "nueva-palermo/", name: "Nueva Palermo" },
    "bocado": { path: "bocado/", name: "Bocado" },
  };
  function product(el) { return PRODUCTS[el.getAttribute("product")] || PRODUCTS["nueva-palermo"]; }

  // ---------- Iconos (trazos al estilo lucide) ----------
  function icon(paths, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="' + (cls || "h-5 w-5") + '" aria-hidden="true">' + paths + "</svg>";
  }
  var I = {
    menu: '<line x1="4" x2="20" y1="7" y2="7"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="17" y2="17"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  };
  window.TPIcon = function (name, cls) { return icon(I[name] || "", cls); };

  function t(es, en) { return '<span lang="es">' + es + '</span><span lang="en">' + en + "</span>"; }

  // ---------- Aviso flotante ----------
  var toastEl, toastTimer;
  function toast(es, en) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("data-state", "closed");
      toastEl.className = "pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4 transition-all duration-300 data-[state=closed]:translate-y-4 data-[state=closed]:opacity-0";
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = '<div class="flex items-center gap-2 rounded-lg bg-secondary px-5 py-3 font-semibold text-secondary-foreground shadow-lift">' +
      icon(I.check, "h-5 w-5") + t(es, en) + "</div>";
    toastEl.setAttribute("data-state", "open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.setAttribute("data-state", "closed"); }, 2200);
  }

  // ---------- <tp-lang-toggle> ----------
  class TPLangToggle extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      this.innerHTML =
        '<div class="group relative inline-grid grid-cols-2 rounded-full bg-muted p-1 text-xs font-bold" data-lang="es" role="group" aria-label="Idioma / Language">' +
        '<span class="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-background transition-transform duration-300 ease-out group-data-[lang=en]:translate-x-full"></span>' +
        '<button type="button" data-l="es" class="relative z-10 rounded-full px-3 py-1.5 transition-colors text-muted-foreground aria-pressed:text-foreground">ES</button>' +
        '<button type="button" data-l="en" class="relative z-10 rounded-full px-3 py-1.5 transition-colors text-muted-foreground aria-pressed:text-foreground">EN</button>' +
        "</div>";
      var self = this;
      this.querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.getAttribute("data-l")); }); });
      this.sync();
    }
    sync() {
      var box = this.firstElementChild;
      if (!box) return;
      box.setAttribute("data-lang", lang);
      this.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-l") === lang)); });
    }
  }

  // ---------- <tp-header base="./" nav="home|game|app|doc" product="nueva-palermo|bocado"> ----------
  class TPHeader extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      var base = this.getAttribute("base") || "./";
      var prod = product(this), home = base + prod.path, nav = this.getAttribute("nav");
      this.classList.add(this.getAttribute("product") === "bocado" ? "bocado-azul" : "noche");
      var links = [[base + "#juegos", "Juegos y apps", "Games & apps"], [base + "#estudio", "Estudio", "Studio"], [base + "#contacto", "Contacto", "Contact"]];
      if (nav === "game") links = [["#juego", "El juego", "The game"], ["#fotos", "Fotos", "Screenshots"], [home + "soporte.html", "Soporte", "Support"]];
      if (nav === "app") links = [["#app", "La app", "The app"], ["#fotos", "Fotos", "Screenshots"], [home + "soporte.html", "Soporte", "Support"]];
      if (nav === "doc") links = [[home, prod.name, prod.name], [home + "soporte.html", "Soporte", "Support"], [home + "privacidad.html", "Privacidad", "Privacy"]];
      var desk = links.map(function (l) {
        return '<a href="' + l[0] + '" class="rounded-lg px-3.5 py-2 font-semibold text-foreground transition-colors hover:bg-accent">' + t(l[1], l[2]) + "</a>";
      }).join("");
      var mob = links.map(function (l) {
        return '<a href="' + l[0] + '" data-close class="flex items-center justify-between border-b border-border py-4 font-display text-2xl transition-colors hover:text-primary">' + t(l[1], l[2]) + "</a>";
      }).join("");
      this.innerHTML =
        '<div data-bar data-scrolled="false" class="transition-colors duration-300 data-[scrolled=true]:bg-background">' +
        '<div class="container flex h-[4.25rem] items-center gap-3">' +
        '<a href="' + base + '" class="flex items-center gap-2.5 rounded-lg" aria-label="TRIPLEEÉ Studios">' +
        '<img src="' + base + 'assets/img/logo.svg" alt="" class="h-10 w-10">' +
        '<span class="text-lg font-extrabold leading-none tracking-tight">TRIPLEEÉ<span class="hidden font-medium sm:inline"> Studios</span></span></a>' +
        '<nav class="ml-auto hidden items-center gap-1 md:flex">' + desk + "</nav>" +
        '<div class="ml-auto flex items-center gap-2 md:ml-2"><tp-lang-toggle></tp-lang-toggle>' +
        '<button type="button" data-open class="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-muted transition-colors hover:bg-accent md:hidden" aria-label="Menú">' + icon(I.menu) + "</button></div>" +
        "</div></div>" +
        // Menu del celular (hoja que entra por la derecha)
        '<div data-sheet data-state="closed" class="group fixed inset-0 z-50 md:hidden data-[state=closed]:pointer-events-none" aria-hidden="true">' +
        '<div data-close class="absolute inset-0 bg-black/60 transition-opacity duration-300 group-data-[state=closed]:opacity-0"></div>' +
        '<div class="absolute inset-y-0 right-0 flex w-[min(20rem,86vw)] flex-col bg-background p-5 transition-transform duration-300 ease-out group-data-[state=closed]:translate-x-full">' +
        '<div class="mb-4 flex items-center justify-between"><img src="' + base + 'assets/img/logo.svg" alt="" class="h-10 w-10">' +
        '<button type="button" data-close class="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-muted transition-colors hover:bg-accent" aria-label="Cerrar">' + icon(I.x) + "</button></div>" +
        mob +
        '<a href="mailto:' + MAIL + '" class="btn btn-primary mt-auto">' + icon(I.mail) + t("Escríbenos", "Email us") + "</a>" +
        "</div></div>";

      var bar = this.querySelector("[data-bar]"), sheet = this.querySelector("[data-sheet]");
      var onScroll = function () { bar.setAttribute("data-scrolled", String(window.scrollY > 8)); };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      var open = function (v) {
        sheet.setAttribute("data-state", v ? "open" : "closed");
        sheet.setAttribute("aria-hidden", String(!v));
        document.body.style.overflow = v ? "hidden" : "";
      };
      this.querySelector("[data-open]").addEventListener("click", function () { open(true); });
      sheet.querySelectorAll("[data-close]").forEach(function (c) { c.addEventListener("click", function () { open(false); }); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });
    }
  }

  // ---------- <tp-footer base="./" product="nueva-palermo|bocado"> ----------
  class TPFooter extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      var base = this.getAttribute("base") || "./";
      var prod = product(this), help = base + prod.path;
      var col = function (title, items) {
        return '<div><h4 class="mb-3 font-bold text-foreground">' + title + "</h4><ul class=\"space-y-2\">" +
          items.map(function (i) { return '<li><a href="' + i[0] + '" class="text-muted-foreground transition-colors hover:text-primary">' + i[1] + "</a></li>"; }).join("") + "</ul></div>";
      };
      this.innerHTML =
        '<footer class="' + (this.getAttribute("product") === "bocado" ? "bocado-azul" : "noche") + ' bg-background">' +
        '<div class="container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">' +
        '<div><a href="' + base + '" class="inline-flex items-center gap-3"><img src="' + base + 'assets/img/logo.svg" alt="" class="h-11 w-11"><span class="text-xl font-extrabold tracking-tight text-foreground">TRIPLEEÉ Studios</span></a>' +
        '<p class="mt-4 max-w-xs text-muted-foreground">' + t("Juegos y apps para tu celular.", "Games and apps for your phone.") + "</p>" +
        '<a href="mailto:' + MAIL + '" class="mt-4 inline-flex items-center gap-2 font-semibold text-foreground transition-colors hover:text-primary">' + icon(I.mail, "h-4 w-4") + MAIL + "</a></div>" +
        col(t("Estudio", "Studio"), [[base + "#estudio", t("Sobre el estudio", "About")], [base + "fundador/", t("Fundador", "Founder")]]) +
        col(t("Juegos y apps", "Games & apps"), [[base + PRODUCTS["nueva-palermo"].path, "Nueva Palermo"], [base + PRODUCTS.bocado.path, "Bocado"]]) +
        col(t("Ayuda", "Help") + (prod.name === "Nueva Palermo" ? "" : t(" con ", " with ") + prod.name), [[help + "soporte.html", t("Soporte", "Support")], [help + "privacidad.html", t("Privacidad", "Privacy")], [help + "terminos.html", t("Términos", "Terms")]]) +
        "</div>" +
        '<div class="container"><div class="flex flex-wrap items-center justify-between gap-2 border-t border-border py-5 text-sm text-muted-foreground">' +
        "<span>© " + new Date().getFullYear() + " TRIPLEEÉ Studios · Triple E Studios</span></div></div>" +
        "</footer>";
    }
  }

  // ---------- <tp-store-badges apple="url" google="url"> ----------
  class TPStoreBadges extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      var apple = this.getAttribute("apple"), google = this.getAttribute("google");
      var badge = function (url, logo, store) {
        var soon = !url;
        return '<a ' + (soon ? 'aria-disabled="true" tabindex="-1"' : 'href="' + url + '" target="_blank" rel="noopener"') +
          ' class="group relative inline-flex items-center gap-3 rounded-lg bg-black px-4 py-2.5 text-white ring-1 ring-white/30 transition-colors' + (soon ? " cursor-default" : " hover:ring-white") + '">' +
          logo + '<span class="text-left leading-tight"><small class="block text-xs font-medium text-white/80">' +
          (soon ? t("Muy pronto en", "Coming soon on") : t("Descárgalo en", "Get it on")) + '</small><b class="text-lg font-bold">' + store + "</b></span></a>";
      };
      var appleLogo = '<svg viewBox="0 0 24 24" class="h-7 w-7 fill-white" aria-hidden="true"><path d="M16.4 12.6c0-2.4 2-3.5 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.2 1-4 2.5-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2-.1 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-1-2.5-4.1zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z"/></svg>';
      var playLogo = '<svg viewBox="0 0 24 24" class="h-7 w-7" aria-hidden="true"><path fill="#34d399" d="M3.6 2.3c-.3.3-.4.7-.4 1.2v17c0 .5.2.9.4 1.2l9.5-9.7z"/><path fill="#fbbf24" d="m18.1 9.3 3.1 1.8c.9.5.9 1.4 0 1.9l-3.1 1.8-3-3z"/><path fill="#f87171" d="m14.2 13.1 2.7 2.8-11.2 6.4c-.4.2-.8.3-1.1.2z"/><path fill="#60a5fa" d="M14.2 10.9 4.6 1.5c.3-.1.7 0 1.1.2l11.2 6.4z"/></svg>';
      this.innerHTML = '<div class="flex flex-wrap gap-3">' + badge(apple, appleLogo, "App Store") + badge(google, playLogo, "Google Play") + "</div>";
    }
  }

  // ---------- <tp-gallery [tall]>: las fotos se abren en grande. Con "tall", fotos verticales (capturas de celular) ----------
  class TPGallery extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      var imgs = Array.prototype.slice.call(this.querySelectorAll("img"));
      var tall = this.hasAttribute("tall");
      var dlg = document.createElement("dialog");
      dlg.className = "m-auto max-w-none overflow-visible bg-transparent p-0 open:animate-pop " + (tall ? "w-auto" : "w-[min(1100px,94vw)]");
      dlg.innerHTML =
        '<figure class="relative">' + (tall
          ? '<img data-big alt="" class="mx-auto block h-[min(80vh,46rem)] w-auto max-w-[86vw] object-contain drop-shadow-2xl">'
          : '<img data-big alt="" class="w-full rounded-lg">') +
        '<figcaption data-cap class="mx-auto mt-4 max-w-xl text-center font-medium text-white"></figcaption>' +
        '<button type="button" data-x class="absolute -top-3 -right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-card text-card-foreground shadow-lift transition-colors hover:bg-accent" aria-label="Cerrar">' + icon(I.x) + "</button>" +
        '<button type="button" data-prev class="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-card-foreground shadow-lift transition-colors hover:bg-accent" aria-label="Anterior">' + icon(I.left) + "</button>" +
        '<button type="button" data-next class="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-card-foreground shadow-lift transition-colors hover:bg-accent" aria-label="Siguiente">' + icon(I.right) + "</button></figure>";
      document.body.appendChild(dlg);
      var big = dlg.querySelector("[data-big]"), cap = dlg.querySelector("[data-cap]"), idx = 0;
      var show = function (i) {
        idx = (i + imgs.length) % imgs.length;
        // el alt trae los dos idiomas separados por " / ": el pie muestra solo el que se esta leyendo
        var alt = imgs[idx].alt, dos = alt.split(" / ");
        big.src = imgs[idx].src; big.alt = alt;
        cap.textContent = dos.length === 2 ? dos[document.documentElement.getAttribute("data-lang") === "en" ? 1 : 0] : alt;
      };
      imgs.forEach(function (img, i) {
        img.setAttribute("tabindex", "0");
        img.setAttribute("role", "button");
        var go = function () { show(i); dlg.showModal(); };
        img.addEventListener("click", go);
        img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      dlg.querySelector("[data-x]").addEventListener("click", function () { dlg.close(); });
      dlg.querySelector("[data-prev]").addEventListener("click", function () { show(idx - 1); });
      dlg.querySelector("[data-next]").addEventListener("click", function () { show(idx + 1); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(idx - 1); if (e.key === "ArrowRight") show(idx + 1); });
    }
  }

  // ---------- <tp-copy-email>: copia el correo y avisa ----------
  class TPCopyEmail extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      this.innerHTML = '<div class="flex flex-wrap gap-3">' +
        '<a href="mailto:' + MAIL + '" class="btn btn-primary">' + icon(I.mail) + t("Escríbenos", "Email us") + "</a>" +
        '<button type="button" class="btn btn-secondary">' + icon(I.copy) + t("Copiar correo", "Copy email") + "</button></div>";
      this.querySelector("button").addEventListener("click", function () {
        var done = function () { toast("Correo copiado: " + MAIL, "Email copied: " + MAIL); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(MAIL).then(done, done);
        else { var a = document.createElement("textarea"); a.value = MAIL; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); } catch (e) {} a.remove(); done(); }
      });
    }
  }

  customElements.define("tp-lang-toggle", TPLangToggle);
  customElements.define("tp-header", TPHeader);
  customElements.define("tp-footer", TPFooter);
  customElements.define("tp-store-badges", TPStoreBadges);
  customElements.define("tp-gallery", TPGallery);
  customElements.define("tp-copy-email", TPCopyEmail);

  // ---------- <tp-indice>: índice de un texto largo, sacado de los h2 del idioma que se está viendo ----------
  class TPIndice extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      var self = this, build = function () {
        var out = "", n = 0;
        document.querySelectorAll(".prose-doc h2").forEach(function (h) {
          n++;
          if (!h.id) h.id = "punto-" + n;
          var own = h.closest("[lang]:not(html)"), l = own ? own.getAttribute("lang") : "";
          out += '<li' + (l ? ' lang="' + l + '"' : "") + '><a href="#' + h.id + '" class="block py-1.5 leading-snug text-muted-foreground transition-colors hover:text-primary">' + h.innerHTML.replace(/<\/?a[^>]*>/g, "") + "</a></li>";
        });
        self.innerHTML = '<nav aria-label="Índice / Contents"><p class="mb-2 font-bold">' + t("En esta página", "On this page") + "</p><ol>" + out + "</ol></nav>";
      };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
    }
  }
  customElements.define("tp-indice", TPIndice);
})();
