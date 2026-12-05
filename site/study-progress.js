"use strict";

function createStudyProgress(phaseCount, skillRows) {
  const format = "system-design-resource-kit-progress";
  const version = 1;
  const storageKey = "system-design-study-progress-v1";
  const isPhase = phase => Number.isInteger(phase) && phase >= 0 && phase < phaseCount;
  const isSkill = row => skillRows.has(row);
  const sorted = values => [...values].sort((a, b) => a - b);
  let unsaved = false;
  const state = readProgress() ?? normalize();

  function read(key) {
    const contents = globalThis.localStorage.getItem(key);
    try {
      return JSON.parse(contents);
    } catch {
      return null;
    }
  }

  function normalize(phases, done, last) {
    return {
      phases: new Set(Array.isArray(phases) ? phases.filter(isPhase) : []),
      done: new Set(Array.isArray(done) ? done.filter(isSkill) : []),
      last: isSkill(last) ? last : null
    };
  }

  function readProgress() {
    try {
      const saved = read(storageKey);
      if (saved?.format === format && saved.version === version) {
        return normalize(saved.completedPhases, saved.studiedSkills, saved.lastSkill);
      }
      const legacy = read("system-design-skills-v1");
      return normalize(read("system-design-progress-v1"), legacy?.done, legacy?.last);
    } catch {
      return null;
    }
  }

  function refresh() {
    const saved = !unsaved && readProgress();
    if (saved) Object.assign(state, saved);
  }

  function snapshot() {
    return { format, version, completedPhases: sorted(state.phases), studiedSkills: sorted(state.done), lastSkill: state.last };
  }

  function update(change) {
    const save = () => {
      refresh();
      change(state);
      try {
        globalThis.localStorage.setItem(storageKey, JSON.stringify(snapshot()));
        unsaved = false;
      } catch {
        unsaved = true;
      }
      return !unsaved;
    };
    // Serialize updates across tabs when the browser supports Web Locks.
    const locks = globalThis.navigator?.locks;
    return locks ? locks.request(storageKey, save).catch(save) : Promise.resolve(save());
  }

  function exportBackup() {
    refresh();
    return JSON.stringify(snapshot(), null, 2) + "\n";
  }

  function importBackup(text) {
    let backup;
    try {
      backup = JSON.parse(text);
    } catch {
      throw new Error("Choose a valid JSON progress backup.");
    }
    if (backup?.format !== format || backup.version !== version ||
        !Array.isArray(backup.completedPhases) || !Array.isArray(backup.studiedSkills) ||
        !backup.completedPhases.every(isPhase) || !backup.studiedSkills.every(isSkill) ||
        (backup.lastSkill !== null && !isSkill(backup.lastSkill))) {
      throw new Error("Choose a progress backup compatible with this version of the kit.");
    }
    return update(progress => {
      backup.completedPhases.forEach(phase => progress.phases.add(phase));
      backup.studiedSkills.forEach(row => progress.done.add(row));
      progress.last = backup.lastSkill ?? progress.last;
    });
  }

  return { state, refresh, update, exportBackup, importBackup };
}
