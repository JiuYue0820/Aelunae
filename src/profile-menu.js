'use strict';
(() => {
  function avatar(node, data) {
    node.replaceChildren();
    const source = window.desktopUserProfile.avatarSource(data);
    // The empty state uses the moon artwork without writing a preset to the profile.
    if (!source) return;
    const image = document.createElement('img'); image.src = source; image.alt = ''; node.append(image);
  }
  function mount(footer, language, settings) {
    const model = window.desktopUserProfile;
    const trigger = document.createElement('button');
    trigger.type = 'button'; trigger.id = 'sidebarProfile'; trigger.className = 'sidebar-command';
    trigger.setAttribute('aria-haspopup', 'dialog');
    const channels = $('#sidebarChannels'), more = $('#sidebarMore');
    const profileActions = document.createElement('div'); profileActions.className = 'sidebar-profile-actions';
    trigger.innerHTML = '<span class="profile-avatar" aria-hidden="true"></span><span class="profile-name" translate="no"></span>';
    const actions = more || trigger;
    actions.insertAdjacentHTML('beforeend', icon('ellipsis'));
    actions.lastElementChild.classList.add('profile-menu-glyph');
    const menu = document.createElement('section');
    menu.id = 'sidebarProfileMenu'; menu.className = 'profile-panel'; menu.setAttribute('popover', 'auto');
    menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-label', '个人菜单'); trigger.setAttribute('aria-controls', menu.id);
    const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'sidebar-command'; edit.innerHTML = icon('user-round-pen') + '<span>自定义资料</span>';
    const form = document.createElement('form'); form.className = 'profile-editor'; form.hidden = true;
    form.innerHTML = `<div class="profile-identity"><button class="profile-avatar" type="button" aria-label="更换头像" title="更换头像"></button><input type="file" accept="image/png,image/jpeg,image/webp" hidden><label class="profile-field" for="profileName"><span class="profile-field-label">名字</span><input id="profileName" name="name" maxlength="60" placeholder="Chaser" autocomplete="off" aria-describedby="profileNameCount"><small class="profile-field-count" id="profileNameCount" aria-live="polite" aria-atomic="true"></small></label></div><button type="button" class="command" data-reset-avatar>使用默认头像</button><label class="profile-field" for="profileDescription"><span class="profile-field-label">个人描述</span><textarea id="profileDescription" name="description" maxlength="600" rows="3" aria-describedby="profileDescriptionCount"></textarea><small class="profile-field-count" id="profileDescriptionCount" aria-live="polite" aria-atomic="true"></small></label><small>自定义资料随当前对话发送给模型。头像仅发送给支持图片的模型。</small><div class="profile-actions"><button type="button" class="command" data-cancel>取消</button><button class="command primary" type="submit">保存</button></div>`;
    const entries = document.createElement('div'); entries.append(settings, language);
    if (channels) entries.append(channels);
    entries.append(edit); menu.append(entries, form);
    $('#app').append(menu); footer.append(profileActions); profileActions.append(trigger);
    if (more) profileActions.append(more);
    window.sidebarPopup.bind(menu, trigger, 'start');
    const read = () => model.normalize(state?.settings?.userProfile);
    const sync = () => {
      const p = read(); trigger.querySelector('.profile-name').textContent = p.name || model.defaultName;
      window.homeDashboard?.setName?.(p.name || model.defaultName);
      trigger.setAttribute('aria-label', (p.name || model.defaultName) + ' · ' + i18n.translate('个人菜单'));
      avatar(trigger.querySelector('.profile-avatar'), p.avatar);
    };
    let draftAvatar = '', editVersion = 0;
    const file = form.querySelector('[type=file]'), imageButton = form.querySelector('.profile-avatar'), reset = form.querySelector('[data-reset-avatar]');
    const drawAvatar = () => { avatar(imageButton, draftAvatar); reset.hidden = !draftAvatar; };
    const name = form.querySelector('[name=name]'), description = form.querySelector('textarea');
    const nameCount = form.querySelector('#profileNameCount');
    const descriptionCount = form.querySelector('#profileDescriptionCount');
    const position = () => window.sidebarPopup.position(menu, trigger, 'start');
    const updateCount = (field, counter) => { counter.textContent = field.value.length + ' / ' + field.getAttribute('maxlength'); };
    name.addEventListener('input', () => updateCount(name, nameCount));
    description.addEventListener('input', () => updateCount(description, descriptionCount));
    const hide = () => menu.hidePopover();
    trigger.onclick = event => {
      if (event.defaultPrevented) return;
      if (menu.matches(':popover-open')) { hide(); return; }
      editVersion++;
      form.hidden = true; entries.hidden = false; menu.showPopover(); position(); settings.focus();
    };
    menu.addEventListener('toggle', () => { if (!menu.matches(':popover-open')) editVersion++; });
    settings.addEventListener('click', hide); language.addEventListener('click', hide);
    channels?.addEventListener('click', hide);
    edit.onclick = () => {
      const p = read(); editVersion++; draftAvatar = p.avatar; name.value = p.name; description.value = p.description;
      updateCount(name, nameCount); updateCount(description, descriptionCount);
      drawAvatar(); entries.hidden = true; form.hidden = false; position(); name.focus();
    };
    imageButton.onclick = () => file.click();
    file.onchange = async () => {
      const selected = file.files[0]; file.value = ''; if (!selected) return;
      const version = editVersion;
      try { const result = await cropCharacterAvatar(selected, menu); if (result && version === editVersion) { draftAvatar = result; drawAvatar(); } }
      catch (error) { notice(error.message, true); }
    };
    reset.onclick = () => { draftAvatar = ''; drawAvatar(); };
    form.querySelector('[data-cancel]').onclick = () => { hide(); trigger.focus(); };
    form.onsubmit = async event => {
      event.preventDefault(); const submit = form.querySelector('[type=submit]'); if (submit.disabled) return;
      const saved = state.settings.userProfile, version = editVersion;
      state.settings.userProfile = model.normalize({ name: name.value, description: description.value, avatar: draftAvatar });
      submit.disabled = true;
      try {
        await persist();
        sync();
        if (version === editVersion && menu.matches(':popover-open')) { hide(); trigger.focus(); }
      } catch { state.settings.userProfile = saved; }
      finally { submit.disabled = false; }
    };
    sync();
  }
  window.profileMenu = { mount };
})();
