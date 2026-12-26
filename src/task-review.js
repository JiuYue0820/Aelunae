'use strict';
// Use the same conservative accounting for live model feedback and saved turns.
// Only host results count. Never rely on the assistant's claims or shell output.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.taskReview = factory();
})(globalThis, () => {
  function checkName(command) {
    if (typeof command !== 'string' || /[;&|<>\r\n$`]/.test(command)) return '';
    // Help, discovery and compilation-only invocations can exit zero without
    // exercising the requested checks. Keep command arguments out of receipts.
    const text = command.trim().replace(/[ \t]+/g, ' ');
    if (/(?:^|\s)["']?(?:--(?:help|version|dry-run|collect-?only|list-?tests|listFilesOnly|show-?config|print-config|no-run|trace-config|list)|-h|\/\?)["']?(?=[=\s]|$)/i.test(text) ||
        /\s-V(?:\s|$)/.test(text) || /^go\s+test\b.*\s-(?:c|list|n)(?=\s|=|$)/i.test(text)) return '';
    if (/^(?:(?:npx(?:\.cmd)?|pnpm exec|yarn exec|bunx) )?vitest (?:list|init)\b/i.test(text)) return '';
    const match = text.match(/^(?:(?:npm(?:\.cmd)?|pnpm|yarn|bun) (?:run )?(?:test|check|lint|typecheck|build)(?::[\w.-]+)?|node(?:\.exe)? (?:--test|--check)|(?:python3?|py) -m (?:pytest|unittest)|pytest|cargo (?:test|check|clippy)|go test|dotnet test|(?:(?:npx(?:\.cmd)?|pnpm exec|yarn exec|bunx) )?(?:vitest(?: run)?|jest|eslint|tsc --noEmit|playwright test))(?=\s|$)/i);
    return match?.[0] || '';
  }

  function terminalState(result, failed) {
    if (result?.denied) return 'denied';
    if (result?.state === 'stopped' || result?.canceled) return 'stopped';
    if (failed || result?.error || result?.timedOut || ['failed', 'timed_out'].includes(result?.state)) return 'failed';
    if (result?.state === 'running') return 'running';
    if (!Number.isInteger(result?.exitCode)) return 'unknown';
    return result.exitCode === 0 ? 'passed' : 'failed';
  }

  function create() {
    let plan = [], revision = 0, blocked = false, delegationBlocked = false, reviewed = false, redirected = false;
    const jobs = new Map(), checks = new Map(), diagnostics = new Map();
    const interrupted = result => result?.denied || result?.canceled || result?.repeatedFailure ||
      result?.timedOut || ['stopped', 'timed_out'].includes(result?.state);
    function report(result) {
      if (interrupted(result)) blocked = true;
      const job = jobs.get(result?.id);
      if (!job) return;
      job.state = terminalState(result);
      if (job.state !== 'running') jobs.delete(result.id);
    }
    // Only host receipts count. Child prose can contain guesses about tests.
    // Labels omit command arguments, so distinct child suites must stay separate.
    function observeBatch(evidence) {
      if (evidence.changed > 0) revision++;
      if (evidence.denied || evidence.conflicts) blocked = delegationBlocked = true;
      const rows = Array.isArray(evidence.checks) ? evidence.checks : [];
      for (const row of rows) {
        if (!row || !row.label || checkName(row.label) !== row.label) continue;
        const state = ['passed', 'failed', 'stale', 'denied', 'stopped'].includes(row.state) ? row.state : 'unknown';
        if (['denied', 'stopped'].includes(state) || row.state === 'running') blocked = true;
        checks.set(Symbol(), { label: row.label, state, revision });
      }
      // A truncated list must not turn a partial set of passes into a clean run.
      if (evidence.checkCount > rows.length && evidence.passed < evidence.checkCount) {
        checks.set(Symbol(), { label: 'delegate', state: 'unknown', revision });
      }
    }
    function observe(name, args, result, failed) {
      if (name === 'delegate' && result?.evidence) observeBatch(result.evidence);
      if (interrupted(result)) blocked = true;
      if (interrupted(result) || result?.skipped || result?.error || result?.isError) failed = true;
      if (name === 'plan' && !failed && Array.isArray(args?.steps)) { plan = args.steps; redirected = false; }
      if (!failed && ((name === 'files' && ['write', 'edit', 'delete'].includes(args?.action)) ||
          (name === 'artifacts' && args?.output && ['chart', 'report'].includes(args.action)))) revision++;
      if (name === 'files' && !failed && ['write', 'edit', 'delete'].includes(args?.action)) {
        const validation = result?.validation;
        diagnostics.delete(args.path);
        if (validation?.status === 'checked' && validation.complete !== false && Array.isArray(validation.diagnostics)) {
          diagnostics.set(args.path, {
            count: validation.diagnostics.length,
            errors: validation.diagnostics.filter(item => item?.severity === 'error' || item?.severity === 1).length,
          });
        }
      }
      if (name === 'terminal_status' || name === 'terminal_stop') {
        // Status returns a list even when the caller asks for just one job.
        for (const status of Array.isArray(result) ? result : [result]) report(status);
        return;
      }
      if (name !== 'terminal') return;
      const label = checkName(args?.command);
      if (!label) return;
      const check = { label, revision, state: terminalState(result, failed) };
      // A different suite cannot clear another suite's failure.
      checks.set(args.command.trim(), check);
      if (check.state === 'running' && result?.id) jobs.set(result.id, check);
    }
    function snapshot() {
      const results = [...checks.values()].map(check => ({
        label: check.label, state: check.state === 'passed' && check.revision < revision ? 'stale' : check.state,
      }));
      const open = plan.filter(step => step?.status !== 'completed').length;
      const issues = [...diagnostics.values()].reduce((sum, entry) => sum + entry.count, 0);
      return { open, changed: revision > 0, checks: results, reviewed, inspected: diagnostics.size, issues,
        ...(delegationBlocked ? { delegationBlocked: true } : {}) };
    }
    function outstanding(checks) {
      const states = ['failed', 'stale', 'unknown'];
      return states.map(state => {
        const count = checks.filter(check => check.state === state).length;
        return count ? count + ' ' + state : '';
      }).filter(Boolean).join(', ');
    }
    function guidance() {
      const { open, changed, checks, issues } = snapshot();
      if (!open && !changed && !checks.length && !delegationBlocked) return '';
      const passed = checks.filter(item => item.state === 'passed').length;
      const unresolved = outstanding(checks);
      return '\nExecution review (host counts): ' + open + ' plan steps remain open. ' +
        passed + ' recognized checks exited zero since the last tracked write, ' + (unresolved || '0 failed') + '. ' +
        (checks.some(item => item.state === 'stale') ? 'A later edit invalidated earlier passes. Recheck affected work where permitted. ' : '') +
        (changed && !checks.length ? 'No recognized command check. Use appropriate evidence for this task; file diagnostics alone do not establish that tests passed. ' : '') +
        (issues ? issues + ' edited-file diagnostics remain. Review their severity. ' : '') +
        (delegationBlocked ? 'Delegated work encountered a conflict or refusal. Report the limitation and do not bypass it. ' : '') +
        (redirected ? 'Update the plan for the latest user correction. Do not pursue superseded steps. ' : '') +
        'Before finishing, reconcile the plan with actual outcomes. Verify relevant changes where permitted. ' +
        'Respect the user’s limits and refusals. Do not retry denied actions or mark blocked steps complete. Report outstanding work and missing evidence honestly.';
    }
    function reviewOnce(remaining) {
      // Leave room for a tool response and a final answer. Never chase a plan
      // for advice-only turns, cancellations, or a refused operation.
      if (reviewed || redirected || blocked || !revision || remaining < 3 || jobs.size) return false;
      const summary = snapshot();
      const errors = [...diagnostics.values()].some(entry => entry.errors);
      if (!summary.open && !errors && !summary.checks.some(item => ['failed', 'stale', 'unknown'].includes(item.state))) return false;
      reviewed = true;
      return true;
    }
    function reviewPrompt() {
      const reason = plan.some(step => step?.status !== 'completed') ? 'The draft answer left plan steps open after changes.'
        : 'Changes have unresolved verification evidence. Inspect failed, stale or inconclusive checks and edited-file errors. Recheck affected work only where permitted. Do not claim a pass from an earlier revision, weaken tests, or repeat a failing command without addressing its cause.';
      return reason + ' Check the latest request against the actual results once. Finish only outstanding authorized work, or give the final answer with concrete blockers. Do not replay completed operations.';
    }
    // Prior plan steps cannot override a later change of scope. Keep evidence.
    function redirect() { redirected = true; }
    return { observe, report, snapshot, guidance, reviewOnce, reviewPrompt, redirect };
  }

  function summarize(message, records) {
    const plan = message.plan || records.findLast(row => row.kind === 'plan')?.steps || [];
    const tools = records.filter(row => row.kind === 'tool');
    const review = create();
    for (const tool of tools) {
      if (!['files', 'artifacts', 'terminal', 'terminal_status', 'terminal_stop', 'delegate'].includes(tool.name)) continue;
      let output;
      if (tool.name === 'delegate' || tool.name.startsWith('terminal') || (tool.name === 'files' && ['write', 'edit'].includes(tool.arguments?.action))) {
        try { output = JSON.parse(tool.result); } catch { /* A partial log proves no exit code. */ }
      }
      const pending = tool.state === 'running';
      if (pending && tool.name === 'terminal') output = { state: 'running' };
      else if (pending) continue;
      review.observe(tool.name, tool.arguments, output, tool.failed || ['failed', 'canceled'].includes(tool.state));
    }
    const evidence = message.executionReview || review.snapshot();
    const files = [...new Set((message.changes || []).map(change => change?.path).filter(Boolean))];
    const failures = tools.filter(row => row.failed || row.state === 'failed');
    const failed = failures.length;
    const open = plan.filter(step => step.status !== 'completed').length;
    const pending = records.find(row => row.kind === 'request' && row.state === 'running');
    const checks = evidence.checks.map(item => !message.inProgress && item.state === 'running' ? { ...item, state: 'unknown' } : item);
    const unresolved = evidence.delegationBlocked || evidence.issues > 0 || checks.some(item => item.state !== 'passed') || ((files.length || evidence.changed) && !checks.length);
    const otherFailures = failures.some(row => row.name !== 'terminal' || !checkName(row.arguments?.command));
    const state = message.inProgress ? pending ? 'waiting' : 'running'
      : message.error ? 'failed' : message.status ? 'stopped'
      : open || unresolved || otherFailures ? 'review' : 'ended';
    return { state, tools: tools.length, failed, files, plan, open, checks, reviewed: evidence.reviewed,
      inspected: evidence.inspected || 0, issues: evidence.issues || 0, pending: pending?.requestType };
  }
  return { create, summarize, checkName, terminalState };
});
