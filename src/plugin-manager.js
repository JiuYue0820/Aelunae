'use strict';
(() => {
  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  function render(root, { key, profile, item, draft, reload, showDetail }) {
    const api = window.aelunae;
    const body = node('section', 'pm-body');
    const side = node('aside', 'pm-side');
    const status = node('p', 'pm-status');
    status.setAttribute('role', 'status');
    const session = active();
    const owner = session?.id;
    const report = error => {
      if (!root.isConnected) return;
      if (!status.isConnected) body.append(status);
      status.textContent = error.message || String(error);
    };
    const title = profile?.desk || (item.kind === 'plugins' ? '插件文档' : '本地插件');
    body.append(node('h2', '', title));
    root.append(body, side);
    if (profile) {
      const [mist, , deep] = profile.palette;
      root.style.setProperty('--pm-accent', 'light-dark(' + deep + ',' + mist + ')');
    }

    function button(parent, label, run, glyph, primary = false) {
      const control = node('button', 'pm-action' + (primary ? ' pm-main' : ''));
      control.type = 'button';
      if (glyph) control.innerHTML = icon(glyph);
      control.append(node('span', '', label));
      control.onclick = async () => {
        status.textContent = '';
        if (parent.classList.contains('pm-actions')) parent.after(status);
        else if (parent.classList.contains('pm-connection')) parent.append(status);
        else body.append(status);
        control.disabled = true;
        try { await run(); }
        catch (error) { report(error); }
        finally { control.disabled = false; }
      };
      parent.append(control);
      return control;
    }
    function row(parent, label, value) {
      const line = node('div', 'pm-row');
      line.append(node('span', '', label), node('strong', '', value));
      parent.append(line);
    }
    function actions(parent) {
      const group = node('div', 'pm-actions');
      parent.append(group);
      return group;
    }
    function note(parent, text) { parent.append(node('p', 'pm-note', text)); }
    function field(label, name, placeholder, large = false) {
      const wrap = node('label', 'pm-field');
      const input = node(large ? 'textarea' : 'input');
      input.placeholder = placeholder;
      input.value = draft[name] ?? '';
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.oninput = () => { draft[name] = input.value; };
      wrap.append(node('span', '', label), input);
      body.append(wrap);
      return input;
    }
    function leave(run) {
      const go = () => {
        window.marketplace.close({ returnFocus: false });
        run();
      };
      if ($('#settings').classList.contains('open')) closeSettings(go);
      else go();
    }
    function insertCommand(value) {
      const prompt = $('#prompt');
      if (prompt.value.trim() || session?.attachments?.length) throw new Error('输入框中已有草稿或附件，请先复制指令或处理原草稿。');
      if (active()?.id !== owner) throw new Error('当前会话已切换，请重新打开插件。');
      leave(() => {
        prompt.value = value;
        prompt.dispatchEvent(new Event('input', { bubbles: true }));
        prompt.focus();
      });
    }

    function connection() {
      const box = node('section', 'pm-connection');
      side.append(box);
      const prefix = 'aelunae-plugin-mcp:' + encodeURIComponent(item.id) + ':';
      function paint() {
        const server = (state.settings.mcpServers || []).find(s => s.id.startsWith(prefix));
        box.replaceChildren(node('h2', '', 'MCP 连接'));
        row(box, '服务状态', !server ? '尚未添加' : !item.enabled ? '插件已停用' : server.enabled ? '已启用' : '已停用');
        if (server) {
          note(box, server.name);
          button(box, '配置服务', () => showSettings(8, undefined, { serverId: server.id }), 'settings-2');
        } else {
          note(box, '仅添加此插件的配置。请在检查配置后手动启用服务。');
          button(box, '添加到 MCP', async () => {
            const found = (await api.importPluginMcp()).find(s => s.id.startsWith(prefix));
            if (!found) throw new Error('未找到此插件的 MCP 配置。');
            if (!root.isConnected) return;
            const previous = state.settings.mcpServers || [];
            if (previous.some(s => s.name === found.name)) throw new Error('已有同名服务，请在 MCP 设置中核对。');
            const next = [...previous, { ...found, enabled: false }];
            state.settings.mcpServers = next;
            try { await persist(); }
            catch (error) {
              if (state.settings.mcpServers === next) state.settings.mcpServers = previous;
              throw error;
            }
            paint();
            box.append(status);
            icons();
          }, 'plus').disabled = !item.enabled;
        }
        const tools = node('div', 'pm-tools');
        for (const tool of profile.tools) tools.append(node('code', '', tool));
        const names = node('details','pm-tool-list');
        names.append(node('summary','','工具列表'),tools);
        box.append(names);
      }
      paint();
    }

    function compose() {
      const choices = node('div', 'pm-choices');
      choices.setAttribute('role', 'group');
      choices.setAttribute('aria-label', title);
      body.append(choices);
      draft.mode ??= 0;
      root.dataset.tool = key;
      const [a,b] = profile.fields.map((label,i) => field(label, 'field' + i, profile.hints[i], i === 1 && key === 'aelunae-context7'));
      const firstLabel = a.parentNode, secondLabel = b.parentNode;
      let variant = () => {};
      if (key === 'aelunae-git-tools') {
        const repo = node('div','pm-repository');
        body.insertBefore(repo,choices);
        api.projectGitInfo(owner).then(info => {
          if (!root.isConnected || active()?.id !== owner) return;
          if (!info) return note(repo,'当前会话未检测到 Git 仓库。请确认 MCP 配置中的仓库目录。');
          const branch = node('strong','',info.repositoryName + '  /  ' + info.branch);
          branch.translate = false;
          repo.append(branch,node('span','',info.changedFiles ? info.changedFiles + ' 个未提交更改' : '工作区干净'));
        }).catch(report);
        const count = field('最近的提交数','count','10');
        count.type = 'number';
        count.min = 1;
        count.max = 50;
        count.addEventListener('input',update);
        variant = (i,task) => {
          secondLabel.hidden = i !== 1 && i !== 2;
          count.parentNode.hidden = i !== 3;
          if (i === 3) {
            task.ready = count.validity.valid;
            task.text = '只读查看仓库 ' + (task.first || '.') + ' 最近 ' + (count.value || 10) + ' 条提交的作者、摘要和时间。';
          }
          if (i === 0) task.text = '只读查看仓库 ' + (task.first || '.') + ' 的分支和工作区状态，区分暂存、未暂存与未跟踪文件。';
        };
      } else if (key === 'aelunae-project-tools') {
        const folder = node('p','pm-path',session.project || '当前会话尚未选择项目目录');
        folder.translate = false;
        body.insertBefore(folder,choices);
        const match = node('label','pm-match');
        const check = node('input');
        check.type = 'checkbox';
        check.checked = !!draft.matchCase;
        check.onchange = () => { draft.matchCase = check.checked; update(); };
        match.append(check,node('span','','区分大小写'));
        body.append(match);
        variant = (i,task) => {
          firstLabel.firstChild.textContent = ['项目目录','搜索目录','文件路径'][i];
          a.placeholder = i === 2 ? 'src/main.js' : '.';
          secondLabel.firstChild.textContent = i === 1 ? '搜索文本' : '关注的内容';
          b.placeholder = i === 1 ? '例如 initWorkspace' : profile.hints[1];
          match.hidden = i !== 1;
          task.ready = i === 0 || (i === 1 ? task.second : task.first);
          if (i === 1) task.text = '在 ' + (task.first || '.') + ' 中搜索文本「' + task.second + '」，'
            + (check.checked ? '区分大小写' : '忽略大小写') + '，列出路径、行号和匹配的上下文。';
        };
      } else if (key === 'aelunae-package-tools') {
        const fields = node('div','pm-package');
        fields.append(firstLabel,secondLabel);
        body.append(fields);
        variant = (i,task) => {
          secondLabel.hidden = i === 0;
          firstLabel.firstChild.textContent = i === 0 ? '关键词' : '软件包名称';
          if (i === 0) task.text = profile.task(profile.modes[i],task.first,'');
        };
      } else if (key === 'aelunae-web-search') {
        body.insertBefore(firstLabel,choices);
        variant = i => {
          a.placeholder = i === 1 ? 'https://…' : profile.hints[0];
          firstLabel.firstChild.textContent = i === 1 ? '网页地址' : '搜索关键词';
        };
      } else if (key === 'aelunae-runtime-checks') {
        const environment = node('div','pm-environment');
        row(environment,'桌面环境',({ win32:'Windows', darwin:'macOS', linux:'Linux' })[api.platform] || api.platform);
        row(environment,'时区',Intl.DateTimeFormat().resolvedOptions().timeZone);
        row(environment,'界面语言',i18n.language);
        body.insertBefore(environment,firstLabel);
        variant = (i,task) => {
          firstLabel.hidden = i === 0;
          environment.hidden = i !== 0;
          a.placeholder = '公开服务的基础网址';
          if (i === 0) {
            task.ready = true;
            task.text = profile.task(profile.modes[i],'',task.second);
          }
        };
      } else if (key === 'monthshare-draw') {
        const preview = node('div','pm-canvas');
        const frame = node('div','', '1∶1');
        preview.append(frame);
        side.append(node('h2','','画面比例'),preview);
        variant = () => {
          const [w,h] = (draft.option || '1∶1').split('∶').map(Number);
          frame.style.aspectRatio = w + ' / ' + h;
          frame.style.width = Math.min(100,100*w/h) + '%';
          frame.textContent = draft.option || '自动';
        };
      } else if (key === 'selenodesigner') {
        variant = i => { b.placeholder = profile.specs[i]; };
      }
      let options;
      if (profile.option) {
        const [label, ...values] = profile.option;
        const heading = node('span','',label);
        options = node('div','pm-options');
        options.setAttribute('role','group');
        options.setAttribute('aria-label',label);
        for (const value of values) button(options,value,() => {
          draft.option = draft.option === value ? '' : value;
          update();
        });
        const wrap = node('div','pm-field');
        wrap.append(heading, options);
        body.append(wrap);
      }
      const command = window.agentCommands.catalog([{ ...item, enabled: true }]).find(entry => entry.id === item.id).command;
      const output = node('output', 'pm-command');
      output.translate = false;
      const preview = node('details','pm-preview');
      preview.append(node('summary','','预览指令'),output);
      body.append(preview);
      const group = actions(body);
      const copy = button(group, '复制指令', async () => {
        await api.copyText(output.textContent);
        status.textContent = '已复制';
      }, 'copy');
      const insert = button(group, '放入对话', () => insertCommand(output.textContent), 'arrow-up-right', true);
      function update() {
        const i = draft.mode;
        Array.from(choices.children).forEach((c,n) => c.setAttribute('aria-pressed', String(i === n)));
        const first = a.value.trim();
        if (options) Array.from(options.children).forEach((option,n) => {
          option.setAttribute('aria-pressed', String(draft.option === profile.option[n+1]));
        });
        const second = b.value.trim();
        const task = { first, second, ready:first || key === 'aelunae-git-tools',
          text:profile.task(profile.modes[i],first,second,i) };
        variant(i,task);
        output.textContent = task.ready ? command + ' ' + task.text : command;
        if (task.ready && draft.option) output.textContent += '\n' + profile.option[0] + '为' + draft.option + '。';
        copy.disabled = !task.ready;
        insert.disabled = !task.ready || !item.enabled;
      }
      profile.modes.forEach((m,i) => button(choices,m,() => { draft.mode = i; update(); },profile.icons?.[i]));
      for (const input of [a,b]) input.addEventListener('input', update);
      update();
      if (!item.enabled) note(body,'启用后即可将指令放入对话。');
    }

    function jsonEditor() {
      draft.json ??= '{"trips":[{"city":"Kyoto","days":3}]}';
      const input = field('JSON 文本', 'json', '粘贴要检查的数据', true);
      input.rows = 5;
      input.translate = false;
      input.maxLength = 200000;
      const pointer = field('JSON Pointer', 'pointer', '例如 /trips/0/city，留空读取全部');
      const group = actions(body);
      const output = node('pre','pm-command');
      output.translate = false;
      const result = node('p','pm-note');
      result.setAttribute('role','status');
      // Preserve numeric source tokens (large IDs, exponents, trailing zeros) through formatting.
      function parse() {
        return JSON.parse(input.value, (_key, value, context) => {
          if (typeof value !== 'number') return value;
          if (context?.source && JSON.rawJSON) return JSON.rawJSON(context.source);
          if (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value))) {
            throw new Error('数值超出安全范围，无法无损格式化。');
          }
          return value;
        });
      }
      function update() {
        try {
          let value = parse();
          if (pointer.value) {
            if (!pointer.value.startsWith('/') || /~(?![01])/.test(pointer.value)) throw new Error('路径须以 / 开头，使用 ~0 表示 ~，~1 表示 /。');
            for (const part of pointer.value.slice(1).split('/')) {
              const token = part.replaceAll('~1','/').replaceAll('~0','~');
              if (!value || typeof value !== 'object' || JSON.isRawJSON?.(value) || !Object.hasOwn(value,token) ||
                  (Array.isArray(value) && !/^(0|[1-9]\d*)$/.test(token))) throw new Error('没有找到这个路径。');
              value = value[token];
            }
          }
          output.textContent = JSON.stringify(value, null, 2);
          result.textContent = pointer.value ? '匹配结果' : '语法正确';
          result.classList.remove('is-error');
        } catch (error) {
          output.textContent = '';
          result.textContent = error.message;
          result.classList.add('is-error');
        }
      }
      for (const inputField of [input,pointer]) inputField.addEventListener('input',update);
      for (const [label,indent] of [['格式化',2],['压缩',0]]) button(group,label,() => {
        input.value = draft.json = JSON.stringify(parse(),null,indent);
        update();
      });
      button(group,'复制结果',async () => {
        if (!output.textContent) throw new Error('请先检查输入内容。');
        await api.copyText(output.textContent);
        status.textContent = '已复制';
      },'copy');
      body.append(result, output);
      update();
    }
    function appointments() {
      const available = item.enabled && window.appointmentUI.isAvailable(session);
      const summary = node('div', 'pm-list');
      const agenda = node('div', 'pm-list');
      body.append(summary);
      const toolbar = actions(body);
      async function refresh() {
        const [list, schedule] = await Promise.all([available ? api.appointments(owner, 'list') : [], api.schedules(owner)]);
        if (!root.isConnected || active()?.id !== owner) return;
        summary.replaceChildren();
        agenda.replaceChildren();
        if (available) {
          row(summary,'待确认',list.filter(x => x.status === 'pending').length);
          row(summary,'已生效',list.filter(x => x.status === 'active').length);
          const current = list.filter(x => ['pending','active'].includes(x.status)).reverse().slice(0,3);
          for (const item of current) {
            const entry = node('div','pm-entry');
            const content = node('span','',item.content);
            content.translate = false;
            const when = item.dueAt ? new Date(item.dueAt).toLocaleString(i18n.language) : '长期遵循';
            entry.append(content,node('small','',when));
            summary.append(entry);
          }
        } else note(summary,'启用约定后，可在当前会话提出、审核或解除约定。');
        const tasks = schedule.tasks.filter(x => x.sessionId === owner);
        if (!tasks.length) note(agenda,'这个会话还没有定时任务。');
        for (const task of tasks) {
          const btn = button(agenda, task.title || '定时任务', () => openDialog(() => window.sessionSchedules.details(task,owner)), 'clock');
          btn.append(node('small','', task.enabled ? task.scheduleText : '已停用'));
        }
        icons();
      }
      async function openDialog(run) {
        if (owner !== active()?.id) throw new Error('当前会话已切换，请重新打开插件。');
        await persist();
        if (!root.isConnected || owner !== active()?.id) return;
        await run();
        const watch = () => {
          const dialog = document.querySelector('.appointment-dialog[open],#sessionScheduleDialog[open]');
          if (dialog) dialog.addEventListener('close',watch,{once:true});
          else if (root.isConnected) refresh().catch(report);
        };
        watch();
      }
      button(toolbar,'提出约定',() => openDialog(() => window.appointmentUI.openForm(owner)),'plus',true).disabled = !available;
      button(toolbar,'全部约定',() => openDialog(() => window.appointmentUI.openList(owner)),'list').disabled = !available;
      body.append(node('h2','pm-subtitle','定时任务'), agenda);
      button(actions(body),'新建定时任务',() => openDialog(() => window.sessionSchedules.edit({},owner)),'calendar-plus');
      side.append(node('h2','','当前会话'));
      note(side, session.title || '新对话');
      row(side,'时区',Intl.DateTimeFormat().resolvedOptions().timeZone);
      refresh().catch(report);
    }

    function lifetime() {
      const ongoing = state.sessions.find(s => s.id === lifetimeMode.sessionId);
      row(body,'会话',ongoing?.title || '首次进入时创建');
      row(body,'历史消息',ongoing?.messages.length || 0);
      const group = actions(body);
      const open = () => leave(() => { window.modeSwitcher.select(lifetimeMode.id); $('#prompt').focus(); });
      button(group, '进入长期会话', open, 'arrow-up-right',true).disabled = !item.enabled;
    }

    function appearance() {
      const themes = node('div','pm-themes');
      const sync = () => Array.from(themes.children).forEach(b => b.setAttribute('aria-pressed', String(state.settings.theme === b.dataset.mode)));
      body.append(themes);
      ['light','dark'].forEach((mode,i) => {
        const option = button(themes, i ? '深色' : '浅色', () => {
          state.settings.theme = mode;
          applyTheme();
          scheduleSave();
          sync();
        });
        option.dataset.mode = mode;
        option.insertAdjacentHTML('afterbegin',window.pluginArtwork.draw(key,profile,i));
      });
      sync();
      const group = actions(body);
      button(group,'打开 UI Designer',() => api.openUiDesigner('general'),'palette',true);
      button(group,'自定义主页',() => api.openUiDesigner('home'),'panels-top-left');
    }

    function desktop() {
      row(body,'桌面环境',profile.system);
      if (api.platform === 'win32') {
        const controls = state.settings.computerUse || {};
        row(body,'执行思考',({smart:'智能',on:'启用',off:'关闭'})[controls.thinking] || '智能');
        row(body,'辅助识别',controls.coordinateAssist?.enabled ? '已开启' : '已关闭');
      } else {
        const status = node('div','pm-list');
        body.append(status);
        readComputerPlatformStatus().then(value => {
          const { badge, detail } = describeComputerPlatform(value);
          row(status,'原生控制组件',badge);
          note(status,detail);
        }).catch(report);
      }
      row(body,'紧急停止','Ctrl + Alt + Esc');
      button(actions(body),'打开控制面板',() => showSettings(MONTH_SHARE_PAGE),'monitor',true);
      if (api.platform === 'win32') {
        const feedback = node('section','pm-feedback');
        body.append(feedback);
        renderComputerFeedbackSettings(feedback);
      } else note(body,'进入面板可查看可用的窗口和当前授权状态。');
    }

    body.append(status);
    if (!profile) {
      row(body,'来源',item.source === 'official' ? '官方目录' : '本机');
      row(body,'标识',item.id);
      row(body,'版本',item.version || '—');
      const group = actions(body);
      if (item.kind === 'plugins') {
        button(group,'查看文档与资源',showDetail,'file-text');
        button(group,'MCP 设置',() => showSettings(8),'plug-zap');
      } else {
        button(group,'编辑插件',() => window.uiPluginMarket.editPlugin(item, reload),'pencil',true);
        button(group,'打开插件目录',() => api.uiPlugins.openFolder(),'folder-open');
        note(side,item.hasScript ? '包含在主窗口内执行的脚本。请只启用信任的插件。' : '可更改主窗口的样式。');
      }
      return;
    }
    if (profile.tools) connection();
    if (key === 'aelunae-appointments') appointments();
    else if (key === 'aelunae-long-term') lifetime();
    else if (key === 'aelunae-appearance') appearance();
    else if (profile.system) desktop();
    else if (key === 'aelunae-json-tools') jsonEditor();
    else if (profile.task) compose();
    if (key === 'monthshare-draw') button(side,'桌面控制设置',() => showSettings(MONTH_SHARE_PAGE),'monitor');
    side.append(node('h2','pm-subtitle','使用须知'));
    note(side,profile.safety);
  }

  window.pluginManager = { render };
})();
