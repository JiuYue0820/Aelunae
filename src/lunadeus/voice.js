'use strict';
function wave(pcm, rate) {
  const data = new ArrayBuffer(44 + pcm.length * 2),
    v = new DataView(data);
  function tag(i, s) {
    for (const c of s) v.setUint8(i++, c.charCodeAt(0));
  }
  const word = (i, n) => v.setUint16(i, n, true),
    dword = (i, n) => v.setUint32(i, n, true);
  tag(0, 'RIFF');
  dword(4, data.byteLength - 8);
  tag(8, 'WAVEfmt ');
  dword(16, 16);
  word(20, 1);
  word(22, 1);
  dword(24, rate);
  dword(28, rate * 2);
  word(32, 2);
  word(34, 16);
  tag(36, 'data');
  dword(40, pcm.length * 2);
  pcm.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
  return data;
}
function duplex(api, report) {
  let stream,
    ctx,
    node,
    audio,
    spoken = '',
    lastEnd = null,
    epoch = 0,
    playId = 0,
    speaking = false,
    seq = 0,
    accepted = 0,
    timer;
  function cut() {
    playId++;
    if (audio) {
      audio.pause();
      URL.revokeObjectURL(audio.src);
      audio = null;
    }
    if (speaking) lastEnd = performance.now();
    speaking = false;
  }
  async function play(text, buffer) {
    cut();
    spoken = text;
    const id = playId;
    speaking = true;
    try {
      const data = buffer || (await api.speak(text));
      if (id !== playId) return false;
      const url = URL.createObjectURL(new Blob([data], { type: 'audio/mpeg' }));
      audio = new Audio(url);
      audio.onended = () => {
        if (id === playId) cut();
      };
      await audio.play();
    } catch (e) {
      if (id === playId) {
        cut();
        if (buffer) throw e;
        report(e);
      }
      return false;
    }
    return id === playId;
  }
  function close() {
    epoch++;
    clearTimeout(timer);
    node?.port.close();
    node?.disconnect();
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close();
    stream = ctx = node = null;
  }
  async function start(probe, onStop, deviceId = '') {
    close();
    const token = epoch;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Error('当前环境无法使用麦克风');
      const mic = await navigator.mediaDevices.getUserMedia({
        audio: {
          ...(deviceId && { deviceId: { exact: deviceId } }),
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });
      if (token !== epoch) {
        mic.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = mic;
      const track = mic.getAudioTracks()[0];
      if (!track || track.readyState === 'ended') throw Error('麦克风已断开，请重新选择');
      track.addEventListener('ended', () => {
        if (token !== epoch) return;
        close();
        onStop(false, 'disconnected');
      });
      ctx = new AudioContext({ sampleRate: 16000 });
      await ctx.audioWorklet.addModule('capture.js');
      if (token !== epoch) return;
      node = new AudioWorkletNode(ctx, 'luna-capture');
      ctx.createMediaStreamSource(mic).connect(node).connect(ctx.destination);
      let timing;
      if (probe)
        timer = setTimeout(() => {
          close();
          onStop(false);
          report(Error('没有听到测试语音'));
        }, 12000);
      node.port.onmessage = async ({ data }) => {
        if (token !== epoch) return;
        if (data.start) {
          timing = {
            speaking,
            context: spoken.slice(-360),
            gapMs: speaking || lastEnd === null ? -1 : Math.floor(performance.now() - lastEnd),
          };
          return;
        }
        const id = ++seq,
          meta = { ...timing, duration: data.duration },
          wav = wave(data.pcm, ctx.sampleRate);
        let check = token;
        try {
          if (probe) {
            close();
            check = epoch;
            const { audio, id: probeId, text } = await api.probe(wav);
            if (check !== epoch) return;
            if (!(await play(text, audio))) throw Error('请重新测试');
            if (check !== epoch) return;
            await api.tested(probeId);
            if (check === epoch) onStop(true);
            return;
          }
          const result = await api.listen(wav, meta);
          if (token !== epoch || result.action === 'ignore' || id < accepted) return;
          accepted = id;
          await api.run(result.text, false, { ...meta, language: result.language, review: !!result.review });
        } catch (e) {
          if (check !== epoch) return;
          if (probe) onStop(false);
          report(e);
        }
      };
      await ctx.resume();
      return token === epoch;
    } catch (e) {
      if (token !== epoch) return;
      close();
      onStop(false);
      if (e.name === 'NotAllowedError') throw Error('无法访问麦克风，请在系统设置中允许麦克风访问');
      if (e.name === 'NotFoundError' || e.name === 'OverconstrainedError')
        throw Error(deviceId ? '所选麦克风不可用，请重新选择' : '未找到麦克风，请连接设备后重试');
      if (e.name === 'NotReadableError') throw Error('无法打开麦克风，请检查设备是否被占用');
      throw e;
    }
  }
  return {
    start,
    close,
    cut,
    play,
    active: () => !!stream,
    note(text) {
      spoken = text;
      lastEnd = performance.now();
    },
  };
}
if (typeof module === 'object') module.exports = { wave };
