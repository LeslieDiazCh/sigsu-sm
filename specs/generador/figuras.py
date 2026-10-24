"""Figuras de los documentos de especificación. Colores claros y tenues; texto en gris oscuro."""
import json
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch

BASE = Path(__file__).parent / "figuras"
RESUMEN = json.loads((BASE / "resumen.json").read_text(encoding="utf-8"))

TINTA = "#2F2D3A"
LINEA = "#9C99AE"
SUAVES = ["#E9E6FB", "#E3EEFB", "#FBEFDF", "#FBE6EF", "#E2F4EC", "#EEF0F4"]
BORDES = ["#C9C2EE", "#BFD5F2", "#EFD3AE", "#EFC3D6", "#B9E2CF", "#CFD3DC"]

plt.rcParams.update({"font.family": "Segoe UI", "font.size": 10, "text.color": TINTA})


def caja(ax, x, y, w, h, texto, fondo, borde, tam=10, negrita=False):
    ax.add_patch(FancyBboxPatch((x - w / 2, y - h / 2), w, h, boxstyle="round,pad=0.02,rounding_size=0.08",
                                facecolor=fondo, edgecolor=borde, linewidth=1.1))
    ax.text(x, y, texto, ha="center", va="center", fontsize=tam, fontweight="bold" if negrita else "normal",
            color=TINTA, linespacing=1.35)


def mapa_epicas():
    import textwrap

    epicas = RESUMEN["epicas"]
    fig, ax = plt.subplots(figsize=(11, 4.3), dpi=200)
    ax.set_xlim(0, 12)
    ax.set_ylim(0.6, 5.0)
    ax.axis("off")
    caja(ax, 6, 4.55, 6.4, 0.62, "Tema: " + RESUMEN["tema"], "#F4F3F8", "#C9C7D3", 11, True)
    paso = 12 / len(epicas)
    for i, e in enumerate(epicas):
        x = paso / 2 + i * paso
        ax.add_patch(FancyArrowPatch((6, 4.24), (x, 3.78), arrowstyle="-", color=LINEA, linewidth=0.9))
        nombre = "\n".join(textwrap.wrap(e["nombre"], 17))
        caja(ax, x, 3.3, paso - 0.25, 0.95, f"{e['id']}\n{nombre}", SUAVES[i], BORDES[i], 8.8, True)
        ax.add_patch(FancyArrowPatch((x, 2.82), (x, 2.62), arrowstyle="-", color=LINEA, linewidth=0.9))
        hus = e["historias"]
        filas = [", ".join(hus[j:j + 3]) for j in range(0, len(hus), 3)]
        caja(ax, x, 1.75, paso - 0.25, 1.72, "\n".join(filas) + f"\n\n{e['puntos']} puntos", "#FFFFFF", BORDES[i], 8.3)
    fig.tight_layout(pad=0.3)
    fig.savefig(BASE / "fig-mapa-epicas.png", facecolor="white")
    plt.close(fig)


