const ExcelJS = require('exceljs');

/**
 * Reads a sheet into an array of row objects keyed by the header row.
 * Lets non-coders (BA/QA) add test cases in Excel without touching code.
 */
async function readSheet(filePath, sheetName) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  const sheet = sheetName ? workbook.getWorksheet(sheetName) : workbook.worksheets[0];
  if (!sheet) throw new Error(`Sheet "${sheetName}" not found in ${filePath}`);

  const headers = sheet.getRow(1).values.slice(1).map(String);
  const rows = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const values = row.values.slice(1);
    const record = {};
    headers.forEach((h, i) => {
      const v = values[i];
      record[h] = v && typeof v === 'object' && 'text' in v ? v.text : v ?? '';
    });
    rows.push(record);
  });
  return rows;
}

module.exports = { readSheet };
