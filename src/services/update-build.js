'use strict';
const BUILD_STAMP_FILE = 'aelunae-build.json';
const CURRENT_INSTALLER_BRAND = 'Aelunae';
const { installerId, installFamily } = require('./profile-upgrade');
const INSTALLER = /^([A-Z][a-z0-9]{1,48})-Setup-(\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?(?:\+[A-Za-z0-9.-]+)?)\.exe$/;

// Tie each allowed installer filename to its exact version and protocol keys.
function parseInstallerName(name, family = installFamily) {
  if (typeof name !== 'string' || name.length > 128) return null;
  const match = INSTALLER.exec(name);
  if (!match || match[0] !== name || match[2].length > 100) return null;
  const brand = match[1];
  if (brand !== CURRENT_INSTALLER_BRAND && installerId(brand) !== family) return null;
  return {
    version: match[2],
    buildKey: `${brand.toLowerCase()}Build`,
    sha256Key: `${brand.toLowerCase()}Sha256`,
  };
}
function parseCurrentInstallerName(name) {
  return typeof name === 'string' && name.startsWith(`${CURRENT_INSTALLER_BRAND}-Setup-`) ? parseInstallerName(name) : null;
}
function parseAppImageName(name) {
  if (typeof name !== 'string' || name.length > 128) return null;
  const match = /^Aelunae-(\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?)-linux-x86_64\.AppImage$/.exec(name);
  return match && match[0] === name ? { version: match[1], buildKey: 'aelunaeBuild', sha256Key: 'aelunaeSha256' } : null;
}
function installerTime(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value) ? Date.parse(value) : NaN;
}
function isBuildStamp(value) {
  return typeof value?.id === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value.id) && Number.isFinite(installerTime(value.builtAt));
}
module.exports = { BUILD_STAMP_FILE, CURRENT_INSTALLER_BRAND, isBuildStamp, installerTime, parseCurrentInstallerName, parseInstallerName, parseAppImageName };
