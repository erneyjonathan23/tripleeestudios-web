/* TRIPLEEÉ Studios — las escenas: la ciudad de noche, el letrero, el carro, las fotos del juego que se escogen,
   el plato de Bocado que amanece y se escanea, y las luces del letrero de Nueva Palermo. Sin este archivo todo el contenido se lee igual.

   <tp-ciudad>: Medellín de noche, dibujada con triángulos como el juego.
   Cerros con las luces de los barrios, el metrocable subiendo y edificios al frente. Va detrás del contenido.
   Las luces se prenden de abajo hacia arriba al cargar; <tp-ciudad> obedece a [data-luz="no"] en su sección
   (el interruptor del letrero). Todo sale de una semilla fija, así que siempre es la misma ciudad.
   Atributos: edificios="no" (solo cerros), suelo="0.62" (altura del pie de los cerros, de 0 a 1, cuando no hay fachada). */
(function () {
  "use strict";
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)");

  function azar(semilla) {
    return function () {
      semilla |= 0; semilla = (semilla + 0x6d2b79f5) | 0;
      var t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mezcla(a, b, f) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * f); }); }
  function rgb(c, a) { return a === undefined ? "rgb(" + c.join(",") + ")" : "rgba(" + c.join(",") + "," + a + ")"; }

  // Perfil de cada cerro: un valle, alto a los lados y bajo en el centro
  var CERROS = [
    { alto: .50, centro: .17, paso: 92, tono: [104, 78, 128], luz: 0, fase: 1.3 },
    { alto: .42, centro: .10, paso: 74, tono: [64, 52, 100], luz: .8, fase: 4.1 },
    { alto: .30, centro: .04, paso: 60, tono: [42, 35, 76], luz: 1, fase: 2.2 },
  ];
  var FACHADAS = [[52, 116, 116], [150, 84, 104], [112, 66, 62], [58, 76, 150], [94, 84, 128]];
  var NOCHE = [27, 23, 54];

  class TPCiudad extends HTMLElement {
    connectedCallback() {
      if (this._lista) return;
      this._lista = true;
      this.setAttribute("aria-hidden", "true");
      this.lienzo = document.createElement("canvas");
      this.appendChild(this.lienzo);
      this.ctx = this.lienzo.getContext("2d");
      this.brillo = quieto.matches ? 1 : 0;
      var yo = this;
      new ResizeObserver(function () { yo.armar(); }).observe(this);
      new IntersectionObserver(function (e) { yo.visible = e[0].isIntersecting; if (yo.visible) yo.seguir(); }).observe(this);
      this.seccion = this.closest("[data-luz]");
      if (this.seccion) new MutationObserver(function () { yo.seguir(); }).observe(this.seccion, { attributes: true, attributeFilter: ["data-luz"] });
    }

    armar() {
      var w = this.clientWidth, h = this.clientHeight;
      if (!w || !h || (w === this.w && Math.abs(h - this.h) < 2)) return;
      this.w = w; this.h = h;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.lienzo.width = w * this.dpr; this.lienzo.height = h * this.dpr;
      this.fondo = document.createElement("canvas");
      this.fondo.width = this.lienzo.width; this.fondo.height = this.lienzo.height;
      this.frente = document.createElement("canvas");
      this.frente.width = this.lienzo.width; this.frente.height = this.lienzo.height;
      this.luces = []; this.ventanas = [];
      var c = this.fondo.getContext("2d");
      c.scale(this.dpr, this.dpr);
      this.estrellas(c); this.cerros(c); this.cable();
      if (this.getAttribute("edificios") !== "no") {
        var f = this.frente.getContext("2d");
        f.scale(this.dpr, this.dpr);
        this.edificios(f);
      }
      this.pintar(performance.now());
      this.seguir();
    }

    estrellas(c) {
      var r = azar(7), n = Math.round(this.w * this.h / 9000);
      for (var i = 0; i < n; i++) {
        var y = Math.pow(r(), 1.6) * this.h * .5;
        c.fillStyle = "rgba(255,243,220," + (.25 + r() * .6) + ")";
        var t = r() < .12 ? 2 : 1.1;
        c.fillRect(r() * this.w, y, t, t);
      }
    }

    perfil(k, x) {
      var z = CERROS[k], e = Math.max(this.w, 900), u = (x - this.w / 2) / e;
      var valle = Math.pow(Math.min(1, Math.abs(u) * 2.1), 1.35);
      var onda = Math.sin(u * 9 + z.fase) * .035 + Math.sin(u * 23 + z.fase * 3) * .018;
      return this.pie - this.e * (z.centro + (z.alto - z.centro) * valle + onda) * .92;
    }

    cerros(c) {
      // con edificio (la fachada del letrero), los cerros llegan justo a su techo; las alturas se miden desde ahi
      var fachada = this.parentElement.querySelector(".fachada");
      this.pie = fachada ? fachada.offsetTop + 10 : this.h * parseFloat(this.getAttribute("suelo") || ".66");
      this.e = fachada ? this.pie / .6 : this.h;
      var yo = this;
      CERROS.forEach(function (z, k) {
        var r = azar(40 + k * 17), cols = Math.ceil(yo.w / z.paso) + 2, filas = 6, m = [];
        for (var i = 0; i <= cols; i++) {
          m[i] = [];
          var x0 = (i - 1) * z.paso + (r() - .5) * z.paso * .4, cima = yo.perfil(k, x0);
          for (var j = 0; j <= filas; j++) {
            var f = j / filas;
            m[i][j] = [x0 + (j ? (r() - .5) * z.paso * .5 : 0), cima + (yo.h - cima) * Math.pow(f, 1.25) + (j ? (r() - .5) * 16 : 0)];
          }
        }
        var tri = function (a, b, d, sol) {
          // la cara que mira al letrero (al centro) recibe un poco de luz
          var lado = ((a[0] + b[0] + d[0]) / 3 < yo.w / 2 ? 1 : -1) * sol;
          c.fillStyle = c.strokeStyle = rgb(mezcla(z.tono, lado > 0 ? [214, 140, 180] : [16, 13, 40], (lado > 0 ? .05 : .1) + r() * .1));
          c.lineWidth = .8;
          c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.closePath(); c.fill(); c.stroke();
        };
        for (i = 0; i < cols; i++) for (j = 0; j < filas; j++) {
          tri(m[i][j], m[i + 1][j], m[i][j + 1], 1);
          tri(m[i + 1][j], m[i + 1][j + 1], m[i][j + 1], -1);
        }
        if (z.luz) yo.barrios(k, z, r);
      });
    }

    // Los barrios: racimos de luces que trepan por el cerro, y calles que suben en curva
    barrios(k, z, r) {
      var n = Math.round(this.w * z.luz * (this.w < 700 ? 2.6 : 2.1)), i, x, y, cima, f;
      for (i = 0; i < n; i++) {
        x = r() * this.w; cima = this.perfil(k, x); f = r();
        var racimo = Math.sin(x * .021 + k * 2) + Math.sin(x * .0093 + f * 7 + k);
        if (r() > .6 + racimo * .34) continue;
        y = cima + 12 + (this.pie + 10 - cima) * (.06 + Math.pow(f, .8) * .94);
        this.luz(x, y, r() < .07 ? 1.9 : .7 + r() * .75, r);
      }
      for (i = 0; i < 7; i++) {
        var bx = this.w * (i < 4 ? r() * .4 : 1 - r() * .4), fase = r() * 6;
        for (f = 0; f < 1; f += .034) {
          x = bx + Math.sin(f * 7 + fase) * 46 * (1 - f * .4); cima = this.perfil(k, x);
          y = this.pie + 20 - (this.pie - cima) * f * .86;
          if (y > cima + 8) this.luz(x, y, 1.15, r, true);
        }
      }
    }
    luz(x, y, t, r, calle) {
      var q = r(), tono = calle ? [255, 190, 104] : q < .62 ? [255, 214, 138] : q < .86 ? [255, 178, 96] : [255, 244, 220];
      this.luces.push({ x: x, y: y, t: t, c: tono, a: .5 + r() * .5, o: 1 - (y / this.h) + r() * .18, p: r() < .16 ? r() * 6.28 : -1 });
    }

    // El metrocable: una línea que sube por el cerro de la derecha
    cable() {
      var w = this.w, k = 2;
      var x0 = w < 700 ? w * .52 : w * .70, x1 = w * 1.02;
      this.linea = { x0: x0, y0: this.pie - this.e * .04, x1: x1, y1: this.perfil(1, x1) - 6 + this.e * .03 };
    }

    edificios(c) {
      var r = azar(99), x = -20, w = this.w, base = this.h, yo = this;
      while (x < w + 20) {
        var an = (54 + r() * 62) * (w < 700 ? .72 : 1), lejos = Math.min(1, Math.abs((x + an / 2) - w / 2) / Math.max(w / 2, 480));
        var al = this.e * (.055 + r() * .07 + lejos * .12), top = this.pie - al + this.e * .035;
        var col = mezcla(FACHADAS[Math.floor(r() * FACHADAS.length)], NOCHE, .56), lado = 9;
        c.fillStyle = rgb(mezcla(col, [10, 8, 28], .42)); c.fillRect(x + an - lado, top + 3, lado, base - top);
        c.fillStyle = rgb(col); c.fillRect(x, top, an - lado, base - top);
        c.fillStyle = rgb(mezcla(col, [255, 220, 200], .16)); c.fillRect(x - 2, top - 3, an - lado + 4, 4);
        if (r() < .35) { c.fillStyle = rgb(mezcla(col, [10, 8, 28], .3)); c.fillRect(x + an * .3, top - 14, 16, 12); }
        var cw = 7, ch = 10, gx = 15, gy = 20, nx = Math.floor((an - lado - 12) / gx), mx = (an - lado - nx * gx + gx - cw) / 2;
        for (var i = 0; i < nx; i++) for (var y = top + 13; y < base; y += gy) {
          c.fillStyle = rgb(mezcla(col, [8, 6, 24], .45)); c.fillRect(x + mx + i * gx, y, cw, ch);
          if (r() < .42) yo.ventanas.push({ x: x + mx + i * gx, y: y, w: cw, h: ch, a: .75 + r() * .25, o: .1 + r() * .5 });
        }
        x += an + (r() < .2 ? 10 : 1);
      }
    }

    pintar(ahora) {
      var c = this.ctx, b = this.brillo, i, l, a;
      if (!this.fondo) return;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, this.lienzo.width, this.lienzo.height);
      c.drawImage(this.fondo, 0, 0);
      c.scale(this.dpr, this.dpr);
      for (i = 0; i < this.luces.length; i++) {
        l = this.luces[i];
        a = Math.max(0, Math.min(1, (b * 1.35 - l.o) * 5)) * l.a;
        if (l.p >= 0 && !quieto.matches) a *= .62 + .38 * Math.sin(ahora / 700 + l.p);
        if (a <= .02) continue;
        if (l.t > 1.6) { c.fillStyle = rgb(l.c, a * .13); c.beginPath(); c.arc(l.x, l.y, l.t * 2.8, 0, 6.3); c.fill(); }
        c.fillStyle = rgb(l.c, a); c.beginPath(); c.arc(l.x, l.y, l.t, 0, 6.3); c.fill();
      }
      // Metrocable
      var z = this.linea, n = 5, t = quieto.matches ? .35 : (ahora / 46000) % 1;
      c.strokeStyle = "rgba(222,206,240,.42)"; c.lineWidth = 1;
      c.beginPath(); c.moveTo(z.x0, z.y0); c.quadraticCurveTo((z.x0 + z.x1) / 2, (z.y0 + z.y1) / 2 + 26, z.x1, z.y1); c.stroke();
      for (i = 0; i < n; i++) {
        var f = (t + i / n) % 1, g = 1 - f;
        var x = g * g * z.x0 + 2 * g * f * (z.x0 + z.x1) / 2 + f * f * z.x1;
        var y = g * g * z.y0 + 2 * g * f * ((z.y0 + z.y1) / 2 + 26) + f * f * z.y1;
        c.strokeStyle = "rgba(222,206,240,.6)"; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 6); c.stroke();
        c.fillStyle = "rgb(226,92,108)"; c.beginPath(); c.roundRect(x - 7, y + 6, 14, 11, 3); c.fill();
        c.fillStyle = "rgba(255,236,180," + (.3 + .7 * b) + ")"; c.fillRect(x - 5, y + 8.5, 4.3, 4.6); c.fillRect(x + .8, y + 8.5, 4.3, 4.6);
      }
      // Los edificios van delante de los cerros y del cable
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(this.frente, 0, 0);
      c.scale(this.dpr, this.dpr);
      for (i = 0; i < this.ventanas.length; i++) {
        l = this.ventanas[i];
        a = Math.max(0, Math.min(1, (b * 1.35 - l.o) * 5)) * l.a;
        if (a > .02) { c.fillStyle = "rgba(255,226,160," + a + ")"; c.fillRect(l.x, l.y, l.w, l.h); }
      }
    }

    // Anima solo mientras se ve; ya prendida, basta con unas 12 imágenes por segundo
    seguir() {
      if (this._anda || !this.fondo || !this.visible) return;
      this._anda = true;
      var yo = this, antes = 0;
      var paso = function (ahora) {
        var meta = yo.seccion && yo.seccion.getAttribute("data-luz") === "no" ? 0 : 1;
        var cambia = Math.abs(meta - yo.brillo) > .001;
        if (quieto.matches) { yo.brillo = meta; yo.pintar(ahora); yo._anda = false; return; }
        if (!yo.visible) { yo._anda = false; return; }
        if (cambia || ahora - antes > 80) {
          var dt = Math.min(60, ahora - (antes || ahora));
          if (cambia) yo.brillo = meta > yo.brillo ? Math.min(meta, yo.brillo + dt / 1500) : Math.max(meta, yo.brillo - dt / 420);
          antes = ahora;
          yo.pintar(ahora);
        }
        requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    }
  }
  customElements.define("tp-ciudad", TPCiudad);
})();

