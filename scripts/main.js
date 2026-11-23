/**
 * Dxcufgb's Settings on Profile
 *
 * Keeps a copy of every client-scope setting (the ones Foundry keeps in the browser's localStorage, keybindings
 * included) in a user-scope setting on the server, so it follows the user to any computer or browser.
 *
 * - On load: if another browser saved after this one last synced, the saved values are written to localStorage
 *   and the page reloads once (client settings are read at init). Otherwise this browser's values are uploaded.
 * - On every client setting change: that key is uploaded (debounced).
 *
 * API: game.modules.get("dxcufgbs-settings-on-profile").api
 *   push()  upload this browser's client settings now
 *   pull()  restore the saved copy into this browser and reload (if anything differs)
 */
import { MODULE_ID, decide, nextStamp, changedKeys } from "./sync.js";

const PROFILE = "profile";                     // user-scope setting: {stamp, values: {settingId: rawJSON}}
const LAST_SYNC = `${MODULE_ID}:lastSync`;     // localStorage only, never a registered setting, never synced

const t = (key, data) => game.i18n.format(`DXSP.${key}`, data);

/** This browser's raw values of the registered client settings. */
function readLocal() {
  const local = {};
  for ( const s of game.settings.settings.values() ) {
    if ( s.scope !== CONST.SETTING_SCOPES.CLIENT ) continue;
    const raw = localStorage.getItem(s.id);
    if ( raw !== null ) local[s.id] = raw;
  }
  return local;
}

const getProfile = () => {
  const p = game.settings.get(MODULE_ID, PROFILE) ?? {};
  return { stamp: Number(p.stamp) || 0, values: p.values ?? {} };
};

async function save(values) {
  const profile = getProfile();
  const stamp = nextStamp(profile, Date.now());
  await game.settings.set(MODULE_ID, PROFILE, { stamp, values: { ...profile.values, ...values } });
  localStorage.setItem(LAST_SYNC, String(stamp));
}

async function push() {
  await save(readLocal());
}

function pull() {
  const profile = getProfile();
  const keys = changedKeys(profile, readLocal());
  for ( const k of keys ) localStorage.setItem(k, profile.values[k]);
  localStorage.setItem(LAST_SYNC, String(profile.stamp));
  // Reload only if the stamp stuck, so a full localStorage can't cause a reload loop.
  if ( keys.length && localStorage.getItem(LAST_SYNC) === String(profile.stamp) ) {
    ui.notifications.info(t("Restored", { count: keys.length }));
    foundry.utils.debouncedReload();
  }
  return keys.length;
}

// Changed keys wait here until the debounced upload. Only those keys are sent, so two browsers open at once
// don't overwrite each other's other settings.
const pending = new Set();
const flush = foundry.utils.debounce(() => {
  const values = {};
  for ( const k of pending ) {
    const raw = localStorage.getItem(k);
    if ( raw !== null ) values[k] = raw;
  }
  pending.clear();
  save(values).catch(err => console.error(`${MODULE_ID} | upload failed`, err));
}, 1000);

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, PROFILE, {
    scope: CONST.SETTING_SCOPES.USER,
    config: false,
    type: Object,
    default: { stamp: 0, values: {} }
  });
  game.modules.get(MODULE_ID).api = { push, pull };
});

Hooks.once("ready", async () => {
  const lastSync = Number(localStorage.getItem(LAST_SYNC)) || 0;
  const action = decide(getProfile(), lastSync, readLocal());
  try {
    if ( action === "pull" ) pull();
    else if ( action === "push" ) await push();
  } catch(err) {
    console.error(`${MODULE_ID} | sync failed`, err);
  }
});

Hooks.on("clientSettingChanged", key => {
  if ( !game.ready ) return;                   // changes during init are covered by the ready sync
  pending.add(key);
  flush();
});
