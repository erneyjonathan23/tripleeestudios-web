#!/usr/bin/env python3
"""Dibuja un letrero de bombillos (SVG) como el de la portada y el de la 404.

Cada letra es un trazo; el script le pone el cuerpo, el borde y los bombillos repartidos parejo.
Uso:  python3 dev/letrero.py TRIPLEEÉ      (imprime el SVG para pegarlo en la página)
      python3 dev/letrero.py 404
Las clases (.letrero, .letra...) estan en src/site.tw.css.
"""
import math
import sys

ALTO = 150
PASO = 15.0      # distancia entre bombillos


def arco(cx, cy, r, a0, a1, n=14):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def panza(r):   # la curva de la R y la P, de arriba a la mitad
    return [(0, 0), (34, 0)] + arco(34, r, r, -90, 90) + [(0, 2 * r)]


LETRAS = {
    "T": (76, [[(0, 0), (76, 0)], [(38, 0), (38, 150)]]),
    "R": (72, [[(0, 0), (0, 150)], panza(38), [(36, 76), (72, 150)]]),
    "I": (0, [[(0, 0), (0, 150)]]),
    "P": (72, [[(0, 0), (0, 150)], panza(40)]),
    "L": (58, [[(0, 0), (0, 150), (58, 150)]]),
    "E": (60, [[(60, 0), (0, 0), (0, 150), (60, 150)], [(0, 75), (50, 75)]]),
    "É": (60, [[(60, 0), (0, 0), (0, 150), (60, 150)], [(0, 75), (50, 75)]]),
    "4": (78, [[(60, 150), (60, 0), (0, 104), (78, 104)]]),
    "0": (80, [arco(40, 40, 40, 180, 360) + arco(40, 110, 40, 0, 180) + [(0, 40)]]),
}
TILDE = [(27, -40), (47, -58)]


def bombillos(trazo):
    """Puntos cada PASO a lo largo del trazo, tramo recto por tramo recto (las curvas van seguidas)."""
    tramos, actual = [], [trazo[0]]
    for i in range(1, len(trazo)):
        actual.append(trazo[i])
        if i < len(trazo) - 1:
            a, b, c = trazo[i - 1], trazo[i], trazo[i + 1]
            giro = abs(math.degrees(math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0])))
            if 40 < min(giro, 360 - giro):
                tramos.append(actual)
                actual = [b]
    tramos.append(actual)
    puntos = []
    for t in tramos:
        largo = [0]
        for a, b in zip(t, t[1:]):
            largo.append(largo[-1] + math.dist(a, b))
        n = max(1, round(largo[-1] / PASO))
        for k in range(n + 1):
            d = largo[-1] * k / n
            j = next((i for i in range(1, len(largo)) if largo[i] >= d - 1e-6), len(largo) - 1)
            f = 0 if largo[j] == largo[j - 1] else (d - largo[j - 1]) / (largo[j] - largo[j - 1])
            puntos.append((t[j - 1][0] + f * (t[j][0] - t[j - 1][0]), t[j - 1][1] + f * (t[j][1] - t[j - 1][1])))
    return puntos


def num(v):
    return ("%.1f" % v).rstrip("0").rstrip(".").replace("-0", "0") if abs(v) < .05 else ("%.1f" % v).rstrip("0").rstrip(".")


def camino(trazos, dx):
    return "".join("M" + "L".join("%s %s" % (num(x + dx), num(y)) for x, y in t) for t in trazos)


def puntos_svg(puntos, dx):
    limpios = []
    for p in puntos:
        if all(math.dist(p, q) > PASO * .55 for q in limpios):
            limpios.append(p)
    return "".join("M%s %sh0" % (num(x + dx), num(y)) for x, y in limpios)


def letrero(texto):
    x, partes, aire = 0, [], 46
    for i, c in enumerate(texto):
        ancho, trazos = LETRAS[c]
        d = camino(trazos, x)
        b = puntos_svg([p for t in trazos for p in bombillos(t)], x)
        tono = "turquesa" if c in "EÉ0" else "rosa"
        sombra = "".join('<use href="#l%d" x="%s" y="%s"/>' % (i, num(k), num(k * 1.15)) for k in (2.5, 5, 7.5, 10))
        partes.append(
            '<g class="letra %s" style="--i:%d"><defs><path id="l%d" d="%s"/></defs><g class="canto">%s</g>'
            '<use class="borde" href="#l%d"/><use class="cara" href="#l%d"/><path class="foco" d="%s"/></g>' % (tono, i, i, d, sombra, i, i, b))
        if c == "É":
            d, b = camino([TILDE], x), puntos_svg(bombillos(TILDE), x)
            partes.append(
                '<g class="letra tilde" style="--i:%d"><defs><path id="lt" d="%s"/></defs><g class="canto"><use href="#lt" x="2.5" y="2.9"/>'
                '<use href="#lt" x="5" y="5.8"/><use href="#lt" x="7.5" y="8.6"/><use href="#lt" x="10" y="11.5"/></g>'
                '<use class="borde" href="#lt"/><use class="cara" href="#lt"/><path class="foco" d="%s"/></g>' % (i + 2, d, b))
        x += ancho + aire
    ancho = x - aire
    # la estructura de metal que lo sostiene sobre el techo
    a, b, y0, y1 = 6, ancho - 6, 176, 228
    n = max(4, round((b - a) / 58))
    paso = (b - a) / n
    metal = "M%s %dH%s" % (num(-10), y0, num(ancho + 10))
    for k in range(n + 1):
        metal += "M%s %dV%d" % (num(a + k * paso), y0, y1)
        if k < n:
            metal += "M%s %dL%s %d" % ((num(a + k * paso), y1, num(a + (k + 1) * paso), y0) if k % 2 else (num(a + k * paso), y0, num(a + (k + 1) * paso), y1))
    arriba = -80 if "É" in texto else -24
    return ('<svg viewBox="-24 %d %s %d" fill="none" aria-hidden="true"><path class="metal" d="%s"/>%s</svg>'
            % (arriba, num(ancho + 58), 228 - arriba, metal, "".join(partes)))


if __name__ == "__main__":
    print(letrero(sys.argv[1] if len(sys.argv) > 1 else "TRIPLEEÉ"))