(function () {
  "use strict";
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function todos(q, f) { document.querySelectorAll(q).forEach(f); }

  // El video del juego: anda solo cuando se ve en pantalla. Con "reducir movimiento" o ahorro de datos espera a que lo toquen
  todos(".video-juego", function (e) {
    var v = e.querySelector("video"), b = e.querySelector(".video-boton"), s = e.querySelector(".video-sonido");
    var ahorro = navigator.connection && navigator.connection.saveData, quiere = !quieto && !ahorro, ve = false;
    function seguir() {
      if (!ve || !quiere || document.hidden) { v.pause(); return; }
      var p = v.play();
      if (p) p.catch(function (x) {   // el teléfono puede no dejarlo empezar solo: sigue callado, o queda la foto con su botón
        if (x.name === "NotAllowedError" && !v.muted) { v.muted = true; seguir(); }
      });
    }
    function marcar() { e.classList.toggle("andando", !v.paused); e.classList.toggle("suena", !v.muted); }
    // Empieza callado. Al ponerle sonido vuelve al comienzo, para oír la canción desde que arranca
    function sonar() {
      var poner = v.muted || v.paused;
      v.muted = !poner;
      if (poner) { v.volume = 1; if (v.readyState) v.currentTime = 0; quiere = ve = true; }
      seguir();
    }
    v.controls = false; v.muted = true; b.hidden = s.hidden = false;
    ["play", "pause", "volumechange"].forEach(function (n) { v.addEventListener(n, marcar); });
    b.addEventListener("click", function () { quiere = v.paused; ve = true; seguir(); });
    s.addEventListener("click", sonar); v.addEventListener("click", sonar);
    document.addEventListener("visibilitychange", seguir);
    new IntersectionObserver(function (r) { ve = r[0].isIntersecting; seguir(); }, { threshold: .3 }).observe(e);
  });

  // El letrero es un interruptor: prende y apaga la ciudad
  todos("button.letrero", function (b) {
    var s = b.closest("[data-luz]");
    b.addEventListener("click", function () {
      var si = s.getAttribute("data-luz") === "no";
      s.setAttribute("data-luz", si ? "si" : "no");
      b.setAttribute("aria-pressed", String(si));
    });
  });

  // El carro rojo se maneja: arrastrándolo, tocando la calle (va hasta ahí) o con las flechas ← →. Tocarlo lo hace pitar.
  // Si sale por un lado entra por el otro. Devuelve la función que lo hace avanzar con la página (de 0 a 1,1)
  function manejo(carro) {
    var calle = carro.parentElement, pito = null, W = 0, L = 0;
    var x = 0, v = 0, mira = 1, giro = 0, avance = 0, propio = false;   // propio: ya lo movió alguien
    var tecla = 0, meta = null, dedo = false, andando = false, antes = 0;
    function medidas() { W = calle.clientWidth; L = carro.offsetWidth; }
    function pintar() {
      carro.style.setProperty("--x", x.toFixed(1) + "px");
      carro.style.setProperty("--rueda", giro.toFixed(1) + "deg");
      carro.style.setProperty("--mira", mira);
    }
    function mover(d) { x += d; giro += d * mira / (L * .0663) * 57.3; }
    function rodar(a) {
      medidas();
      if (a > avance && !andando) mira = 1;
      if (!propio) mover(W * (.06 + a * .92) - x); else mover(W * (a - avance) * .92);
      avance = a;
      if (!andando) pintar();
    }
    function paso(t) {
      var dt = Math.min(.04, (t - antes) / 1000 || .016), tope = Math.max(460, W * .85), quiere = null, a = 0;
      antes = t;
      if (tecla) { mira = tecla; quiere = tecla * tope; }
      else if (meta !== null) {
        var falta = meta - x;
        if (Math.abs(falta) > L * .45) mira = falta > 0 ? 1 : -1;
        if (!dedo && Math.abs(falta) < 3 && Math.abs(v) < 40) meta = null;
        quiere = Math.max(-tope * 1.5, Math.min(tope * 1.5, falta * (dedo ? 9 : 3.4)));
      }
      var contra = quiere !== null && quiere * v < 0;
      if (quiere === null) a = -v * 2.2;
      else a = Math.max(-1, Math.min(1, (quiere - v) / 60)) * tope * (contra ? 4.5 : meta !== null ? 6 : 1.7);
      v += a * dt;
      mover(v * dt);
      carro.classList.toggle("frena", Math.abs(v) > 30 && a * v < 0 && (contra || meta !== null || Math.abs(v) < tope * .5));
      // Da la vuelta: el espacio de más es para que la luz de las farolas no aparezca de golpe
      if (!dedo && v > 0 && x > W + 5) x = -L * 1.7; else if (!dedo && v < 0 && x < -L - 5) x = W + L * .7;
      // Quieto y medio escondido: vuelve a la calle
      if (!tecla && meta === null && Math.abs(v) < 14) {
        if (x < 4) meta = 12; else if (x > W - L - 4) meta = W - L - 12;
        else { v = 0; andando = false; carro.classList.remove("frena"); }
      }
      pintar();
      if (andando) requestAnimationFrame(paso);
    }
    function arrancar() {
      medidas();
      propio = true;
      if (!andando) { andando = true; antes = performance.now(); requestAnimationFrame(paso); }
    }
    function pitar() {
      carro.classList.remove("pita"); void carro.offsetWidth; carro.classList.add("pita");
      if (!pito) { pito = new Audio(carro.dataset.pito); pito.volume = .5; }
      pito.currentTime = 0;
      var p = pito.play(); if (p) p.catch(function () {});
    }

    // Con el dedo o el mouse. Bajar por la página con el dedo sobre la calle sigue funcionando (touch-action: pan-y)
    var inicio = 0, agarre = 0, arrastro = false;
    function donde(e) { return e.clientX - calle.getBoundingClientRect().left; }
    calle.addEventListener("pointerdown", function (e) {
      if (e.button || !e.isPrimary) return;
      medidas();
      dedo = false; inicio = donde(e); arrastro = false;
      agarre = carro.contains(e.target) ? inicio - x : L / 2;
      calle.dataset.toque = carro.contains(e.target) ? "carro" : "calle";
    });
    calle.addEventListener("pointermove", function (e) {
      if (!calle.dataset.toque || !e.isPrimary) return;
      if (!arrastro) {
        if (Math.abs(donde(e) - inicio) < 6) return;
        arrastro = dedo = true; tecla = 0;
        try { calle.setPointerCapture(e.pointerId); } catch (x) {}
        calle.classList.add("manejando");
      }
      meta = Math.max(-L * .3, Math.min(W - L * .7, donde(e) - agarre));
      arrancar();
    });
    function soltar(e) {
      if (!calle.dataset.toque || !e.isPrimary) return;
      // Un toque en la calle lo manda hasta ahí; al soltarlo termina de llegar a donde quedó el dedo
      if (arrastro || (e.type === "pointerup" && calle.dataset.toque === "calle")) {
        meta = Math.max(12, Math.min(W - L - 12, arrastro ? meta : inicio - L / 2)); arrancar();
      }
      dedo = false; delete calle.dataset.toque; calle.classList.remove("manejando");
    }
    calle.addEventListener("pointerup", soltar); calle.addEventListener("pointercancel", soltar);
    carro.addEventListener("click", function (e) { if (!arrastro || !e.detail) pitar(); arrastro = false; });
    carro.addEventListener("dragstart", function (e) { e.preventDefault(); });

    // Con las flechas, mientras la calle se vea y no se esté escribiendo en algo
    window.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      if (e.target.closest && e.target.closest("input, textarea, select, video, [contenteditable]")) return;
      var c = calle.getBoundingClientRect();
      if (c.bottom < 20 || c.top > window.innerHeight - 20) return;
      e.preventDefault();
      if (tecla !== d) v += d * 70;   // un toque corto también lo mueve un poquito
      tecla = d; meta = null; arrancar();
    });
    window.addEventListener("keyup", function (e) { if (e.key === (tecla > 0 ? "ArrowRight" : "ArrowLeft")) tecla = 0; });
    window.addEventListener("blur", function () { tecla = 0; });
    medidas(); x = W * .06; pintar();
    window.addEventListener("resize", function () { medidas(); if (propio && !andando) arrancar(); });
    return rodar;
  }

  // Lo que depende de cuánto se ha bajado: el carro que avanza y el plato que sale
  var carro = document.querySelector(".carro"), rodar = carro && manejo(carro), amanecer = document.querySelector(".amanecer"), pedido = false;
  function medir() {
    pedido = false;
    var alto = window.innerHeight;
    if (carro) {
      var c = carro.parentElement.getBoundingClientRect();
      if (c.bottom > -50) rodar(Math.max(0, Math.min(1.1, window.scrollY / Math.max(1, c.bottom + window.scrollY))));
    }
    if (amanecer) {
      var a = amanecer.getBoundingClientRect();
      if (a.top < alto && a.bottom > 0) amanecer.style.setProperty("--sale", Math.max(0, Math.min(1, (alto - a.top) / (a.height * .95) - .2)).toFixed(4));
    }
  }
  if ((carro || amanecer) && !quieto) {
    window.addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(medir); } }, { passive: true });
    window.addEventListener("resize", medir);
    medir();
  }

  // Nueva Palermo: abre con el letrero (la primera foto) y cada plan enseña la suya; tocarlo otra vez vuelve al letrero
  todos(".escenario", function (e) {
    var fotos = e.querySelectorAll(".fotos > *"), planes = e.querySelectorAll(".planes button");
    planes.forEach(function (b, i) {
      b.addEventListener("click", function () {
        var plan = b.getAttribute("aria-pressed") === "true" ? -1 : i;
        planes.forEach(function (o, k) { o.setAttribute("aria-pressed", String(k === plan)); });
        if (plan >= 0) fotos[plan + 1].loading = "eager";
        fotos.forEach(function (f, k) { f.classList.toggle("activa", k === plan + 1); });
      });
      // con el mouse encima ya se va cargando
      b.addEventListener("pointerenter", function () { fotos[i + 1].loading = "eager"; });
    });
  });

  // Bocado: tocar el plato lo escanea; la primera vez se escanea solo
  todos("[data-escaner]", function (zona) {
    var reloj, escanear = function () {
      clearTimeout(reloj);
      zona.classList.remove("escaneando"); void zona.offsetWidth; zona.classList.add("escaneando");
      reloj = setTimeout(function () { zona.classList.remove("escaneando"); }, 1500);
    };
    zona.querySelector(".escaner").addEventListener("click", escanear);
    if (!quieto) escanear();
  });

  // El letrero de Nueva Palermo: titilan las estrellas de la foto y los bombillos del marco se prenden en fila.
  // Las posiciones son las de cartel-noche.webp (1600 x 900): si cambia la foto, hay que volver a sacarlas.
  // Estrellas: x, y, color del cielo detrás (para apagarlas). Bombillos: x, y, en el orden en que da la vuelta el marco.
  var ESTRELLAS = "411,8,3e456d 1194,19,414871 886,31,404770 1126,47,424a72 239,50,42486f 453,80,404770 573,78,414871 1305,89,4b5075 " +
    "233,108,474c73 522,112,414971 254,123,494d74 703,131,444a71 1293,134,515478 459,159,474c72 476,165,474c74 348,166,4b4e76 " +
    "682,181,484c74 617,186,4a4d75 704,196,4b4d76 688,197,4b4e76 1595,216,626081 108,220,5a597c 1493,220,616082 339,230,55537b " +
    "1254,231,656485 500,250,55537a 1215,267,6c6b8a 1198,275,6d6c8b 1321,275,6d6c8b 112,281,635f81 110,359,7c6d89 96,364,806f8a " +
    "369,425,86728e 1275,424,998c9f 1462,478,9e8a99";
  var BOMBILLOS = "548.4,335.8 567,333.1 585.3,330.2 603.4,326.8 622.5,323.9 642.1,321.6 661.6,318.6 681.1,315.6 701,312.9 721.1,309.9 " +
    "741.6,307.1 762.2,303.6 782.9,300.7 803.9,297.5 825.3,294.1 846.8,291.1 868.9,287.6 891,284.1 913.3,280.9 936.2,277.6 " +
    "959.2,274.1 982.6,270.8 1006.1,266.7 1030.2,263.4 1054.4,259.9 1079,256.2 1104,252.4 1107.9,271.6 1111.8,291.2 1116.1,311.7 " +
    "1120.5,332.5 1124.9,353.8 1129.5,375.9 1133.9,398.6 1138.9,421.7 1143.9,445.6 1148.9,470.5 1154.2,495.6 1159.6,521.9 1145.3,550.6 " +
    "1115.1,552.8 1085.6,554.8 1056.5,557 1027.8,558.9 999.6,560.9 971.8,562.9 944.4,564.7 917.4,566.7 890.7,568.6 864.7,570.2 " +
    "838.9,572 813.4,573.7 788.4,575.5 763.8,577.2 739.3,578.9 715.4,580.6 691.7,582.3 668.3,583.8 645.4,585.5 622.8,587 " +
    "600.3,588.6 578.4,590 556.3,591.6 535,593 513.7,594.7 492.9,596.1 496.9,573.1 500.6,551 504.3,529 507.8,507.8 " +
    "511.4,487.3 514.6,466.8 518.2,447.2 521.4,428 524.5,409.1 527.7,390.6 530.5,372.7 533.6,354.9";

  function halo(color) {
    var l = document.createElement("canvas"); l.width = l.height = 64;
    var c = l.getContext("2d"), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(" + color + ",.95)"); g.addColorStop(.22, "rgba(" + color + ",.5)");
    g.addColorStop(.55, "rgba(" + color + ",.13)"); g.addColorStop(1, "rgba(" + color + ",0)");
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    return l;
  }

  todos(".cartel", function (e) {
    if (quieto) return;
    var foto = e.querySelector("img"), l = document.createElement("canvas"), c = l.getContext("2d");
    var frio = halo("236,240,255"), calido = halo("255,222,150");
    var bombillos = BOMBILLOS.split(" ").map(function (b) { return b.split(",").map(Number); });
    var estrellas = ESTRELLAS.split(" ").map(function (t, i) {
      var p = t.split(",");
      return { x: +p[0], y: +p[1], cielo: "#" + p[2], cada: 2.6 + (i * 7 % 11) * .32, fase: i * 2.4, rayos: i % 3 === 0 };
    });
    var esc, dx, dy, mas, ve = false, anda = false, antes = 0;

    // La foto se recorta para llenar su espacio (object-fit: cover): aquí se repite esa misma cuenta
    function medidas() {
      var w = e.clientWidth, h = e.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
      var pos = getComputedStyle(foto).objectPosition.split(" ").map(parseFloat);
      l.width = w * dpr; l.height = h * dpr;
      esc = Math.max(l.width / 1600, l.height / 900);
      mas = Math.max(1, .55 * dpr / esc);   // con la foto chiquita, las estrellas prendidas crecen para que se noten
      dx = (l.width - 1600 * esc) * pos[0] / 100; dy = (l.height - 900 * esc) * pos[1] / 100;
    }
    function punto(x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
    function brillo(dibujo, x, y, r, a) { c.globalAlpha = a; c.drawImage(dibujo, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }

    function pintar(t) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, l.width, l.height);
      c.setTransform(esc, 0, 0, esc, dx, dy);
      estrellas.forEach(function (s) {
        var k = Math.sin(t * 6.2832 / s.cada + s.fase);
        if (k < 0) { c.globalAlpha = Math.min(1, -k * 1.4); c.fillStyle = s.cielo; punto(s.x, s.y, 4.6); c.globalAlpha = 1; return; }
        brillo(frio, s.x, s.y, (6 + 11 * k) * mas, k);
        c.fillStyle = "rgba(255,255,255," + k + ")"; punto(s.x, s.y, (1.6 + 1.2 * k) * mas);
        if (s.rayos) {
          var largo = 13 * k * mas;
          c.strokeStyle = "rgba(240,243,255," + k * .75 + ")"; c.lineWidth = 1.1 * mas;
          c.beginPath(); c.moveTo(s.x - largo, s.y); c.lineTo(s.x + largo, s.y); c.moveTo(s.x, s.y - largo); c.lineTo(s.x, s.y + largo); c.stroke();
        }
      });
      bombillos.forEach(function (b, i) {
        var k = .5 + .5 * Math.cos(6.2832 * (i / 6 - t / 2.4)); k = k * k * (3 - 2 * k);
        c.fillStyle = "rgba(58,40,72," + .78 * (1 - k) + ")"; punto(b[0], b[1], 6.4);
        c.fillStyle = "rgba(255,243,212," + k + ")"; punto(b[0], b[1], 5.8);
        brillo(calido, b[0], b[1], 17, .8 * k);
      });
    }
    function paso(ahora) {
      if (!ve) { anda = false; return; }
      if (ahora - antes > 30 && !e.matches(".fotos > :not(.activa)")) { antes = ahora; pintar(ahora / 1000); }
      requestAnimationFrame(paso);
    }
    function empezar() {
      e.appendChild(l);
      new ResizeObserver(medidas).observe(e);
      new IntersectionObserver(function (r) { ve = r[0].isIntersecting; if (ve && !anda) { anda = true; requestAnimationFrame(paso); } }).observe(e);
    }
    if (foto.complete && foto.naturalWidth) empezar(); else foto.addEventListener("load", empezar, { once: true });
  });
})();
