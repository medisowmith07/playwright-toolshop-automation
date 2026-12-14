/**
 * Builds a one-page HTML summary (pass rate, failures by suite and category) from allure-results.
 * Usage: node scripts/summary-report.js [--results allure-results] [--out reports/summary.html]
 * Useful as a quick report to share with the team or attach to a release ticket.
 */
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const arg = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const resultsDir = path.resolve(arg('--results', 'allure-results'));
const outFile = path.resolve(arg('--out', path.join('reports', 'summary.html')));

if (!fs.existsSync(resultsDir)) {
  console.error(`No results folder at ${resultsDir}. Run the tests first.`);
  process.exit(1);
}

const categories = fs.existsSync(path.join(resultsDir, 'categories.json'))
  ? JSON.parse(fs.readFileSync(path.join(resultsDir, 'categories.json'), 'utf8'))
  : [];

const results = fs
  .readdirSync(resultsDir)
  .filter((f) => f.endsWith('-result.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(resultsDir, f), 'utf8')));

// Keep only the last attempt of each test (retries share a historyId)
const latest = new Map();
for (const r of results) {
  const prev = latest.get(r.historyId);
  if (!prev || r.stop > prev.stop) latest.set(r.historyId, r);
}
const tests = [...latest.values()];

const label = (r, name) => (r.labels || []).find((l) => l.name === name)?.value || '-';
const categorise = (r) => {
  const msg = r.statusDetails?.message || '';
  const trace = r.statusDetails?.trace || '';
  const hit = categories.find(
    (c) =>
      (!c.matchedStatuses || c.matchedStatuses.includes(r.status)) &&
      ((c.messageRegex && new RegExp(c.messageRegex, 's').test(msg)) ||
        (c.traceRegex && new RegExp(c.traceRegex, 's').test(trace))),
  );
  return hit ? hit.name : 'Uncategorised';
};

const count = (s) => tests.filter((t) => t.status === s).length;
const total = tests.length;
const passed = count('passed');
const failed = count('failed') + count('broken');
const skipped = count('skipped');
const passRate = total ? ((passed / total) * 100).toFixed(1) : '0.0';

const bySuite = {};
for (const t of tests) {
  const suite = label(t, 'parentSuite') !== '-' ? label(t, 'parentSuite') : label(t, 'suite');
  bySuite[suite] ??= { passed: 0, failed: 0, skipped: 0 };
  const key = t.status === 'passed' ? 'passed' : t.status === 'skipped' ? 'skipped' : 'failed';
  bySuite[suite][key] += 1;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const failures = tests.filter((t) => ['failed', 'broken'].includes(t.status));

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Test summary</title>
<style>
body{font:14px/1.5 system-ui,sans-serif;margin:32px;color:#1f2933;max-width:1000px}
h1{margin:0 0 4px}.muted{color:#616e7c}
.tiles{display:flex;gap:12px;margin:20px 0}.tile{flex:1;border:1px solid #e4e7eb;border-radius:8px;padding:12px}
.tile b{display:block;font-size:26px}.pass{color:#18794e}.fail{color:#c62a2f}
table{border-collapse:collapse;width:100%;margin:12px 0 28px}th,td{border-bottom:1px solid #e4e7eb;padding:6px 8px;text-align:left;vertical-align:top}
th{background:#f5f7fa}code{font-size:12px;white-space:pre-wrap}
</style></head><body>
<h1>Test execution summary</h1>
<div class="muted">Generated ${esc(new Date().toISOString())} from ${esc(path.basename(resultsDir))}</div>
<div class="tiles">
<div class="tile">Total<b>${total}</b></div>
<div class="tile">Passed<b class="pass">${passed}</b></div>
<div class="tile">Failed<b class="fail">${failed}</b></div>
<div class="tile">Skipped<b>${skipped}</b></div>
<div class="tile">Pass rate<b>${passRate}%</b></div>
</div>
<h2>By suite</h2>
<table><tr><th>Suite</th><th>Passed</th><th>Failed</th><th>Skipped</th></tr>
${Object.entries(bySuite).map(([s, v]) => `<tr><td>${esc(s)}</td><td>${v.passed}</td><td>${v.failed}</td><td>${v.skipped}</td></tr>`).join('')}
</table>
<h2>Failures (${failures.length})</h2>
${failures.length ? `<table><tr><th>Test</th><th>Category</th><th>Error</th></tr>
${failures.map((t) => `<tr><td>${esc(t.fullName || t.name)}</td><td>${esc(categorise(t))}</td><td><code>${esc((t.statusDetails?.message || '').split('\n')[0].slice(0, 300))}</code></td></tr>`).join('')}
</table>` : '<p class="pass">No failures.</p>'}
</body></html>`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, html);
console.log(`Summary: ${passed}/${total} passed (${passRate}%). Written to ${outFile}`);
