'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { launchQuickAsk, quickAskContext, primaryProvider, popupBounds, requestQuickAnswer } = require('../src/services/quick-ask');

const primary = { id: 'main', modelId: 'configured-main', vision: true };
const other = { id: 'other', modelId: 'not-the-main-model', vision: true };

test('Shell invocations open only quick ask and keep only the file or folder name', () => {
  assert.deepEqual(launchQuickAsk(['Aelunae.exe', '--aelunae-ask']), {});
  assert.deepEqual(launchQuickAsk(['Aelunae.exe', '--aelunae-ask-file', 'D:\\Personal Folder\\说明 & 计划.txt']), { kind: 'file', text: '说明 & 计划.txt' });
  assert.deepEqual(launchQuickAsk(['electron.exe', '.', '--aelunae-ask-folder', '\\\\office\\projects\\草稿']), { kind: 'folder', text: '草稿' });
  assert.deepEqual(launchQuickAsk(['Aelunae.exe', '--aelunae-ask-folder', 'D:\\"']), { kind: 'folder', text: 'D:' });
  assert.deepEqual(launchQuickAsk(['Aelunae.exe', '--aelunae-ask-file', 'ignored.txt']), {});
  assert.equal(launchQuickAsk(['Aelunae.exe', '--aelunae-startup']), null);
  assert.equal(launchQuickAsk(['--aelunae-ask']), null, 'argv[0] is the executable, not an argument');
});

test('Shell image launch remembers only a safe local raster path', () => {
  const target = 'D:\\Personal Folder\\示例 & 截图.png';
  assert.deepEqual(launchQuickAsk(['Aelunae.exe', '--aelunae-ask-file', target]), { kind: 'image', text: '示例 & 截图.png', path: target });
  for (const target of ['\\\\host\\share\\a.png', '\\\\?\\D:\\a.png', 'D:\\one\\..\\a.png', 'D:\\a.txt:photo.png']) {
    assert.notEqual(launchQuickAsk(['Aelunae.exe', '--aelunae-ask-file', target]).kind, 'image');
  }
});

test('a submitted image includes only the selected image and its available path', async () => {
  const context = { kind: 'image', text: 'photo.png', path: 'D:\\Pics\\photo.png' };
  const image = 'data:image/png;base64,YQ==';
  await requestQuickAnswer({ provider: primary, prompt: 'read this image', context, image, chat: async (_provider, messages) => {
    assert.deepEqual(JSON.parse(messages[1].content[0].text), { question: 'read this image', reference: context });
    assert.equal(messages[1].content[1].image_url.url, image);
    return { content: 'done' };
  } });
});

test('context and main-model assignment are explicit and bounded', () => {
  assert.deepEqual(quickAskContext({ kind: 'selection', text: '  你好\nWindows ' }), { kind: 'selection', text: '你好\nWindows', truncated: false });
  const large = quickAskContext({ kind: 'selection', text: '字'.repeat(5000) });
  assert.equal(large.text.length, 4000);
  assert.equal(large.truncated, true);
  assert.equal(quickAskContext({ kind: 'selection', text: '  ' }), null);
  assert.equal(quickAskContext({ kind: 'unknown', text: 'not supported' }), null);
  assert.equal(primaryProvider({ defaultProviderId: 'main', providers: [other, primary] }), primary);
  assert.equal(primaryProvider({ defaultProviderId: 'main', providers: [other, primary], hiddenModelIds: ['main'] }), undefined);
  assert.equal(primaryProvider({ providers: [other, primary] }), undefined);
  assert.equal(primaryProvider({ defaultProviderId: 'main', providers: [{ ...primary, kind: 'demo' }] }), undefined);
});