def diagrama_estados():
    nombres = ["Registrada", "En evaluación", "Asignada", "En atención", "Resuelta", "Cerrada"]
    fondos = ["#EEF0F4", "#FBEFDF", "#E3EEFB", "#ECE6FB", "#E2F4EC", "#E9EAEE"]
    bordes = ["#C9CED8", "#EFD3AE", "#BFD5F2", "#CDC0F2", "#B9E2CF", "#C3C6CF"]
    fig, ax = plt.subplots(figsize=(11.5, 4.2), dpi=200)
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 4.4)
    ax.axis("off")
    xs = [1 + i * 2 for i in range(6)]
    y = 2.2
    for i, (x, n) in enumerate(zip(xs, nombres)):
        caja(ax, x, y, 1.6, 0.62, f"{i + 1}. {n}", fondos[i], bordes[i], 9.5, True)
    avance = ["Evaluar\n(supervisor)", "Asignar\n(supervisor)", "Iniciar\n(técnico)", "Resolver\n(técnico)", "Confirmar\n(solicitante)"]
    for i in range(5):
        ax.add_patch(FancyArrowPatch((xs[i] + 0.82, y), (xs[i + 1] - 0.82, y), arrowstyle="-|>", mutation_scale=11,
                                     color="#6F6C80", linewidth=1.1))
        ax.text((xs[i] + xs[i + 1]) / 2, y + 0.42, avance[i], ha="center", va="bottom", fontsize=7.5, color="#55526A")

    def curva(a, b, rad, texto, yt, estilo="--", color="#9A97AD"):
        ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", mutation_scale=10, color=color, linewidth=1,
                                     linestyle=estilo, connectionstyle=f"arc3,rad={rad}"))
        ax.text((a[0] + b[0]) / 2, yt, texto, ha="center", va="center", fontsize=7.5, color="#55526A",
                bbox=dict(boxstyle="round,pad=0.2", facecolor="white", edgecolor="none"))

    curva((xs[2], y - 0.33), (xs[1], y - 0.33), -0.6, "Devolver (técnico, con motivo)", 1.2)
    curva((xs[4], y - 0.33), (xs[3], y - 0.33), -0.6, "Rechazar (solicitante, con motivo)", 1.2)
    curva((xs[1], y + 0.33), (xs[5], y + 0.33), -0.28, "Cerrar como duplicada o improcedente (supervisor)", 3.95, "-")
    curva((xs[4] + 0.1, y - 0.33), (xs[5] - 0.1, y - 0.33), 0.55, "Cierre automático\n(sistema, 3 días hábiles)", 1.05)
    fig.tight_layout(pad=0.3)
    fig.savefig(BASE / "fig-estados.png", facecolor="white")
    plt.close(fig)


def puntos_por_epica():
    epicas = RESUMEN["epicas"]
    fig, ax = plt.subplots(figsize=(8.5, 3.4), dpi=200)
    etiquetas = [f"{e['id']} {e['nombre']}" for e in epicas][::-1]
    valores = [e["puntos"] for e in epicas][::-1]
    barras = ax.barh(etiquetas, valores, color="#CFC8F3", edgecolor="#B3A9EC", height=0.55)
    for b, v in zip(barras, valores):
        ax.text(v + 0.4, b.get_y() + b.get_height() / 2, f"{v} pts", va="center", fontsize=9, color=TINTA)
    ax.set_xlabel("Puntos de historia", color="#55526A")
    for lado in ["top", "right", "left"]:
        ax.spines[lado].set_visible(False)
    ax.spines["bottom"].set_color("#D5D3DE")
    ax.tick_params(colors="#55526A", length=0)
    ax.grid(axis="x", color="#EEEDF3")
    ax.set_axisbelow(True)
    fig.tight_layout()
    fig.savefig(BASE / "fig-puntos-epicas.png", facecolor="white")
    plt.close(fig)


def flecha(ax, a, b, texto=None, estilo="-|>", ls="-"):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle=estilo, mutation_scale=11, color="#6F6C80", linewidth=1.1, linestyle=ls))
    if texto:
        ax.text((a[0] + b[0]) / 2 + 0.15, (a[1] + b[1]) / 2, texto, ha="left", va="center", fontsize=8.5, color="#55526A")


