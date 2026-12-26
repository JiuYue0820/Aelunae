(() => {
  const node = (tag, text, className) => { const el = document.createElement(tag); if (text) el.textContent = text; if (className) el.className = className; return el; };
  const button = (text, iconName, action) => { const b = node('button', '', 'command'); b.type = 'button'; b.innerHTML = `<i data-lucide="${iconName}"></i>`; b.append(document.createTextNode(text)); b.onclick = async () => { b.disabled = true; try { await action(); } catch (error) { notice(error.message, true); } finally { b.disabled = false; } }; return b; };
  function dialog(title) {
    const previous = document.querySelector('#agentHub'); previous?.close(); previous?.remove(); const d = node('dialog', '', 'agent-hub'); d.id = 'agentHub';
    const header = node('header'), heading = node('h2', title), close = button('', 'x', () => d.close());
    heading.id = 'agentHubTitle'; d.setAttribute('aria-labelledby', heading.id); close.classList.add('hub-close'); close.setAttribute('aria-label', '关闭'); close.title = '关闭';
    header.append(heading, close); d.append(header); document.querySelector('#app').append(d); d.showModal(); return d;
  }
  function cliHub() {
    const d = dialog('Aelunae Code');
    // Prose is translatable; commands stay verbatim inside <pre> (the i18n
    // walker skips pre/code by design).
    d.append(node('p', '独立的编程 CLI。与桌面端共用执行核心，在终端里读取项目、修改代码、运行验证并恢复会话。', 'subtle'));
    d.append(node('p', '解压后需要 Node.js 20+', 'subtle'));
    d.append(node('pre', 'npm install\nnpm link'));
    d.append(node('p', '在项目目录的 CMD / PowerShell 中直接输入：', 'subtle'));
    d.append(node('pre', 'aelunae'));
    d.append(node('p', '指定项目与协作目录：', 'subtle'));
    d.append(node('pre', 'aelunae -C <project-path> --add-dir <extra-dir>'));
    d.append(node('p', '交互命令：/cd <路径> · /add-dir <路径> · /dirs', 'subtle'));
    d.append(node('p', '关闭启动动画：', 'subtle'));
    d.append(node('pre', 'aelunae --no-animation'));
    d.append(node('pre', 'aelunae config set --model <model-id> --base-url <endpoint>\naelunae doctor\naelunae run "Fix the failing tests in this project"\naelunae review\naelunae resume <session-id>'));
    d.append(node('p', '通过 AELUNAE_API_KEY 或提供商标准环境变量配置密钥。四种接口格式沿用主页；CLI 默认逐项审批，--plan 为只读，--approval auto 允许命令执行。CLI 会话与桌面会话分别保存。', 'subtle'));
    const status = node('p', '', 'subtle'); d.append(button('下载 CLI 安装包', 'download', async () => { const result = await api.downloadCli(); if (result) status.textContent = '已保存到 ' + result.path; }), status); lucide.createIcons();
  }
  async function action(id, argument) {
    if (id === 'appointment') return window.appointmentUI.command(argument);
    if (id === 'new') document.querySelector('#newSession').click();
    if (id === 'models') showSettings(4);
    if (id === 'skills') await showSettings(SKILLS_SETTINGS_PAGE);
    if (id === 'stop') { if (runs.has(state.activeSessionId)) await stopActiveResponse(); else notice('没有正在执行的会话'); }
    if (id === 'memory') await showSettings(MONTH_SHARE_PAGE);
    if (id === 'help') notice('/plan、/review 为只读；/test 运行检查；/skill/名称 指定 Skill。↑↓ 选择，Enter/Tab 插入，Esc 关闭。');
  }
  window.mainSlash = createSlashMenu({ input: document.querySelector('#prompt'), anchor: document.querySelector('.composer'), load: () => api.listExtensions(), action, isAvailable: entry => entry.id === 'appointment' ? Boolean(loaded && window.appointmentUI.isAvailable()) : entry.id !== 'memory' || api.platform === 'win32', error: message => notice(message, true) });
  const mount = () => { const nav = document.querySelector('#sidebarMoreMenu'); if (!nav || nav.querySelector('#sidebarCli')) return false; for (const [id, label, symbol, handler] of [['sidebarCli', '编程 CLI', 'terminal-square', cliHub]]) { const b = button(label, symbol, handler); b.id = id; b.className = 'sidebar-more-item'; b.setAttribute('role', 'menuitem'); b.title = label; nav.insertBefore(b, nav.querySelector('#sidebarArchives')); } lucide.createIcons(); return true; };
  if (!mount()) { const observer = new MutationObserver(() => { if (mount()) observer.disconnect(); }); observer.observe(document.querySelector('#drawer'), { childList: true, subtree: true }); }
})();
