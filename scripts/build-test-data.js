/** Regenerates test-data/login-cases.xlsx. Run: node scripts/build-test-data.js */
const path = require('path');
const ExcelJS = require('exceljs');

(async () => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('LoginCases');
  ws.columns = [
    { header: 'caseId', key: 'caseId', width: 10 },
    { header: 'description', key: 'description', width: 40 },
    { header: 'email', key: 'email', width: 38 },
    { header: 'password', key: 'password', width: 18 },
    { header: 'expectedErrorField', key: 'expectedErrorField', width: 20 },
    { header: 'expectedMessage', key: 'expectedMessage', width: 32 },
  ];
  ws.addRows([
    { caseId: 'LG-01', description: 'Wrong password', email: 'customer@practicesoftwaretesting.com', password: 'wrongpass1', expectedErrorField: 'form', expectedMessage: 'invalid email or password' },
    { caseId: 'LG-02', description: 'Unregistered email', email: 'nobody.here@example.com', password: 'welcome01', expectedErrorField: 'form', expectedMessage: 'invalid email or password' },
    { caseId: 'LG-03', description: 'Empty email', email: '', password: 'welcome01', expectedErrorField: 'email', expectedMessage: 'required' },
    { caseId: 'LG-04', description: 'Empty password', email: 'customer@practicesoftwaretesting.com', password: '', expectedErrorField: 'password', expectedMessage: 'required' },
    { caseId: 'LG-05', description: 'Invalid email format', email: 'not-an-email', password: 'welcome01', expectedErrorField: 'email', expectedMessage: 'format' },
  ]);
  ws.getRow(1).font = { bold: true };
  await wb.xlsx.writeFile(path.join(__dirname, '..', 'test-data', 'login-cases.xlsx'));
  console.log('Wrote test-data/login-cases.xlsx');
})();
