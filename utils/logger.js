const { env } = require('./env');

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const threshold = LEVELS[env.logLevel] ?? LEVELS.info;

function log(level, message, meta) {
  if (LEVELS[level] < threshold) return;
  const line = `[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}`;
  // eslint-disable-next-line no-console
  console[level === 'debug' ? 'log' : level](meta ? `${line} ${JSON.stringify(meta)}` : line);
}

/** Small levelled logger so test steps and API calls show up in CI logs. */
const logger = {
  debug: (msg, meta) => log('debug', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  error: (msg, meta) => log('error', msg, meta),
};

module.exports = { logger };
