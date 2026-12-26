(function (root) {
  const isWaitingForAnswer = message => ['等待审批', '等待你的回答'].includes(message.phase);
  const fileActions = new Set(['read', 'search', 'list', 'write', 'edit', 'mkdir', 'delete']);
  // Only known lifecycle statuses replace the heading. Free-form progress
  // can contain output, paths or plugin arguments, and stays out of it.
  const waitLabels = new Map([
    ['正在连接模型服务', '正在连接'],
    ['正在请求推理模型规划', '正在规划'],
    ['正在纠正工具参数', '正在纠正工具参数'],
    ['正在精简较早的工具输出，为后续内容腾出空间', '上下文压缩'],
    ['上下文接近上限，正在请求 AI 压缩', '上下文压缩'],
    ['上下文接近上限，正在精简较早的工具输出', '上下文压缩'],
    ['请求超出模型上下文（413），正在压缩后重试', '上下文压缩'],
  ]);
  const waitingLabel = phase => waitLabels.get(phase);
  const isPendingTool = block => block.kind === 'tool' && block.state === 'running' && !Object.hasOwn(block, 'result');
  function processAction(block) {
    if (block?.kind !== 'tool') return '';
    if (block.name === 'terminal') return 'terminal';
    const { action, output } = block.arguments || {};
    if (block.name === 'artifacts' && output && (action === 'chart' || action === 'report')) return 'write';
    return block.name === 'files' && fileActions.has(action) ? action : '';
  }
  // Convert old transcripts on read. Never rewrite the saved history merely to display it.
  function timeline(message = {}) {
    if (Array.isArray(message.timeline)) return message.timeline;
    const source = message.blocks?.length ? message.blocks : (message.activities || [])
      .filter(item => item.name).map(item => ({ ...item, kind: 'tool', state: item.failed ? 'failed' : 'done' }));
    const rows = [];
    if (message.reasoning && !source.some(item => item.kind === 'reasoning')) {
      rows.push({ kind: 'reasoning', id: 'legacy-thought', text: message.reasoning });
    }
    for (const [index, item] of source.entries()) {
      const id = item.id || `legacy-${index}`;
      if (item.kind === 'tool') {
        if (rows.at(-1)?.kind !== 'batch') rows.push({ kind: 'batch', id: `legacy-batch-${index}`, calls: [] });
        rows.at(-1).calls.push(item.id ? item : { ...item, id });
      } else if (item.kind === 'text') rows.push({ kind: 'prose', id, text: item.text });
      else rows.push(item.id ? item : { ...item, id });
    }
    return rows;
  }
  const records = message => timeline(message).flatMap(item => item.kind === 'batch' ? item.calls : [item]);
  function resolveRequest(message, event) {
    const items = records(message);
    const request = items.find(item => item.kind === 'request' && item.requestId === event.id);
    const tool = items.find(item => item.kind === 'tool' && item.requestId === event.id);
    if (request || tool) {
      if (request ? request.state !== 'running' : tool.approval !== 'pending') return false;
      if (request) Object.assign(request, { state: event.approved ? 'done' : 'canceled', answer: event.text });
      if (tool) Object.assign(tool, { approval: event.approved ? 'approved' : 'denied', answer: event.text });
      if (isWaitingForAnswer(message)) message.phase = event.approved && tool?.state === 'running' ? '正在调用工具' : '工具已返回';
      return true;
    }
    const resolved = items.some(item => item.child && resolveRequest(item.child, event));
    if (resolved && isWaitingForAnswer(message)) message.phase = '工具已返回';
    return resolved;
  }
  function append(message, event) {
    const rows = message.timeline ||= timeline(message);
    const push = item => { item.id ||= `entry-${rows.length}`; rows.push(item); return item; };
    const last = () => rows.at(-1);
    const findTool = id => records(message).findLast(item => item.kind === 'tool' && item.callId === id && !Object.hasOwn(item, 'result'));
    if (event.type === 'token' || event.type === 'reasoning') {
      if (!event.delta) return;
      const kind = event.type === 'token' ? 'prose' : 'reasoning';
      let item = last();
      if (item?.kind !== kind || item.phase) item = push({ kind, text: '' });
      item.text += event.delta; message.phase = kind === 'reasoning' ? '正在思考' : '正在回复';
    } else if (event.type === 'tool_start' || event.type === 'tool_result') {
      if (event.type === 'tool_start' && message.inProgress === false) return;
      let block = event.type === 'tool_result' && event.callId && findTool(event.callId);
      const wasStopped = block && ['canceled', 'failed'].includes(block.state);
      if (!block) {
        let batch = last();
        if (batch?.kind !== 'batch') batch = push({ kind: 'batch', calls: [] });
        block = { id: `${batch.id}-call-${batch.calls.length}`, kind: 'tool', callId: event.callId };
        batch.calls.push(block);
      }
      Object.assign(block, { name: event.name || block.name, arguments: event.arguments || block.arguments, ...(event.type === 'tool_result' ? { result: event.result, failed: event.failed, duration: event.duration, state: event.failed ? 'failed' : 'done' } : { state: 'running' }) });
      if (event.type === 'tool_result' && event.desktopTiming) block.desktopTiming = event.desktopTiming;
      if (event.type === 'tool_result' && block.name === 'terminal' && !event.failed) {
        try { const status = JSON.parse(event.result); if (status?.state === 'running' && status.id) Object.assign(block, { state: wasStopped || message.inProgress === false ? 'canceled' : 'running', commandJobId: status.id }); } catch {}
      }
      if (processAction(block) && !wasStopped && message.inProgress !== false) message.phase = block.state === 'running' ? '正在调用工具' : '工具已返回';
    } else if (event.type === 'command_status') {
      if (!event.status?.id) return;
      const block = records(message).find(item => item.commandJobId === event.status.id);
      if (block?.state === 'running') Object.assign(block, { result: JSON.stringify(event.status), duration: event.status.elapsedMs, failed: ['failed', 'timed_out'].includes(event.status.state), state: ({ running: 'running', complete: 'done', stopped: 'canceled', failed: 'failed', timed_out: 'failed' })[event.status.state] || block.state });
    } else if (event.type === 'file_change') {
      // Approval records may separate the write from its file change notification.
      const call = records(message).findLast(item => item.kind === 'tool' &&
        ['write', 'edit', 'delete'].includes(processAction(item)) &&
        (item.arguments.path || item.arguments.output) === event.path && !item.lines);
      if (call && event.lines) call.lines = event.lines;
    } else if (event.type === 'plan') push({ kind: 'plan', steps: event.steps });
    else if (event.type === 'subagent_retired') push({ kind: 'subagent_retired', agentId: event.agentId });
    else if (event.type === 'subagent_start') push({ kind: 'subagent', agentId: event.agentId, label: event.label, task: event.task, model: event.model, reasoningLevel: event.reasoningLevel, state: 'running', child: { timeline: [] } });
    else if (event.type === 'subagent_event') {
      const child = rows.findLast(item => item.kind === 'subagent' && item.agentId === event.agentId);
      if (child) append(child.child, event.event);
    } else if (event.type === 'subagent_done') {
      const child = rows.findLast(item => item.kind === 'subagent' && item.agentId === event.agentId);
      if (child) { Object.assign(child, { state: event.canceled ? 'canceled' : event.failed ? 'failed' : 'done', result: event.content, duration: event.duration }); finish(child.child, child.state); }
    } else if (event.type === 'question' || event.type === 'approval') {
      const tool = event.type === 'approval' && !event.agentId && records(message).findLast(item => item.name === event.tool && isPendingTool(item));
      if (tool) Object.assign(tool, { requestId: event.id, approval: 'pending' });
      push({ kind: 'request', requestId: event.id, text: event.question || event.tool, requestType: event.type, question: event.question || '', options: Array.isArray(event.options) ? event.options : [], multiple: Boolean(event.multiple), questions: event.questions, choiceRules: event.choiceRules, expiresAt: event.expiresAt, tool: event.tool, arguments: event.arguments, preview: event.preview, assessment: event.assessment, project: event.project, agentId: event.agentId, agentLabel: event.agentLabel, state: 'running' });
      message.phase = event.type === 'question' ? '等待你的回答' : '等待审批';
    } else if (event.type === 'approval_resolved' || event.type === 'request_resolved') append(message, { type: 'request_answer', id: event.id, approved: event.approved, text: event.type === 'approval_resolved' ? '已按当前审批模式允许' : [...(event.selected || []), event.text].filter(Boolean).join('；') || (event.approved ? '已允许' : '已拒绝') });
    else if (event.type === 'request_answer') resolveRequest(message, event);
    else if (event.type === 'response_end') {
      if (last()?.kind === 'prose' && !last().phase) last().phase = event.phase;
    } else if (event.type === 'output_continuation' && !event.discardedCalls) {
      if (last()?.kind === 'prose') delete last().phase;
    } else if ((event.type === 'round' && waitingLabel(message.phase) === '正在规划') || (event.type === 'context_usage' && waitingLabel(message.phase) === '上下文压缩')) message.phase = '正在连接模型服务';
    else if (event.type === 'status' && typeof event.message === 'string' && !event.message.startsWith('正在执行 ')) message.phase = event.message;
  }
  // The final receipt can overtake the last streamed delta. Only complete its
  // own segment. Progress and command records have already been published.
  function reconcileFinal(message) {
    const rows = message.timeline, tail = rows.at(-1), answer = message.finalContent;
    if (!answer) return;
    // A legacy combined receipt must not overwrite the last streamed segment.
    if (tail?.phase === 'final' && tail.text !== answer &&
        rows.filter(row => row.kind === 'prose').map(row => row.text).join('') === answer) return;
    if (tail?.kind === 'prose' && tail.phase !== 'update' &&
        (tail.phase === 'final' || answer.startsWith(tail.text))) {
      tail.text = answer;
      tail.phase = 'final';
    } else if (rows.filter(item => item.kind === 'prose').map(item => item.text).join('') !== answer) {
      rows.push({ id: `entry-${rows.length}`, kind: 'prose', phase: 'final', text: answer });
    }
  }
  function finish(message, state = 'done') {
    for (const item of message.timeline ||= timeline(message)) {
      const items = item.kind === 'batch' ? item.calls : [item];
      for (const block of items) if (block.state === 'running') block.state = state === 'done' ? 'canceled' : state;
      if (item.child) finish(item.child, state);
    }
  }
  // Keep the receipt, the streamed answer and earlier progress separate without
  // rewriting stored turns. Some older receipts include all progress verbatim.
  function presentation(message, rows, busy, agent = null) {
    const last = rows.findLast(row => row.kind === 'prose' && row.text?.trim());
    const receipt = busy ? '' : (agent ? agent.result : message.finalContent);
    const tail = last && last.phase !== 'update' && (last.phase === 'final' || !busy || last === rows.at(-1));
    let answer = tail ? last.text : '';
    if (typeof receipt === 'string' && receipt.trim() && receipt !== answer) {
      const combined = rows.filter(row => row.kind === 'prose').map(row => row.text).join('');
      if (!answer || combined !== receipt) answer = receipt;
    }
    if (!answer && !busy && !agent && !last && typeof message.content === 'string') answer = message.content;
    if (answer === message.status || !answer.trim()) answer = '';
    const promoted = last && answer && (last.text === answer || last.phase === 'final' ||
      (tail && answer.startsWith(last.text))) ? last : null;
    return { answer, promoted };
  }
  const api = { presentation, append, finish, processAction, isPendingTool, waitingLabel, timeline, records, reconcileFinal };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.responseState = api;
})(typeof window === 'undefined' ? globalThis : window);
