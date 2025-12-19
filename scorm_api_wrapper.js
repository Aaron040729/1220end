/*
  簡易 SCORM 1.2 wrapper (minimal)
  提供 SCORM.init(), SCORM.setScore(raw, max), SCORM.complete(passBool), SCORM.commit(), SCORM.finish(), SCORM.getValue(), SCORM.setValue()
*/
window.SCORM = (function () {
  let API = null;
  let initialized = false;

  function findAPI(win) {
    let attempts = 0;
    while (win && attempts < 10) {
      if (win.API) return win.API;
      try {
        win = win.parent;
      } catch (e) {
        break;
      }
      attempts++;
    }
    return null;
  }

  function ensureAPI() {
    if (API) return API;
    API = findAPI(window) || findAPI(window.top) || (window.parent && window.parent.API) || null;
    return API;
  }

  function init() {
    if (initialized) return true;
    const api = ensureAPI();
    if (!api) {
      console.warn('SCORM API not found.');
      return false;
    }
    const res = api.LMSInitialize('');
    initialized = (res === 'true' || res === true);
    return initialized;
  }

  function finish() {
    const api = ensureAPI();
    if (!api) return false;
    try {
      api.LMSFinish('');
      initialized = false;
      return true;
    } catch (e) {
      console.warn('SCORM finish error', e);
      return false;
    }
  }

  function setValue(key, value) {
    const api = ensureAPI();
    if (!api) return false;
    try {
      return api.LMSSetValue(key, String(value)) === 'true';
    } catch (e) {
      console.warn('SCORM setValue error', e);
      return false;
    }
  }

  function getValue(key) {
    const api = ensureAPI();
    if (!api) return null;
    try {
      return api.LMSGetValue(key);
    } catch (e) {
      console.warn('SCORM getValue error', e);
      return null;
    }
  }

  function commit() {
    const api = ensureAPI();
    if (!api) return false;
    try {
      return api.LMSCommit('') === 'true';
    } catch (e) {
      console.warn('SCORM commit error', e);
      return false;
    }
  }

  // convenience helpers
  function setScore(raw, max = 100, min = 0) {
    if (!init()) return false;
    setValue('cmi.core.score.min', min);
    setValue('cmi.core.score.max', max);
    setValue('cmi.core.score.raw', raw);
    return commit();
  }

  function complete(passed) {
    if (!init()) return false;
    let status = 'completed';
    if (typeof passed === 'boolean') status = passed ? 'passed' : 'failed';
    setValue('cmi.core.lesson_status', status);
    return commit();
  }

  return {
    init,
    finish,
    setValue,
    getValue,
    commit,
    setScore,
    complete,
    isAvailable: function () { return !!ensureAPI(); }
  };
})();