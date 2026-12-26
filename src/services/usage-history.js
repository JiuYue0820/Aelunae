'use strict';
const { providerIdentity } = require('./model-pricing');
const { normalizeUsage } = require('./model-usage');

const fields = ['input', 'output', 'cacheRead', 'cacheWrite'];
const ranges = [7, 30];
const mapFields = fn => Object.fromEntries(fields.map(field => [field, fn(field)]));
const label = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
const localDate = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function calendarDates(now) {
  const day = new Date(now);
  // Local calendar arithmetic, not fixed 24-hour steps across DST boundaries.
  day.setHours(12, 0, 0, 0);
  day.setDate(day.getDate() - ranges.at(-1) + 1);
  return Array.from({ length: ranges.at(-1) }, () => {
    const key = localDate(day);
    day.setDate(day.getDate() + 1);
    return key;
  });
}

function summarize(rows) {
  const total = { calls: 0, tokens: mapFields(() => null), reported: mapFields(() => 0) };
  for (const row of rows) {
    total.calls += row.calls;
    for (const field of fields) {
      if (row.tokens[field] != null) total.tokens[field] = (total.tokens[field] ?? 0) + row.tokens[field];
      total.reported[field] += row.reported[field];
    }
  }
  return total;
}

// One bucket per provider, actual model and local day. No request bodies,
// credentials or conversation identifiers enter the dashboard history.
function recordDailyUsage(history, provider, event, now = new Date()) {
  const actual = label(event.model, 200), model = actual || label(provider.modelId, 200);
  if (!model || provider.kind === 'demo') return history;
  const { family, origin } = providerIdentity(provider);
  const providerName = label(provider.name, 120) || origin || (family === 'local' ? '本地模型' : '模型');
  const key = JSON.stringify([provider.groupId || provider.id || origin || providerName, model]);
  const dates = calendarDates(now), date = dates.at(-1);
  const days = Object.fromEntries(dates.filter(day => Array.isArray(history?.days?.[day])).map(day => [day, history.days[day]]));
  const rows = [...(days[date] || [])], index = rows.findIndex(row => row.key === key), previous = rows[index];
  const tokens = normalizeUsage(event.usage, provider.apiFormat);
  const reported = mapFields(field => Number(tokens[field] != null));
  const total = summarize(previous ? [previous, { calls: 1, tokens, reported }] : [{ calls: 1, tokens, reported }]);
  const row = { key, model, provider: providerName, fallback: (previous?.fallback || 0) + Number(!actual), ...total };
  if (index < 0) rows.push(row); else rows[index] = row;
  days[date] = rows;
  const firstDate = history?.firstDate && history.firstDate < date ? history.firstDate : date;
  return { firstDate, days };
}

function readUsageHistory(history, now = new Date()) {
  const days = calendarDates(now).map(date => {
    const models = (history?.days?.[date] || []).map(({ model, provider, fallback, calls, tokens, reported }) => ({ model, provider, fallback, calls, tokens, reported }));
    return { date, tracked: Boolean(history?.firstDate && history.firstDate <= date), ...summarize(models), models };
  });
  const totals = Object.fromEntries(ranges.map(range => [range, summarize(days.slice(-range))]));
  return { days, totals };
}

module.exports = { recordDailyUsage, readUsageHistory };
