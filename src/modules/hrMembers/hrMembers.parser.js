import ExcelJS from "exceljs";
import { parse } from "csv-parse/sync";

//cell cleaning
const cell_text = (v) => {
  if (v == null) return "";
  if (typeof v === "object") {
    if (v.text) return String(v.text);
    if (v.richText) return v.richText.map((r) => r.text).join("");
    if (v.result != null) return String(v.result);
    return "";
  }
  return String(v);
};

//توحيد اسماء الاعمدة
const norm_header = (h) =>
  cell_text(h)
    .toLowerCase()
    .replace(/[\s_-]/g, "");

//----------------parse function------------
export const parse_sheet = async (file) => {
  const ext = file.originalname.split(".").pop().toLowerCase();

  //-----------csv-----------
  if (ext === "csv") {
    const rows = parse(file.buffer, {
      columns: (headers) => headers.map(norm_header),
      skip_empty_lines: true,
      bom: true, // ملفات CSV من إكسيل بتيجي بـ BOM
      trim: true,
    });
    return rows.map((r, i) => ({ ...r, __row: i + 2 }));
  }

  //-----------xlsx-----------
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(file.buffer);
  const ws = wb.worksheets[0];
  if (!ws) return [];

  const headers = [];
  //----------تخزين اسماء ال headers-----
  ws.getRow(1).eachCell((c, i) => (headers[i] = norm_header(c.value)));

  const rows = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const obj = { __row: n };
    headers.forEach((h, i) => {
      if (h) obj[h] = cell_text(row.getCell(i).value).trim();
    });
    rows.push(obj);
  });
  return rows;
};
