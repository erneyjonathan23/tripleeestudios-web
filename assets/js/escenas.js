/* TRIPLEEÉ Studios — las escenas: la ciudad de noche, el letrero, el carro, las fotos del juego que se escogen,
   el plato de Bocado que amanece y se escanea, y la lluvia. Sin este archivo todo el contenido se lee igual.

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

  // El letrero es un interruptor: prende y apaga la ciudad
  todos("button.letrero", function (b) {
    var s = b.closest("[data-luz]");
    b.addEventListener("click", function () {
      var si = s.getAttribute("data-luz") === "no";
      s.setAttribute("data-luz", si ? "si" : "no");
      b.setAttribute("aria-pressed", String(si));
    });
  });

  // Lo que depende de cuánto se ha bajado: el carro que avanza y el plato que sale
  var carro = document.querySelector(".carro"), amanecer = document.querySelector(".amanecer"), pedido = false;
  function medir() {
    pedido = false;
    var alto = window.innerHeight;
    if (carro) {
      var c = carro.parentElement.getBoundingClientRect();
      if (c.bottom > -50) carro.style.setProperty("--avance", Math.max(0, Math.min(1.1, window.scrollY / Math.max(1, c.bottom + window.scrollY))).toFixed(4));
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

  // Nueva Palermo: cada plan enseña su foto
  todos(".escenario", function (e) {
    var fotos = e.querySelectorAll(".fotos img"), planes = e.querySelectorAll(".planes button");
    planes.forEach(function (b, i) {
      b.addEventListener("click", function () {
        planes.forEach(function (o, k) { o.setAttribute("aria-pressed", String(k === i)); });
        fotos.forEach(function (f, k) { if (k === i) f.loading = "eager"; f.classList.toggle("activa", k === i); });
      });
      // con el mouse encima ya se va cargando
      b.addEventListener("pointerenter", function () { fotos[i].loading = "eager"; });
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

  // Lluvia sobre la persecución
  todos("canvas.lluvia", function (l) {
    if (quieto) { l.remove(); return; }
    var c = l.getContext("2d"), gotas = [], w, h, ve = false, anda = false;
    function medidas() {
      w = l.width = l.clientWidth; h = l.height = l.clientHeight; gotas = [];
      for (var i = 0, n = Math.min(170, w / 7); i < n; i++) gotas.push([Math.random() * w * 1.1, Math.random() * h, .4 + Math.random() * .6]);
    }
    function paso() {
      if (!ve) { anda = false; return; }
      c.clearRect(0, 0, w, h); c.lineWidth = 1.2;
      gotas.forEach(function (g) {
        g[1] += 15 * g[2] + 5; g[0] -= 1.6 * g[2];
        if (g[1] > h) { g[1] = -40; g[0] = Math.random() * w * 1.1; }
        c.strokeStyle = "rgba(214,222,255," + g[2] * .38 + ")";
        c.beginPath(); c.moveTo(g[0], g[1]); c.lineTo(g[0] - 2.6 * g[2], g[1] + 26 * g[2]); c.stroke();
      });
      requestAnimationFrame(paso);
    }
    new ResizeObserver(medidas).observe(l);
    new IntersectionObserver(function (e) { ve = e[0].isIntersecting; if (ve && !anda) { anda = true; requestAnimationFrame(paso); } }).observe(l);
  });
})();
