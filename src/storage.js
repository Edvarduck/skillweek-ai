/**
 * Atsakymų saugojimas naršyklės localStorage.
 */

const STORAGE_KEY = 'skillweek-ai-answers';
const STEP_KEY = 'skillweek-ai-step';
const RESULT_KEY = 'skillweek-ai-result';

export function saveAnswers(answers) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  } catch {
    /* saugojimas nepavyko – tęsiame be persistencijos */
  }
}

export function loadAnswers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCurrentStep(step) {
  try {
    localStorage.setItem(STEP_KEY, String(step));
  } catch {
    /* ignoruojame */
  }
}

export function loadCurrentStep() {
  try {
    const raw = localStorage.getItem(STEP_KEY);
    return raw ? Number.parseInt(raw, 10) : 1;
  } catch {
    return 1;
  }
}

export function saveResult(result) {
  try {
    localStorage.setItem(RESULT_KEY, JSON.stringify(result));
  } catch {
    /* ignoruojame */
  }
}

export function loadResult() {
  try {
    const raw = localStorage.getItem(RESULT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAll() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STEP_KEY);
    localStorage.removeItem(RESULT_KEY);
  } catch {
    /* ignoruojame */
  }
}
