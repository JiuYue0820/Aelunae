'use strict';

const path = require('node:path');
const fileKey = value => process.platform === 'win32' ? path.normalize(value).toLowerCase() : path.normalize(value);
const rows = value => Array.isArray(value) ? value : [];
const label = (value, cap) => typeof value === 'string' ? value.slice(0, cap) : '';
const pathOf = value => typeof value === 'string' && value.length <= 400 ? value : '';
const timeline = message => rows(message.timeline || message.blocks || message.activities);

function decode(value) {
  if (typeof value !== 'string') return value;
  try { return JSON.parse(value); } catch { return null; }
}

// A request, a missing result and a pruned JSON excerpt are not write receipts.
function outcome(tool, args, result, call = {}) {
  if (result?.denied || call.approval === 'denied') return 'denied';
  if (result?.skipped) return 'skipped';
  if (result?.canceled || result?.timedOut || result?.doNotReplay ||
      ['stopped', 'running', 'timed_out', 'canceled'].includes(result?.state) ||
      ['running', 'canceled'].includes(call.state)) return 'uncertain';
  if (result?.error || result?.isError || result?.state === 'failed' || call.failed ||
      (result?.exitCode != null && result.exitCode !== 0)) return 'failed';
  if (!result || typeof result !== 'object' || result.truncated) return 'uncertain';
  if (tool === 'terminal') return result.exitCode === 0 ? 'completed' : 'uncertain';
  if (tool === 'plan') return result.updated === true ? 'completed' : 'uncertain';
  if (tool === 'files' && ['read', 'list', 'search'].includes(args.action)) return 'completed';
  if (tool === 'files' || tool === 'artifacts') {
    const receipt = args.action === 'delete' ? result.recycled : args.action === 'mkdir' ? result.created : result.written;
    return receipt === true || (receipt && receipt === (args.path || args.output)) ? 'completed' : 'uncertain';
  }
  return 'completed';
}

// Only copy short identifiers from event records. Child answers, command lines,
// file contents, approval previews and private reasoning stay out of the checkpoint.
function taskCheckpoint(message) {
  if (message.role !== 'assistant' || message.inProgress || message.pending || message.scheduleTaskId || message.scheduleRunId) return;
  const interrupted = Boolean(message.status || message.error);
  const data = {};
  const add = (key, value, cap = 12) => {
    const list = data[key] ||= [];
    if (list.length === cap) list.shift();
    list.push(value);
  };
  const reverted = new Set();
  for (const item of rows(message.fileReview)) {
    const file = pathOf(item?.path);
    if (!file || !['kept', 'reverted'].includes(item.status)) continue;
    if (item.status === 'reverted') reverted.add(fileKey(file));
    add(item.status, file, 24);
  }
  if (interrupted) {
    for (const text of rows(message.steering).slice(-3)) if (text) add('corrections', label(text, 240));
    for (const step of rows(message.plan)) {
      if (step?.text) add(step.status === 'completed' ? 'finishedSteps' : 'remaining', label(step.text, 180));
    }
    const files = new Set();
    function record(call, agent) {
      if (!call?.name) return;
      const args = call.arguments || {};
      const status = outcome(call.name, args, decode(call.result), call);
      const file = pathOf(args.path || args.output);
      const write = (call.name === 'files' && ['write', 'edit', 'delete', 'mkdir'].includes(args.action)) ||
        (call.name === 'artifacts' && args.output);
      if (status === 'completed') {
        if (write && file) files.add(file);
        return;
      }
      if (status === 'skipped' || (!write && ['files', 'artifacts'].includes(call.name) && status === 'uncertain' && call.result != null)) return;
      add(status, { tool: label(call.name, 64), action: label(args.action, 64) || undefined, path: file || undefined, agent });
    }
    function scan(source, agent) {
      for (const row of timeline(source)) {
        if (row?.kind === 'batch') for (const call of rows(row.calls)) record(call, agent);
        else if (row?.kind === 'tool' || (!row?.kind && row?.name)) record(row, agent);
        else if (!agent && row?.kind === 'subagent') {
          const name = label(row.agentId || row.label, 128) || 'worker';
          add('agents', { name, state: ['done', 'failed'].includes(row.state) ? row.state : 'interrupted', task: label(row.task, 160) }, 8);
          if (row.child) scan(row.child, name);
        }
      }
    }
    scan(message);
    for (const change of rows(message.changes)) if (pathOf(change?.path)) files.add(change.path);
    for (const file of files) if (!reverted.has(fileKey(file))) add('files', file, 24);
  }
  if (Object.keys(data).length) return { interrupted, ...data };
}

// Reserve space for each kind of evidence before adding more entries.
// Keep records intact so a clipped path can never refer to a different file.
function fitCheckpoint(data, budget) {
  if (!data) return;
  const result = { interrupted: data.interrupted === true };
  const fields = ['denied', 'reverted', 'uncertain', 'corrections', 'remaining', 'agents', 'failed', 'files', 'finishedSteps', 'kept'];
  let remaining = budget - JSON.stringify(result).length;
  for (let i = 0; i < 24 && remaining > 2; i++) {
    for (const key of fields) {
      const entry = rows(data[key]).at(-1 - i);
      if (entry == null) continue;
      const cost = JSON.stringify(entry).length + (result[key] ? 1 : key.length + 6);
      if (cost > remaining) continue;
      (result[key] ||= []).unshift(entry);
      remaining -= cost;
    }
  }
  return Object.keys(result).length > 1 ? result : undefined;
}

module.exports = { taskCheckpoint, fitCheckpoint, outcome, decode };
