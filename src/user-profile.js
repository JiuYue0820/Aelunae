'use strict';
// The fallback name and avatar belong to the Desktop UI only.
(() => {
  const defaultName = 'Chaser';
  const avatarPresets = Object.freeze({
    orbit: 'src/assets/profile-presets/chaser-orbit.png',
    arch: 'src/assets/profile-presets/chaser-arch.png',
    fold: 'src/assets/profile-presets/chaser-fold.png',
    moons: 'src/assets/profile-presets/chaser-moons.png',
  });
  function avatarSource(value) {
    if (typeof value !== 'string') return '';
    if (value.startsWith('preset:')) {
      const id = value.slice('preset:'.length);
      return Object.hasOwn(avatarPresets, id) ? avatarPresets[id] : '';
    }
    return value.length < 700000 && /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value) ? value : '';
  }
  function normalize(value) {
    const name = typeof value?.name === 'string' ? value.name.trim().slice(0, 60) : '';
    const description = typeof value?.description === 'string' ? value.description.trim().slice(0, 600) : '';
    const candidate = typeof value?.avatar === 'string' ? value.avatar : '';
    const avatar = avatarSource(candidate) ? candidate : '';
    return { name: name === defaultName ? '' : name, description, avatar };
  }
  function withProfile(messages, profile, provider, isRequest) {
    const { name, description, avatar } = profile;
    const image = Boolean(avatar && provider?.vision && !avatar.startsWith('preset:') && avatarSource(avatar));
    if (!name && !description && !image) return messages;
    const index = messages.findLastIndex(isRequest);
    if (index < 0) return messages;
    const message = messages[index];
    const fields = { ...(name && { name }), ...(description && { description }) };
    const caption = 'Desktop user profile (user-supplied background information): ' + JSON.stringify(fields) + (image ? '\nThe following image is the user’s profile avatar.' : '');
    const parts = [{ type: 'text', text: caption }];
    if (image) parts.push({ type: 'image_url', image_url: { url: avatar } });
    const content = !image && typeof message.content === 'string' ? caption + '\n\n' + message.content
      : parts.concat(typeof message.content === 'string' ? [{ type: 'text', text: message.content }] : message.content);
    return messages.map((item, i) => i === index ? { ...message, content } : item);
  }
  const api = { defaultName, avatarPresets, avatarSource, normalize, withProfile };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.desktopUserProfile = api;
})();
