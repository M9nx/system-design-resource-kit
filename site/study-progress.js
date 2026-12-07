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

  const transferKeys = ["format", "version", "completedPhases", "studiedSkills", "lastSkill"];
  const codePrefix = "sdrk1.";
  const codeAlphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

  function reject(message) {
    throw new Error(message);
  }

  function utf8Bytes(text) {
    const bytes = [];
    for (const symbol of text) {
      const code = symbol.codePointAt(0);
      if (code < 0x80) bytes.push(code);
      else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      else if (code < 0x10000) bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      else bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
    return bytes;
  }

  function utf8Text(bytes) {
    let text = "";
    for (let index = 0; index < bytes.length;) {
      const first = bytes[index];
      if (first < 0x80) {
        text += String.fromCharCode(first);
        index += 1;
      } else if (first < 0xe0 && index + 1 < bytes.length) {
        text += String.fromCharCode(((first & 0x1f) << 6) | (bytes[index + 1] & 0x3f));
        index += 2;
      } else if (first < 0xf0 && index + 2 < bytes.length) {
        text += String.fromCharCode(((first & 0x0f) << 12) | ((bytes[index + 1] & 0x3f) << 6) | (bytes[index + 2] & 0x3f));
        index += 3;
      } else if (index + 3 < bytes.length) {
        const point = ((first & 0x07) << 18) | ((bytes[index + 1] & 0x3f) << 12) | ((bytes[index + 2] & 0x3f) << 6) | (bytes[index + 3] & 0x3f);
        text += String.fromCodePoint(point);
        index += 4;
      } else {
        reject("Choose a valid progress code.");
      }
    }
    return text;
  }

  function encodeBase64Url(bytes) {
    let output = "";
    for (let index = 0; index < bytes.length; index += 3) {
      const first = bytes[index];
      const second = index + 1 < bytes.length ? bytes[index + 1] : 0;
      const third = index + 2 < bytes.length ? bytes[index + 2] : 0;
      const triple = (first << 16) | (second << 8) | third;
      output += codeAlphabet[(triple >> 18) & 63] + codeAlphabet[(triple >> 12) & 63];
      if (index + 1 < bytes.length) output += codeAlphabet[(triple >> 6) & 63];
      if (index + 2 < bytes.length) output += codeAlphabet[triple & 63];
    }
    return output;
  }

  function decodeBase64Url(text) {
    if (!text || text.length % 4 === 1 || /[^A-Za-z0-9_-]/.test(text)) reject("Choose a valid progress code.");
    const bytes = [];
    for (let index = 0; index < text.length; index += 4) {
      const chunk = text.slice(index, index + 4);
      const values = [...chunk].map(char => codeAlphabet.indexOf(char));
      if (values.some(value => value < 0)) reject("Choose a valid progress code.");
      const triple = (values[0] << 18) | ((values[1] ?? 0) << 12) | ((values[2] ?? 0) << 6) | (values[3] ?? 0);
      bytes.push((triple >> 16) & 255);
      if (chunk.length > 2) bytes.push((triple >> 8) & 255);
      if (chunk.length > 3) bytes.push(triple & 255);
    }
    return bytes;
  }

  function decodeProgressCode(code) {
    const compact = code.replace(/\s+/g, "");
    if (!compact.startsWith(codePrefix)) reject("Choose a valid progress code.");
    const body = compact.slice(codePrefix.length);
    if (body.length > 200000) reject("Choose a progress backup smaller than 1 MB.");
    return utf8Text(decodeBase64Url(body));
  }

  function dense(values, accept) {
    if (!Array.isArray(values) || values.length > 10000) return false;
    for (let index = 0; index < values.length; index += 1) {
      if (!Object.hasOwn(values, index) || !accept(values[index])) return false;
    }
    return true;
  }

  function parseProgressTransfer(text) {
    if (typeof text !== "string") reject("Choose a valid JSON progress backup or progress code.");
    const trimmed = text.trim();
    if (!trimmed) reject("Choose a progress file or paste a progress code.");
    if (trimmed.length > 1024 * 1024) reject("Choose a progress backup smaller than 1 MB.");
    const compact = trimmed.replace(/\s+/g, "");
    const json = compact.startsWith(codePrefix) ? decodeProgressCode(trimmed) : trimmed;
    let backup;
    try {
      backup = JSON.parse(json);
    } catch {
      reject("Choose a valid JSON progress backup or progress code.");
    }
    const compatible = "Choose a progress backup compatible with this version of the kit.";
    if (!backup || typeof backup !== "object" || Array.isArray(backup)) reject(compatible);
    const keys = Object.keys(backup);
    if (keys.length !== transferKeys.length || transferKeys.some(key => !Object.hasOwn(backup, key))) reject(compatible);
    if (backup.format !== format || backup.version !== version) reject(compatible);
    if (!dense(backup.completedPhases, isPhase) || !dense(backup.studiedSkills, isSkill)) reject(compatible);
    if (backup.lastSkill !== null && !isSkill(backup.lastSkill)) reject(compatible);
    return backup;
  }

  function exportProgressCode() {
    refresh();
    return codePrefix + encodeBase64Url(utf8Bytes(JSON.stringify(snapshot())));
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

  function importBackup(text, mode = "merge") {
    const backup = parseProgressTransfer(text);
    if (mode !== "merge" && mode !== "replace") reject("Choose merge or replace.");
    return update(progress => {
      if (mode === "replace") {
        progress.phases.clear();
        progress.done.clear();
        progress.last = null;
      }
      backup.completedPhases.forEach(phase => progress.phases.add(phase));
      backup.studiedSkills.forEach(row => progress.done.add(row));
      progress.last = mode === "replace" ? backup.lastSkill : (backup.lastSkill ?? progress.last);
    });
  }

  return { state, refresh, update, exportBackup, exportProgressCode, parseProgressTransfer, importBackup };
}
