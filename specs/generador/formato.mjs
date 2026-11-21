// Formato común de todos los documentos entregables: limpio, en negro, sin encabezado ni pie de página,
// títulos sin color ni subrayado, tablas con bordes grises finos y sin relleno.
import { readFileSync, writeFileSync } from 'node:fs'
import {
  AlignmentType, BorderStyle, Document, HeadingLevel, ImageRun, LevelFormat, Packer, PageOrientation,
  Paragraph, Table, TableCell, TableRow, TextRun, VerticalAlign, WidthType,
} from 'docx'

export const PROYECTO = 'SIGSU-SM · Sistema Integral de Gestión de Servicios Universitarios – San Marcos'
export const VERSION = 'Versión 1.0 · 23/10/2026'
export const ANCHO = 11906 - 2 * 1418 // A4 vertical, márgenes de 2.5 cm
export const ANCHO_H = 16838 - 2 * 1418 // A4 horizontal

const FUENTE = 'Arial'
const borde = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' }
const BORDES = { top: borde, bottom: borde, left: borde, right: borde }

export const t = (texto, op = {}) => new TextRun({ text: texto, font: FUENTE, ...op })

export function p(texto, op = {}) {
  const runs = Array.isArray(texto) ? texto : [t(texto, op.run)]
  return new Paragraph({ children: runs, spacing: { after: 120, line: 276 }, ...op.parrafo })
}

/** Párrafo "Etiqueta: texto" con la etiqueta en negrita. */
export const campo = (etiqueta, texto) => p([t(`${etiqueta}: `, { bold: true }), t(texto)])

export const h1 = (texto) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [t(texto)] })
export const h2 = (texto) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [t(texto)] })
export const espacio = () => new Paragraph({ children: [], spacing: { after: 60 } })

let instanciaLista = 0
export function lista(items, numerada = false) {
  instanciaLista++
  const inst = instanciaLista
  return items.map(
    (it) =>
      new Paragraph({
        children: Array.isArray(it) ? it : [t(it)],
        numbering: { reference: numerada ? 'numerada' : 'vinetas', level: 0, instance: numerada ? inst : undefined },
        spacing: { after: 80, line: 264 },
      }),
  )
}

function celda(contenido, ancho, op = {}) {
  const parrafos = (Array.isArray(contenido) ? contenido : [contenido]).map(
    (c) =>
      c instanceof Paragraph
        ? c
        : new Paragraph({ children: [t(String(c ?? ''), { bold: op.negrita, size: op.tam || 19 })], spacing: { after: 40 } }),
  )
  return new TableCell({
    children: parrafos,
    width: { size: ancho, type: WidthType.DXA },
    borders: BORDES,
    margins: { top: 70, bottom: 70, left: 100, right: 100 },
    verticalAlign: VerticalAlign.TOP,
  })
}

/** Tabla con encabezado en negrita y anchos proporcionales al ancho útil. */
export function tabla(encabezados, filas, proporciones, anchoTotal = ANCHO) {
  const suma = proporciones.reduce((a, b) => a + b, 0)
  const anchos = proporciones.map((x) => Math.floor((x / suma) * anchoTotal))
  anchos[anchos.length - 1] += anchoTotal - anchos.reduce((a, b) => a + b, 0)
  return new Table({
    width: { size: anchoTotal, type: WidthType.DXA },
    columnWidths: anchos,
    rows: [
      new TableRow({ tableHeader: true, children: encabezados.map((e, i) => celda(e, anchos[i], { negrita: true })) }),
      ...filas.map((f) => new TableRow({ cantSplit: true, children: f.map((c, i) => celda(c, anchos[i])) })),
    ],
  })
}

function tamPng(ruta) {
  const b = readFileSync(ruta)
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }
}

/** Imagen PNG centrada; anchoPx en puntos de pantalla (unos 600 ocupan el ancho útil vertical). */
export function imagen(ruta, anchoPx, op = {}) {
  const { w, h } = tamPng(ruta)
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: op.despues ?? 200 },
    keepNext: op.keepNext,
    children: [new ImageRun({ type: 'png', data: readFileSync(ruta), transformation: { width: anchoPx, height: Math.round((anchoPx * h) / w) } })],
  })
}

/** Pie de figura discreto (texto de la figura, no comentario). */
export const pieFigura = (texto) =>
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [t(texto, { size: 18 })] })

export function portada(titulo, version = VERSION) {
  return [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [t(titulo)] }),
    p(PROYECTO, { parrafo: { spacing: { after: 40 } } }),
    p(version, { parrafo: { spacing: { after: 360 } } }),
  ]
}

export async function guardarDocx(ruta, hijos, horizontal = false) {
  const nombre = ruta.split(/[\\/]/).pop()
  const doc = new Document({
    creator: 'Leslie Díaz',
    title: nombre.replace('.docx', '').replace(/_/g, ' '),
    styles: {
      default: { document: { run: { font: FUENTE, size: 21, color: '000000' } } },
      paragraphStyles: [
        { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', run: { font: FUENTE, size: 40, bold: true, color: '000000' }, paragraph: { spacing: { after: 120 } } },
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FUENTE, size: 28, bold: true, color: '000000' }, paragraph: { spacing: { before: 360, after: 160 }, outlineLevel: 0, keepNext: true } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FUENTE, size: 23, bold: true, color: '000000' }, paragraph: { spacing: { before: 240, after: 100 }, outlineLevel: 1, keepNext: true } },
      ],
    },
    numbering: {
      config: [
        { reference: 'vinetas', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
        { reference: 'numerada', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 340 } } } }] },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: horizontal ? { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE } : { width: 11906, height: 16838 },
            margin: { top: 1418, bottom: 1418, left: 1418, right: 1418 },
          },
        },
        children: hijos,
      },
    ],
  })
  writeFileSync(ruta, await Packer.toBuffer(doc))
  console.log('  ', nombre)
}