test('quick ask is a one-shot provider stream without tools, memory or follow-up history', async () => {
  const inputs = [], chunks = [];
  const chat = async (provider, messages, options) => {
    inputs.push({ provider, messages, options });
    options.onToken('一'); options.onToken('次');
    return { content: '一次', finishReason: 'stop' };
  };
  const signal = new AbortController().signal;
  assert.deepEqual(await requestQuickAnswer({
    provider: primary, prompt: '解释这个', context: { kind: 'selection', text: '<b>引文</b>' }, chat, signal, onToken: chunk => chunks.push(chunk),
  }), { content: '一次', limited: false });
  const [{ provider, messages, options }] = inputs;
  assert.equal(provider, primary);
  assert.deepEqual(messages.map(message => message.role), ['system', 'user']);
  assert.deepEqual(JSON.parse(messages[1].content), { question: '解释这个', reference: { kind: 'selection', text: '<b>引文</b>' } });
  assert.equal(options.signal, signal);
  assert.equal(options.tools, undefined);
  assert.deepEqual(chunks, ['一', '次']);
  await requestQuickAnswer({ provider: primary, prompt: '新问题', chat, signal });
  assert.equal(inputs[1].messages[1].content, '新问题');
});

test('screen analysis uses the specified visual main model, attaches only the provided snapshot and allows a default question', async () => {
  const image = 'data:image/png;base64,YQ==';
  const chat = async (provider, messages, options) => {
    assert.equal(provider.id, 'main');
    assert.deepEqual(messages[1].content[1], { type: 'image_url', image_url: { url: image } });
    assert.ok(messages[1].content[0].text.length);
    assert.equal(options.tools, undefined);
    return { content: '分析结果', finishReason: 'length' };
  };
  assert.deepEqual(await requestQuickAnswer({ provider: primary, prompt: '', image, chat }), { content: '分析结果', limited: true });
  const noChat = () => assert.fail('a rejected prompt must not contact any model');
  await assert.rejects(requestQuickAnswer({ provider: { ...primary, vision: false }, prompt: '', image, chat: noChat }), { code: 'vision-required' });
  await assert.rejects(requestQuickAnswer({ provider: primary, prompt: '  ', chat: noChat }), { code: 'invalid-prompt' });
  await assert.rejects(requestQuickAnswer({ provider: primary, prompt: '字'.repeat(4001), chat: noChat }), { code: 'invalid-prompt' });
  await assert.rejects(requestQuickAnswer({ provider: undefined, prompt: 'test', chat: noChat }), { code: 'model-required' });
  await assert.rejects(requestQuickAnswer({ provider: primary, prompt: 'test', chat: async () => ({ content: '', toolCalls: [{ function: { name: 'ignored' } }] }) }), { code: 'empty-response' });
});

test('aborted replies cannot emit late tokens or results', async () => {
  const controller = new AbortController();
  await assert.rejects(requestQuickAnswer({ provider: primary, prompt: 'a', signal: controller.signal,
    chat: async (_provider, _messages, options) => { controller.abort(); options.onToken('late'); return { content: 'late' }; },
    onToken: () => assert.fail('late token'),
  }), { name: 'AbortError' });
});

test('a dragged Quick Ask grows upwards on its new display and returns to the same anchor', () => {
  const area = { x: -1280, y: 0, width: 1280, height: 800 };
  const cursor = { x: 300, y: 400 };
  const anchor = { x: -860, bottom: 510 };
  for (const height of [60, 240, 394, 60]) {
    const bounds = popupBounds(area, cursor, { height, anchor });
    assert.equal(bounds.x, anchor.x);
    assert.equal(bounds.y + height, anchor.bottom);
  }
  assert.equal(popupBounds(area, cursor, { height: 394, anchor: { x: -860, bottom: 80 } }).y, 8);
});

test('small and expanded popups stay inside the target display at every edge', () => {
  for (const workArea of [{ x: 0, y: 0, width: 1920, height: 1040 }, { x: -360, y: 70, width: 360, height: 440 }]) {
    for (const x of [workArea.x, workArea.x + workArea.width - 1]) {
      for (const y of [workArea.y, workArea.y + workArea.height - 1]) {
        const compact = popupBounds(workArea, { x, y }, { context: true });
        const expanded = popupBounds(workArea, { x, y }, { expanded: true });
        for (const bounds of [compact, expanded]) {
          assert.ok(bounds.width > 0 && bounds.height > 0);
          assert.ok(bounds.x >= workArea.x && bounds.x + bounds.width <= workArea.x + workArea.width);
          assert.ok(bounds.y >= workArea.y && bounds.y + bounds.height <= workArea.y + workArea.height);
        }
        assert.equal(compact.x, expanded.x);
        assert.ok(expanded.height >= compact.height);
      }
    }
  }
});
