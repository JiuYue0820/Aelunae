(() => {
  const startupTimeout = 60_000;
  const api = window.aelunae;
  const shell = document.getElementById('bootSkeleton');
  const status = document.getElementById('bootStatus');
  const errorMessage = document.getElementById('bootError');
  window.aelunaeAppearance?.apply(document, api?.bootAppearance);
  const setMaximized = state => document.documentElement.dataset.windowMaximized = String(state?.maximized === true);
  api?.onWindowState?.(setMaximized);
  api?.getWindowState?.().then(setMaximized).catch(() => {});
  const t = (source, ...args) => window.aelunaeBootLocale?.(document.documentElement.lang, source, ...args)
    ?? source.replace(/\{(\d+)\}/g, (_, index) => args[index]);
  const buttons = [...shell.querySelectorAll('[data-boot-action][aria-label]')].map(button => [button, button.getAttribute('aria-label')]);
  function localizeShell() {
    shell.setAttribute('aria-label', t('Aelunae 启动界面'));
    for (const [button, source] of buttons) button.setAttribute('aria-label', t(source));
  }
  localizeShell();
  status.textContent = t('正在启动 Aelunae…');
  shell.addEventListener('click', event => {
    const action = event.target.closest('[data-boot-action]')?.dataset.bootAction;
    if (action) api?.windowAction(action);
  });

  function loadResources() {
    const template = document.getElementById('appResources');
    const fragment = document.createDocumentFragment();
    const resources = [...template.content.children].map(source => {
      // Fresh elements load when attached. Ordered classic scripts can fetch in
      // parallel, then run in the same order as the original page.
      const element = document.createElement(source.localName);
      for (const { name, value } of source.attributes) element.setAttribute(name, value);
      if (element.localName === 'script') element.async = false;
      const ready = new Promise((resolve, reject) => {
        element.addEventListener('load', resolve, { once: true });
        element.addEventListener('error', () => reject(new Error(t('无法加载 {0}', element.getAttribute('src') || element.getAttribute('href')))), { once: true });
      });
      fragment.append(element);
      return ready;
    });
    document.head.append(fragment);
    template.remove();
    return Promise.all(resources);
  }

  async function boot() {
    let onScriptError, timeout, failed = false;
    try {
      if (!api) throw new Error(t('请通过 Aelunae 桌面程序启动'));
      const failure = new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error(t('启动超时，请关闭 Aelunae 后重试。'))), startupTimeout);
        onScriptError = event => { if (event instanceof ErrorEvent) reject(event.error || new Error(event.message)); };
        window.addEventListener('error', onScriptError);
      });
      // Race each stage so a late completion cannot advance a failed boot.
      const duringStartup = work => Promise.race([failure, work]);
      // Electron paints this frame even on a silent login.
      const material = await duringStartup(api.waitForBootFrame());
      if (material === 'acrylic') document.documentElement.dataset.windowMaterial = material;
      status.textContent = t('正在读取会话并准备界面…');
      const resources = loadResources();
      const stateReady = (async () => {
        await duringStartup(api.startBoot());
        if (!failed) return api.loadState();
      })();
      const [state] = await duringStartup(Promise.all([stateReady, resources]));
      if (state?.settings) window.aelunaeAppearance?.apply(document, state.settings);
      localizeShell();
      status.textContent = t('正在恢复当前会话…');
      await duringStartup(window.initialize(state));
      await duringStartup(api.finishBoot(true));
      document.documentElement.classList.remove('booting');
      const app = document.getElementById('app');
      app.inert = false;
      const greetingName = document.getElementById('homeName');
      if (greetingName?.getClientRects().length && matchMedia('(prefers-reduced-motion: no-preference)').matches && !matchMedia('(forced-colors: active)').matches && document.documentElement.dataset.motion !== 'lite') {
        app.classList.add('boot-entering');
        const finishIntro = event => {
          if (event.animationName !== 'home-name-clarify') return;
          app.classList.remove('boot-entering');
          greetingName.removeEventListener('animationend', finishIntro);
        };
        greetingName.addEventListener('animationend', finishIntro);
      }
      shell.remove();
    } catch (error) {
      failed = true;
      console.error('Aelunae startup failed:', error);
      shell.classList.add('boot-failed');
      status.textContent = t('Aelunae 启动失败');
      errorMessage.textContent = t(String(error?.message || error).replace(/^Error invoking remote method '[^']+': Error: /, ''));
      errorMessage.hidden = false;
      api?.finishBoot(false).catch(() => {});
    } finally {
      clearTimeout(timeout);
      if (onScriptError) window.removeEventListener('error', onScriptError);
    }
  }
  void boot();
})();
