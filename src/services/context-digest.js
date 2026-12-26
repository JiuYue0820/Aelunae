'use strict';

// Bound text before serializing. A tail-only slice can lose the question,
// while a head-only slice loses final constraints, errors and exit status.
function excerpt(text, chars) {
  const value = String(text ?? '');
  if (chars <= 0) return '';
  if (value.length <= chars) return value;
  const marker = '\n[…]\n';
  if (chars <= marker.length + 1) return value.slice(-chars);
  const tail = Math.ceil((chars - marker.length) * .4);
  return value.slice(0, chars - marker.length - tail) + marker + value.slice(-tail);
}

function textOf(message) {
  if (typeof message.content === 'string') return message.content;
  return Array.isArray(message.content) ? message.content
    .filter(part => ['text', 'input_text'].includes(part?.type) && typeof part.text === 'string')
    .map(part => part.text).join('\n') : '';
}

function historyRow(message) {
  const { role } = message;
  const row = { role, content: excerpt(textOf(message), role === 'tool' ? 1200 : 4000) };
  if (message.tool_call_id) row.tool_call_id = message.tool_call_id;
  if (message.tool_calls?.length) row.calls = message.tool_calls.map(call => ({
    id: call.id, tool: call.function.name, arguments: excerpt(call.function.arguments, 500),
  }));
  return row;
}

// Always produce parseable records in chronological order. Reserve a share
// for the initial instruction and spend the rest from newest to oldest.
// Never stringify the entire history, raw images or private reasoning.
function packHistory(messages, chars) {
  if (!messages.length || chars < 40) return '[]';
  const kept = [];
  let remaining = chars - 2;
  const add = (message, budget) => {
    const row = historyRow(message);
    let encoded = JSON.stringify(row);
    if (encoded.length > budget && row.calls) {
      row.calls = row.calls.map(({ id, tool }) => ({ id, tool }));
      encoded = JSON.stringify(row);
    }
    if (encoded.length > budget) {
      const original = row.content;
      row.content = '';
      let size = Math.min(original.length, budget - JSON.stringify(row).length);
      if (size < 8) return;
      do {
        row.content = excerpt(original, size);
        encoded = JSON.stringify(row);
        size = Math.floor(size * .75);
      } while (encoded.length > budget && size >= 8);
    }
    if (encoded.length > budget) return;
    kept.push(encoded);
    remaining -= encoded.length + 1;
  };
  const first = messages.length > 1 && messages[0].role === 'user';
  if (first) add(messages[0], Math.floor(remaining / 4));
  const head = kept.pop();
  for (let i = messages.length - 1; i >= Number(first) && remaining >= 32; i--) {
    add(messages[i], remaining);
  }
  if (head) kept.push(head);
  return '[' + kept.reverse().join(',') + ']';
}

// Manual "inherit conversation" also needs a useful local fallback when the
// selected model is offline. Retain the opening goal and the latest exchange.
function sessionDigest(messages, chars) {
  const { taskCheckpoint, fitCheckpoint } = require('./task-checkpoint');
  const history = [];
  for (const m of messages) {
    if (!['user', 'assistant'].includes(m.role) || m.inProgress || m.pending) continue;
    const checkpoint = fitCheckpoint(taskCheckpoint(m), Math.min(2000, Math.floor(chars / 3) - 50));
    const text = m.role === 'assistant' && typeof m.finalContent === 'string' ? m.finalContent : textOf(m);
    const note = checkpoint ? '历史执行记录，继续前核实状态，不要重放未确认、已拒绝或已撤销的操作\n' + JSON.stringify(checkpoint) : '';
    if (text.trim() || note) history.push({ role: m.role, content: [text, note].filter(Boolean).join('\n') });
  }
  if (!history.length) return '';
  const lines = new Map();
  let remaining = chars;
  const add = (index, cap) => {
    const m = history[index];
    const line = (m.role === 'user' ? '用户：' : 'AI：') + excerpt(textOf(m), cap - 3);
    lines.set(index, line);
    remaining -= line.length + 1;
  };
  const latest = history.findLastIndex(m => m.role === 'user');
  for (const index of new Set([0, latest, history.length - 1])) {
    if (index >= 0) add(index, Math.min(4000, Math.floor(chars / 3)));
  }
  for (let i = history.length - 1; i >= 0 && remaining > 40; i--) {
    if (!lines.has(i)) add(i, Math.min(1600, remaining));
  }
  return [...lines.keys()].sort((a, b) => a - b).map(index => lines.get(index)).join('\n');
}

module.exports = { excerpt, packHistory, sessionDigest };