def arquitectura_preliminar():
    fig, ax = plt.subplots(figsize=(7.2, 7.6), dpi=200)
    ax.set_xlim(0, 8)
    ax.set_ylim(0, 9.4)
    ax.axis("off")
    caja(ax, 4, 8.8, 3.2, 0.6, "Usuarios\nsolicitantes · técnicos · supervisores · administradores", "#F4F3F8", "#C9C7D3", 8.5)
    caja(ax, 4, 7.35, 3.6, 0.8, "Frontend React 19 + Vite\nnavegador (escritorio y celular)", SUAVES[0], BORDES[0], 9.5, True)
    caja(ax, 4, 5.55, 3.2, 0.95, "API REST · Spring Boot 4.1\ncontroladores · servicios ·\nDTO · seguridad JWT", SUAVES[1], BORDES[1], 9.0, True)
    caja(ax, 4, 3.75, 3.6, 0.8, "MySQL 8\nesquema versionado con Flyway", SUAVES[4], BORDES[4], 9.5, True)
    flecha(ax, (4, 8.48), (4, 7.77))
    flecha(ax, (4, 6.93), (4, 5.97), "HTTPS · JSON")
    flecha(ax, (4, 5.13), (4, 4.17), "JPA / Hibernate")
    caja(ax, 0.95, 5.55, 1.6, 0.7, "Correo\n(Mailpit / SMTP)", SUAVES[3], BORDES[3], 8.2)
    caja(ax, 7.05, 5.55, 1.6, 0.7, "Archivos de\nevidencias", SUAVES[2], BORDES[2], 8.2)
    flecha(ax, (2.36, 5.55), (1.8, 5.55))
    flecha(ax, (5.64, 5.55), (6.2, 5.55), estilo="<|-|>")
    caja(ax, 4, 2.2, 6.6, 0.62, "Git (ramas) · Docker · CI/CD · Cloud", "#EEF0F4", "#CFD3DC", 9.5, True)
    caja(ax, 4, 1.0, 6.6, 0.62, "Observabilidad: logs con id de correlación · métricas · trazas", "#EEF0F4", "#CFD3DC", 9.5, True)
    fig.tight_layout(pad=0.3)
    fig.savefig(BASE / "fig-arquitectura-preliminar.png", facecolor="white")
    plt.close(fig)


def contexto():
    fig, ax = plt.subplots(figsize=(9.5, 5.2), dpi=200)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 5.6)
    ax.axis("off")
    caja(ax, 5, 2.8, 3.0, 1.1, "SIGSU-SM\nSistema Integral de Gestión\nde Servicios Universitarios", "#F1EFFB", "#C9C2EE", 10, True)
    actores = [
        (1.4, 4.7, "Solicitante\nestudiante · docente ·\npersonal administrativo", "Registra y confirma"),
        (8.6, 4.7, "Supervisor", "Evalúa, asigna y mide"),
        (1.4, 0.9, "Técnico", "Atiende y resuelve"),
        (8.6, 0.9, "Administrador", "Configura y audita"),
        (5.0, 5.15, "Servidor de correo", "Avisos y enlaces"),
        (5.0, 0.45, "Tareas programadas", "Cierre automático y vencimientos"),
    ]
    puntos = [((2.55, 4.27), (3.55, 3.35)), ((7.45, 4.27), (6.45, 3.35)), ((2.55, 1.33), (3.55, 2.25)),
              ((7.45, 1.33), (6.45, 2.25)), ((5.0, 4.87), (5.0, 3.35)), ((5.0, 0.73), (5.0, 2.25))]
    for i, (x, y, nombre, rel) in enumerate(actores):
        externo = i >= 4
        caja(ax, x, y, 2.3 if not externo else 2.1, 0.85 if not externo else 0.55, nombre,
             "#FFFFFF" if not externo else "#F4F4F6", BORDES[i % len(BORDES)], 8.5, not externo)
        a, b = puntos[i]
        ax.add_patch(FancyArrowPatch(a, b, arrowstyle="<|-|>", mutation_scale=9, color=LINEA, linewidth=1))
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        ax.text(mx + (0.0 if externo else 0), my, rel, ha="center", va="center", fontsize=7.8, color="#55526A",
                bbox=dict(boxstyle="round,pad=0.2", facecolor="white", edgecolor="none"))
    fig.tight_layout(pad=0.3)
    fig.savefig(BASE / "fig-contexto.png", facecolor="white")
    plt.close(fig)


