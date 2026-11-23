// Pure sync rules: no Foundry globals, so tests/run-node.mjs can import this file.

export const MODULE_ID = "dxcufgbs-settings-on-profile";

/**
 * What to do when the game loads in this browser.
 * @param {{stamp:number, values:Object<string,string>}} profile  The copy saved on the user's profile
 * @param {number} lastSync  The profile stamp this browser last pulled or pushed (0 = never)
 * @param {Object<string,string>} local  This browser's raw client-setting values
 * @returns {"pull"|"push"|"none"}
 */
export function decide(profile, lastSync, local) {
  if ( profile.stamp > lastSync ) return "pull";   // another browser saved after this one last synced
  const changed = Object.keys(local).some(k => profile.values[k] !== local[k]);
  return changed ? "push" : "none";
}

/**
 * The stamp for a new save. Always above the saved one, so a browser whose clock runs behind
 * still marks its save as the newest.
 */
export function nextStamp(profile, now) {
  return Math.max(now, profile.stamp + 1);
}

/** Keys whose saved value differs from this browser's: the ones a pull writes. */
export function changedKeys(profile, local) {
  return Object.keys(profile.values).filter(k => profile.values[k] !== local[k]);
}
