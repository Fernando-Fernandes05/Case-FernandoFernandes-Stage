import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { areas } from "../db/schema.js";
import { buildTree, ProcessTreeNode } from "./tree.service.js";
import PdfPrinter from "pdfmake";
import type { TDocumentDefinitions, Content } from "pdfmake/interfaces.js";
import ExcelJS from "exceljs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

// PDF font setup (moved from routes/export.ts)
const require_ = createRequire(import.meta.url);
const vfsMod = require_("pdfmake/build/vfs_fonts.js") as Record<string, string>;
const vfs: Record<string, string> = (vfsMod as any).pdfMake?.vfs ?? vfsMod;

const fontsDir = path.resolve("data", ".fonts");
fs.mkdirSync(fontsDir, { recursive: true });

for (const [name, b64] of Object.entries(vfs)) {
  const dest = path.join(fontsDir, name);
  if (!fs.existsSync(dest)) {
    fs.writeFileSync(dest, Buffer.from(b64, "base64"));
  }
}

const fonts = {
  Roboto: {
    normal: path.join(fontsDir, "Roboto-Regular.ttf"),
    bold: path.join(fontsDir, "Roboto-Medium.ttf"),
    italics: path.join(fontsDir, "Roboto-Italic.ttf"),
    bolditalics: path.join(fontsDir, "Roboto-MediumItalic.ttf"),
  },
};

const printer = new PdfPrinter(fonts);

function flattenTree(
  nodes: ProcessTreeNode[],
  depth: number = 0
): Array<{
  depth: number;
  id: number;
  name: string;
  description: string | null;
  type: string;
  status: string;
  tools: string;
  people: string;
  documents: string;
}> {
  const rows: ReturnType<typeof flattenTree> = [];
  for (const node of nodes) {
    rows.push({
      depth,
      id: node.id,
      name: node.name,
      description: node.description,
      type: node.type,
      status: node.status,
      tools: node.tools.map((t) => t.name).join(", ") || "-",
      people: node.people.map((p) => p.name).join(", ") || "-",
      documents: node.documents.map((d) => d.title).join(", ") || "-",
    });
    if (node.children.length > 0) {
      rows.push(...flattenTree(node.children, depth + 1));
    }
  }
  return rows;
}

function buildPdfContent(nodes: ProcessTreeNode[], depth: number = 0): Content[] {
  const content: Content[] = [];

  for (const node of nodes) {
    const indent = depth * 15;

    content.push({
      text: `${"  ".repeat(depth)}${depth > 0 ? "\u2514 " : ""}${node.name}`,
      style: depth === 0 ? "processHeader" : "subprocessHeader",
      margin: [indent, depth === 0 ? 12 : 6, 0, 2] as [number, number, number, number],
    });

    const details: string[][] = [];
    if (node.description) {
      details.push(["Descri\u00e7\u00e3o", node.description]);
    }
    details.push(["Tipo", node.type === "systemic" ? "Sist\u00eamico" : "Manual"]);
    details.push([
      "Status",
      node.status === "active" ? "Ativo" : node.status === "inactive" ? "Inativo" : "Rascunho",
    ]);

    if (node.tools.length > 0) {
      details.push(["Ferramentas", node.tools.map((t) => t.name).join(", ")]);
    }
    if (node.people.length > 0) {
      details.push(["Pessoas", node.people.map((p) => p.name).join(", ")]);
    }
    if (node.documents.length > 0) {
      details.push(["Documentos", node.documents.map((d) => d.title).join(", ")]);
    }

    if (details.length > 0) {
      content.push({
        margin: [indent + 10, 0, 0, 4] as [number, number, number, number],
        table: {
          widths: [80, "*"],
          body: details.map((row) => [
            { text: row[0], bold: true, fontSize: 8, color: "#555555" },
            { text: row[1], fontSize: 8 },
          ]),
        },
        layout: "noBorders",
      });
    }

    if (node.children.length > 0) {
      content.push(...buildPdfContent(node.children, depth + 1));
    }
  }

  return content;
}

export const exportService = {
  getAreaName(areaId?: number) {
    if (!areaId) return "Todos os Processos";
    const area = db.select().from(areas).where(eq(areas.id, areaId)).get();
    if (!area) return null;
    return area.name;
  },

  async generatePdf(areaId?: number): Promise<{ buffer: Buffer; areaName: string } | null> {
    const areaName = this.getAreaName(areaId);
    if (areaName === null) return null;

    const tree = buildTree(areaId);

    const docDefinition: TDocumentDefinitions = {
      pageSize: "A4",
      pageMargins: [40, 60, 40, 40],
      content: [
        { text: "Mapeamento de Processos", style: "title" },
        { text: areaName, style: "subtitle" },
        {
          text: `Gerado em: ${new Date().toLocaleDateString("pt-BR")}`,
          style: "date",
          margin: [0, 0, 0, 20] as [number, number, number, number],
        },
        ...buildPdfContent(tree),
      ],
      styles: {
        title: {
          fontSize: 18,
          bold: true,
          alignment: "center",
          margin: [0, 0, 0, 4] as [number, number, number, number],
        },
        subtitle: {
          fontSize: 14,
          alignment: "center",
          color: "#666666",
          margin: [0, 0, 0, 4] as [number, number, number, number],
        },
        date: { fontSize: 9, alignment: "center", color: "#999999" },
        processHeader: { fontSize: 12, bold: true, color: "#1a56db" },
        subprocessHeader: { fontSize: 10, bold: true, color: "#374151" },
      },
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    const chunks: Buffer[] = [];
    pdfDoc.on("data", (chunk: Buffer) => chunks.push(chunk));

    const buffer = await new Promise<Buffer>((resolve, reject) => {
      pdfDoc.on("end", () => resolve(Buffer.concat(chunks)));
      pdfDoc.on("error", reject);
      pdfDoc.end();
    });

    return { buffer, areaName };
  },

  async generateExcel(areaId?: number): Promise<{ buffer: Buffer; areaName: string } | null> {
    const areaName = this.getAreaName(areaId);
    if (areaName === null) return null;

    const tree = buildTree(areaId);
    const flatRows = flattenTree(tree);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Process Mapper";
    workbook.created = new Date();

    const sheet = workbook.addWorksheet("Processos");

    sheet.columns = [
      { header: "N\u00edvel", key: "depth", width: 8 },
      { header: "ID", key: "id", width: 8 },
      { header: "Nome", key: "name", width: 35 },
      { header: "Descri\u00e7\u00e3o", key: "description", width: 40 },
      { header: "Tipo", key: "type", width: 12 },
      { header: "Status", key: "status", width: 12 },
      { header: "Ferramentas", key: "tools", width: 25 },
      { header: "Pessoas", key: "people", width: 25 },
      { header: "Documentos", key: "documents", width: 25 },
    ];

    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1a56db" },
    };
    headerRow.alignment = { vertical: "middle", horizontal: "center" };

    for (const row of flatRows) {
      const indent = "  ".repeat(row.depth);
      const dataRow = sheet.addRow({
        depth: row.depth,
        id: row.id,
        name: `${indent}${row.name}`,
        description: row.description || "",
        type: row.type === "systemic" ? "Sist\u00eamico" : "Manual",
        status: row.status === "active" ? "Ativo" : row.status === "inactive" ? "Inativo" : "Rascunho",
        tools: row.tools,
        people: row.people,
        documents: row.documents,
      });

      if (row.depth === 0) {
        dataRow.font = { bold: true };
      }
    }

    sheet.autoFilter = { from: "A1", to: `I${flatRows.length + 1}` };

    const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
    return { buffer, areaName };
  },
};