def modulos_backend():
    fig, ax = plt.subplots(figsize=(10, 5.2), dpi=200)
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 6.9)
    ax.axis("off")
    caja(ax, 6, 6.45, 11.4, 0.55, "API REST /api/v1 · Spring Security (JWT en cookie) · manejo global de errores · id de correlación",
         "#F4F3F8", "#C9C7D3", 8.8, True)
    modulos = ["auth", "usuarios", "catalogos", "solicitudes", "notificaciones", "indicadores", "auditoria"]
    paso = 12 / len(modulos)
    for i, m in enumerate(modulos):
        x = paso / 2 + i * paso
        caja(ax, x, 4.5, paso - 0.2, 0.6, m, SUAVES[i % 6], BORDES[i % 6], 9, True)
        for j, capa in enumerate(["api", "aplicacion", "dominio", "datos"]):
            caja(ax, x, 3.6 - j * 0.62, paso - 0.35, 0.45, capa, "#FFFFFF", BORDES[i % 6], 7.8)
    for destino in (4, 6):
        ax.add_patch(FancyArrowPatch((paso * 3.5, 4.82), (paso * (destino + 0.5), 4.82), arrowstyle="-|>", mutation_scale=10,
                                     color="#8A879C", linestyle="--", linewidth=1, connectionstyle="arc3,rad=-0.28"))
    ax.text(paso * 5.5, 5.72, "eventos de dominio", ha="center", fontsize=7.8, color="#55526A",
            bbox=dict(boxstyle="round,pad=0.15", facecolor="white", edgecolor="none"))
    caja(ax, 6, 0.45, 11.4, 0.55, "comun: configuración · seguridad · archivos (interfaz) · correo (interfaz) · utilidades",
         "#EEF0F4", "#CFD3DC", 8.8, True)
    fig.tight_layout(pad=0.3)
    fig.savefig(BASE / "fig-modulos-backend.png", facecolor="white")
    plt.close(fig)


def plan_trabajo():
    fases = [
        ("Fase I · Análisis, especificación y prototipo", 1, 4, SUAVES[0], BORDES[0]),
        ("Fase II · Construcción full stack (MVP)", 5, 10, SUAVES[1], BORDES[1]),
        ("Fase III · APIs, nube, DevOps y seguridad", 11, 13, SUAVES[2], BORDES[2]),
        ("Fase IV · Calidad, rendimiento y observabilidad", 14, 16, SUAVES[4], BORDES[4]),
    ]
    fig, ax = plt.subplots(figsize=(10, 2.9), dpi=200)
    for i, (nombre, ini, fin, fondo, borde) in enumerate(fases):
        y = len(fases) - 1 - i
        ax.barh(y, fin - ini + 1, left=ini - 0.5, height=0.55, color=fondo, edgecolor=borde, linewidth=1.1)
        ax.text((ini + fin) / 2, y, f"Sem. {ini}–{fin}", ha="center", va="center", fontsize=8, color=TINTA)
    for semana, texto in [(10, "Semana 10\npresentación parcial"), (16, "Semana 16\nsustentación final")]:
        ax.axvline(semana + 0.5, color="#B9B6C8", linestyle="--", linewidth=1)
        ax.text(semana + 0.5, len(fases) - 0.35, texto, ha="center", va="bottom", fontsize=7.8, color="#55526A")
    ax.set_xlim(0.5, 16.7)
    ax.set_ylim(-0.6, len(fases) + 0.4)
    ax.set_xticks(range(1, 17))
    ax.set_yticks(range(len(fases)))
    ax.set_yticklabels([f[0] for f in fases][::-1], fontsize=8.6, color=TINTA)
    ax.set_xlabel("Semana", color="#55526A")
    for lado in ["top", "right", "left"]:
        ax.spines[lado].set_visible(False)
    ax.spines["bottom"].set_color("#D5D3DE")
    ax.tick_params(colors="#55526A", length=0)
    fig.tight_layout()
    fig.savefig(BASE / "fig-plan-trabajo.png", facecolor="white")
    plt.close(fig)


if __name__ == "__main__":
    mapa_epicas()
    diagrama_estados()
    puntos_por_epica()
    arquitectura_preliminar()
    contexto()
    modulos_backend()
    plan_trabajo()
    print("figuras generadas", file=sys.stderr)
