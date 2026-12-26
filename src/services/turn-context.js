'use strict';

function captureTurnMessages(messages, userMessageId) {
  const history = Array.isArray(messages) ? messages : [];
  const matches = typeof userMessageId === 'string' && userMessageId
    ? history.flatMap((message, index) => message?.id === userMessageId && message.role === 'user' ? [index] : [])
    : [];
  if (!matches.length) throw new Error('本轮用户消息已不存在，请重新发送');
  if (matches.length !== 1) throw new Error('本轮用户消息标识重复，无法安全选择上下文');
  const [index] = matches;
  const snapshot = structuredClone(history.slice(0, index + 1));
  return { messages: snapshot, userMessage: snapshot.at(-1) };
}

// Only the current user's own text can choose a browser. Attachment contents,
// earlier screens and tool observations have no say in the choice.
function requestsExistingBrowser(text) {
  if (typeof text !== 'string') return false;
  const browser = '(?:浏览器|browser|chrome|edge|firefox|safari)';
  const existing = '(?:已经?打开|正(?:在)?用|当前打开|already[ -]open|currently[ -]open|existing|open on my desktop)';
  return new RegExp(`${existing}[^。！？.!?\\n]{0,30}${browser}|${browser}[^。！？.!?\\n]{0,36}${existing}`, 'i').test(text) ||
    /(?:不要|别)(?:自己|自行|另外|重新|另行|新)?(?:开|启动)(?:新|另一个|其他|的)?浏览器/i.test(text);
}

module.exports = { captureTurnMessages, requestsExistingBrowser };
