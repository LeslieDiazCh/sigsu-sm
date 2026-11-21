"""Gráficos del informe en alta definición (300 dpi). Uso: python graficos.py"""
import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

AQUI = Path(__file__).parent
SALIDA = AQUI / "diagramas"
SALIDA.mkdir(exist_ok=True)
RESUMEN = json.loads((AQUI / "figuras" / "resumen.json").read_text(encoding="utf-8"))

TINTA = "#2F2D3A"
SUAVE = "#6B6880"
REJILLA = "#E6E4EE"
VIOLETAS = ["#4B3BD6", "#8B7EFA", "#C9C2FD"]  # Must, Should, Could: un solo tono, de oscuro a claro

plt.rcParams.update({
    "font.family": "Segoe UI", "font.size": 11, "text.color": TINTA,
    "axes.edgecolor": REJILLA, "axes.labelcolor": SUAVE, "xtick.color": SUAVE, "ytick.color": TINTA,
})


def ejes_limpios(ax, eje="x"):
    for lado in ("top", "right", "left" if eje == "x" else "bottom"):
        ax.spines[lado].set_visible(False)
    ax.grid(axis=eje, color=REJILLA, linewidth=0.8)
    ax.set_axisbelow(True)
    ax.tick_params(length=0)


def guardar(fig, nombre):
    fig.tight_layout()
    fig.savefig(SALIDA / nombre, dpi=300, facecolor="white")
    plt.close(fig)
    print("  ", nombre)


def historias_por_prioridad():
    epicas = RESUMEN["epicas"][::-1]
    nombres = [f"{e['id']} {e['nombre']}" for e in epicas]
    fig, ax = plt.subplots(figsize=(9, 4.2))
    izquierda = [0] * len(epicas)
    for color, nivel, etiqueta in zip(VIOLETAS, ["Must", "Should", "Could"], ["Must (imprescindible)", "Should (importante)", "Could (deseable)"]):
        valores = [e["prioridades"][nivel] for e in epicas]
        barras = ax.barh(nombres, valores, left=izquierda, color=color, height=0.62, label=etiqueta, edgecolor="white", linewidth=2)
        for b, v in zip(barras, valores):
            if v:
                ax.text(b.get_x() + b.get_width() / 2, b.get_y() + b.get_height() / 2, str(v), ha="center", va="center",
                        color="white" if color != VIOLETAS[2] else TINTA, fontsize=10, fontweight="bold")
        izquierda = [a + v for a, v in zip(izquierda, valores)]
    for i, total in enumerate(izquierda):
        ax.text(total + 0.15, i, f"{total} HU", va="center", color=SUAVE, fontsize=10)
    ejes_limpios(ax)
    ax.set_xlabel("Historias de usuario")
    ax.set_xlim(0, max(izquierda) + 1.5)
    ax.legend(loc="lower center", bbox_to_anchor=(0.4, 1.0), ncol=3, frameon=False, fontsize=9.5)
    guardar(fig, "gr-01-historias-prioridad.png")


def endpoints_por_modulo():
    datos = [("auditoria", 2), ("indicadores", 1), ("asistente", 1), ("notificaciones", 3), ("auth", 7), ("usuarios", 11), ("solicitudes", 14), ("catalogos", 24)]
    datos.sort(key=lambda d: d[1])
    fig, ax = plt.subplots(figsize=(8, 3.8))
    barras = ax.barh([d[0] for d in datos], [d[1] for d in datos], color="#6D5DFC", height=0.6)
    for b, (_, v) in zip(barras, datos):
        ax.text(b.get_width() + 0.3, b.get_y() + b.get_height() / 2, str(v), va="center", color=TINTA, fontsize=10.5, fontweight="bold")
    ejes_limpios(ax)
    ax.set_xlabel("Endpoints REST (63 en total)")
    guardar(fig, "gr-02-endpoints-modulo.png")


def endpoints_por_metodo():
    datos = [("GET", 24), ("POST", 20), ("PUT", 9), ("PATCH", 9), ("DELETE", 1)]
    fig, ax = plt.subplots(figsize=(7, 3.6))
    barras = ax.bar([d[0] for d in datos], [d[1] for d in datos], color="#2F7BEA", width=0.58)
    for b, (_, v) in zip(barras, datos):
        ax.text(b.get_x() + b.get_width() / 2, b.get_height() + 0.4, str(v), ha="center", color=TINTA, fontsize=11, fontweight="bold")
    ejes_limpios(ax, "y")
    ax.set_ylabel("Endpoints")
    guardar(fig, "gr-03-endpoints-metodo.png")


def hooks_react():
    datos = [("useContext", 4), ("useCallback", 11), ("useMemo", 15), ("useRef", 16), ("useEffect", 83), ("useState", 142)]
    fig, ax = plt.subplots(figsize=(8, 3.6))
    barras = ax.barh([d[0] for d in datos], [d[1] for d in datos], color="#14A06B", height=0.6)
    for b, (_, v) in zip(barras, datos):
        ax.text(b.get_width() + 1.5, b.get_y() + b.get_height() / 2, str(v), va="center", color=TINTA, fontsize=10.5, fontweight="bold")
    ejes_limpios(ax)
    ax.set_xlabel("Usos en el código del frontend")
    guardar(fig, "gr-04-hooks-react.png")


def pruebas_por_tipo():
    datos = [("Componentes (frontend)", 13), ("Unitarias (frontend)", 21), ("Seguridad (API)", 3),
             ("Integración y API", 27), ("Unitarias (backend)", 27)]
    fig, ax = plt.subplots(figsize=(8, 3.4))
    barras = ax.barh([d[0] for d in datos], [d[1] for d in datos], color="#6D5DFC", height=0.6)
    for b, (_, v) in zip(barras, datos):
        ax.text(b.get_width() + 0.3, b.get_y() + b.get_height() / 2, str(v), va="center", color=TINTA, fontsize=10.5, fontweight="bold")
    ejes_limpios(ax)
    ax.set_xlabel("Pruebas automatizadas (91 en total)")
    guardar(fig, "gr-05-pruebas-tipo.png")


def carga_y_estres():
    etiquetas = ["Carga\n30 usuarios", "Estrés\n200 usuarios"]
    media, p95 = [140, 387], [284, 924]
    fig, ax = plt.subplots(figsize=(7, 3.8))
    x = range(len(etiquetas))
    ancho = 0.34
    b1 = ax.bar([i - ancho / 2 - 0.02 for i in x], media, ancho, color="#C9C2FD", label="Tiempo medio")
    b2 = ax.bar([i + ancho / 2 + 0.02 for i in x], p95, ancho, color="#4B3BD6", label="Percentil 95")
    for barras in (b1, b2):
        for b in barras:
            ax.text(b.get_x() + b.get_width() / 2, b.get_height() + 14, f"{int(b.get_height())} ms", ha="center", color=TINTA, fontsize=10.5, fontweight="bold")
    ax.axhline(500, color="#DB3F86", linewidth=1.4, linestyle="--")
    ax.text(0.5, 515, "Requisito: 500 ms", color="#DB3F86", fontsize=9.5, ha="center")
    ax.set_xticks(list(x), etiquetas)
    ax.set_ylim(0, 1050)
    ejes_limpios(ax, "y")
    ax.set_ylabel("Tiempo de respuesta")
    ax.legend(loc="upper left", frameon=False, fontsize=9.5)
    guardar(fig, "gr-06-carga-estres.png")


print("Gráficos")
historias_por_prioridad()
endpoints_por_modulo()
endpoints_por_metodo()
hooks_react()
pruebas_por_tipo()
carga_y_estres()
