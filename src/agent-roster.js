'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.agentRoster = api;
})(globalThis, () => {
  const limit = 8;
  const slots = new WeakMap();
  function slotOf(messages, block) {
    if (slots.has(block)) return slots.get(block);
    const agents = collect(messages);
    return slots.get(block) ?? agents.get(block.agentId)?.slot ?? 0;
  }
  // The transcript is authoritative. Undoing or deleting a turn also removes
  // its assignments, and a reopened session reconstructs the same roster.
  function collect(messages = []) {
    const agents = new Map();
    for (const message of messages) {
      if (message.role !== 'assistant') continue;
      for (const block of message.timeline || message.blocks || []) {
        if (!block?.agentId) continue;
        if (block.kind === 'subagent_retired') agents.delete(block.agentId);
        if (block.kind !== 'subagent') continue;
        const previous = agents.get(block.agentId);
        // Trim during replay so retiring an agent cannot revive an evicted seat.
        agents.delete(block.agentId);
        if (agents.size >= limit) agents.delete(agents.keys().next().value);
        // Replaying assignments in order keeps portraits stable across turns and restarts.
        let slot = previous?.slot;
        if (slot == null) {
          const taken = new Set([...agents.values()].map(agent => agent.slot));
          slot = 0;
          while (taken.has(slot)) slot++;
        }
        slots.set(block, slot);
        agents.set(block.agentId, { block, slot, history: previous?.history || [] });
        if (block.result && block.state === 'done') record(agents.get(block.agentId), block.task, block.result);
      }
    }
    return agents;
  }
  function record(agent, task, result) {
    agent.history.push({ role: 'user', content: String(task).slice(0, 3000) },
      { role: 'assistant', content: String(result).slice(0, 6000) });
    agent.history = agent.history.slice(-6);
  }
  return { collect, record, limit, slotOf };
});
