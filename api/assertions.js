const { expect } = require('@playwright/test');

/**
 * Reusable API assertions. Each takes a Playwright APIResponse (and parsed body where needed),
 * so tests read like a checklist and failures name the exact rule that broke.
 */
const SLA_MS = { fast: 2_000, normal: 5_000 };

async function assertStatus(response, expected) {
  const allowed = Array.isArray(expected) ? expected : [expected];
  expect(allowed, `Expected status ${allowed.join('/')} for ${response.url()}, got ${response.status()}`).toContain(
    response.status(),
  );
}

function assertJsonContentType(response) {
  expect(response.headers()['content-type'] || '').toContain('application/json');
}

function assertResponseTime(startedAt, slaMs = SLA_MS.normal) {
  const elapsed = Date.now() - startedAt;
  expect(elapsed, `Response took ${elapsed} ms (SLA ${slaMs} ms)`).toBeLessThan(slaMs);
}

/**
 * Minimal schema check: { field: 'string' | 'number' | 'boolean' | 'object' | 'array' }.
 * A leading "?" means the field may be null; "string|number" allows either type.
 */
function assertSchema(obj, schema, label = 'object') {
  for (const [field, rule] of Object.entries(schema)) {
    const nullable = rule.startsWith('?');
    const type = nullable ? rule.slice(1) : rule;
    expect(obj, `${label} is missing "${field}"`).toHaveProperty(field);
    const value = obj[field];
    if (nullable && value === null) continue;
    const actual = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
    expect(type.split('|'), `${label}.${field} should be ${type}, got ${actual}`).toContain(actual);
  }
}

function assertPagination(body) {
  assertSchema(body, { current_page: 'number', per_page: 'number', total: 'number', data: 'array' }, 'page');
  expect(body.data.length).toBeLessThanOrEqual(body.per_page);
}

/** Error responses must not leak server internals. */
async function assertNoStackTrace(response) {
  const text = await response.text();
  expect(text, 'Error body leaks a stack trace').not.toMatch(/(at \w+ \(|Stack trace|\.php:\d+|Exception in)/i);
}

module.exports = { SLA_MS, assertStatus, assertJsonContentType, assertResponseTime, assertSchema, assertPagination, assertNoStackTrace };
