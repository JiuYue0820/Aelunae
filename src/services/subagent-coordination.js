'use strict';
const path = require('node:path');
const fs = require('node:fs/promises');
const { projectPath } = require('./project-path');
const { checkName, terminalState } = require('../task-review');

// Resolve the existing ancestor too, so a workspace link cannot give the same
// output two owners even when the file itself has not been created yet.
async function outputKey(project, relative) {
  const target = await projectPath(project, relative);
  let ancestor = target;
  for (;;) {
    try {
      const resolved = path.resolve(await fs.realpath(ancestor), path.relative(ancestor, target));
      return process.platform === 'linux' ? resolved : resolved.toLowerCase();
    } catch (error) {
      if (error.code !== 'ENOENT' || ancestor === path.dirname(ancestor)) throw error;
      ancestor = path.dirname(ancestor);
    }
  }
}

function destination(name, input) {
  if (name === 'files' && ['write', 'edit', 'delete', 'mkdir'].includes(input?.action)) return input.path;
  if (name === 'artifacts' && input?.action !== 'capabilities') return input?.output;
}

// A claim lasts through the whole batch, including worker changes when a
// concurrency limit queues a task. Approvals and revision checks stay in base.
async function coordinate(tasks, project, signal) {
  const claims = new Map(), changes = new Map(), checks = new Map();
  let denied = 0, conflicts = 0, revision = 0, failures = 0;
  function reserve(key, owner) {
    for (const [other, agent] of claims) {
      if (owner !== agent && (key === other || key.startsWith(other + path.sep) || other.startsWith(key + path.sep))) {
        conflicts++;
        throw new Error('子代理写入冲突：目标与同批其他任务重叠。请由主代理核对并重新分工，不要换工具绕过。');
      }
    }
    claims.set(key, owner);
  }
  for (const task of tasks) {
    if (task.phase === 'verify' && task.writePaths?.length) throw new Error('验收任务不能分配写入路径');
    for (const relative of task.writePaths || []) {
      signal.throwIfAborted();
      if (!relative.trim() || path.isAbsolute(relative) || /[\0*?]/.test(relative)) throw new Error('请指定项目内的准确相对文件路径');
      reserve(await outputKey(project, relative), task.id);
    }
  }
  async function execute(task, base, name, input) {
    const output = destination(name, input);
    const key = output && await outputKey(project, output);
    if (key) {
      if (task.writePaths && claims.get(key) !== task.id) {
        conflicts++;
        throw new Error('目标超出子代理获分配的写入路径，请交由主代理处理。');
      }
      reserve(key, task.id);
    }
    signal.throwIfAborted();
    const label = name === 'terminal' && checkName(input?.command);
    const check = label && { label, state: 'running', revision };
    if (check) checks.set(JSON.stringify([input.shell, input.command.trim()]), check);
    try {
      const result = await base.execute(name, input);
      if (check) check.state = terminalState(result, result?.isError);
      if (result?.denied) denied++;
      else if (result?.error || result?.isError || result?.timedOut || result?.canceled || result?.state === 'failed' ||
          (result?.exitCode != null && result.exitCode !== 0)) failures++;
      else if (key && (result?.written || result?.recycled || result?.created)) {
        changes.set(key, output);
        revision++;
      }
      return result;
    } catch (error) {
      failures++;
      if (check) check.state = 'failed';
      throw error;
    }
  }
  function summary() {
    const states = [...checks.values()].map(item => ({
      label: item.label.slice(0, 80),
      state: item.state === 'passed' && item.revision !== revision ? 'stale' : item.state,
    }));
    return {
      changed: changes.size, files: [...changes.values()].slice(0, 16).map(file => file.slice(0, 160)),
      checks: states.slice(-12),
      checkCount: states.length, passed: states.filter(item => item.state === 'passed').length,
      conflicts, denied, failedCalls: failures,
    };
  }
  return { execute, summary };
}

module.exports = { coordinate };
