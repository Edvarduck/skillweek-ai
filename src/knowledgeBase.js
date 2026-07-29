/**
 * SkillWeek AI žinių bazės modulis.
 * Krauna CSV failą ir randa tinkamiausią įrašą taškų sistema.
 */

const CSV_URL = '/data/skillweek-knowledge-base.csv';

const USER_LEVEL_MAP = {
  pradedantysis: 'Pradedantysis',
  vidutinis: 'Vidutinis',
  pazenges: 'Pažengęs',
};

const USER_HOURS_MAP = {
  '1-3': '1–3 valandos',
  '4-6': '4–6 valandos',
  '7-10': '7–10 valandų',
};

const GOAL_KEYWORDS = {
  pagrindai: [
    'susipažinti su pagrindais',
    'tvirtus pagrindus',
    'pradėti mokytis be spaudimo',
    'pagrindinę temą',
    'atnaujinti turimas žinias',
    'reguliarų mokymosi įprotį',
  ],
  praktika: [
    'praktinius gebėjimus',
    'išlaikyti turimą lygį',
    'specializuotą temą',
  ],
  projektas: ['projektą', 'projektas', 'projekt'],
  terminas: ['termino', 'egzaminui', 'testui', 'pasiruošti'],
};

const METHOD_KEYWORDS = {
  video: ['vaizdo'],
  text: ['tekst', 'dokumentac', 'klausim', 'savęs testavim'],
  practice: ['praktin', 'projektin', 'užduot'],
  mixed: ['mišrus', 'teorija ir prakt', 'teorija, testai'],
};

const CSV_OBSTACLE_TO_USER = {
  'laiko trūkumas': 'time',
  'motyvacijos trūkumas': 'motivation',
  atidėliojimas: 'procrastination',
  'sunku susikaupti': 'focus',
  'nereguliarus grafikas': 'time',
  'nežinojimas, nuo ko pradėti': 'other',
  'per daug teorijos': 'other',
  'artėjantis terminas': 'other',
  nuobodulys: 'other',
  perfekcionizmas: 'other',
  'informacijos perteklius': 'other',
};

let entries = [];
let isLoaded = false;

/**
 * Paprastas CSV parseris su palaikymu kabutėse esantiems kableliams.
 */
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field.trim());
      field = '';
    } else if (char === '\n' || (char === '\r' && next === '\n')) {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = '';
      if (char === '\r') i += 1;
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell.length > 0)) {
      rows.push(row);
    }
  }

  if (rows.length < 2) return [];

  const headers = rows[0];
  return rows.slice(1).map((cells) => {
    const record = {};
    headers.forEach((header, index) => {
      record[header] = cells[index] ?? '';
    });
    return normalizeEntry(record);
  });
}

function normalizeEntry(raw) {
  return {
    id: raw.ID,
    vartotojoLygis: raw['Vartotojo lygis'],
    laikasPerSavaite: raw['Laikas per savaitę'],
    pagrindinisTikslas: raw['Pagrindinis tikslas'],
    mokymosiBudas: raw['Mokymosi būdas'],
    pagrindineKliutis: raw['Pagrindinė kliūtis'],
    planoKryptis: raw['Plano kryptis'],
    rekomendacija: raw.Rekomendacija,
    rizika: raw.Rizika,
  };
}

function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function matchesGoal(userGoal, csvGoal) {
  const keywords = GOAL_KEYWORDS[userGoal] ?? [];
  const normalized = normalizeText(csvGoal);
  return keywords.some((keyword) => normalized.includes(normalizeText(keyword)));
}

function matchesMethod(userMethod, csvMethod) {
  const keywords = METHOD_KEYWORDS[userMethod] ?? [];
  const normalized = normalizeText(csvMethod);
  return keywords.some((keyword) => normalized.includes(normalizeText(keyword)));
}

function matchesObstacle(userObstacle, csvObstacle) {
  const normalizedCsv = normalizeText(csvObstacle);
  const mappedUser = CSV_OBSTACLE_TO_USER[normalizedCsv];
  if (mappedUser) {
    return mappedUser === userObstacle;
  }
  return userObstacle === 'other';
}

function scoreEntry(entry, answers) {
  let score = 0;

  if (entry.laikasPerSavaite === USER_HOURS_MAP[answers.weeklyHours]) {
    score += 3;
  }

  if (entry.vartotojoLygis === USER_LEVEL_MAP[answers.level]) {
    score += 2;
  }

  if (matchesGoal(answers.goal, entry.pagrindinisTikslas)) {
    score += 2;
  }

  if (matchesMethod(answers.learningMethod, entry.mokymosiBudas)) {
    score += 1;
  }

  if (matchesObstacle(answers.obstacle, entry.pagrindineKliutis)) {
    score += 2;
  }

  return score;
}

export async function loadKnowledgeBase() {
  try {
    const response = await fetch(CSV_URL);

    if (!response.ok) {
      throw new Error(`HTTP klaida ${response.status}: ${response.statusText}`);
    }

    const text = await response.text();
    entries = parseCSV(text);
    isLoaded = entries.length > 0;

    if (!isLoaded) {
      throw new Error('CSV failas tuščias arba neteisingo formato');
    }

    console.info(`[SkillWeek AI] Žinių bazė sėkmingai užkrauta (${entries.length} įrašų).`);
    return entries;
  } catch (error) {
    isLoaded = false;
    entries = [];
    console.error(
      '[SkillWeek AI] Nepavyko užkrauti žinių bazės. Naudojama atsarginė plano generavimo logika.',
      error,
    );
    return [];
  }
}

export function isKnowledgeBaseLoaded() {
  return isLoaded;
}

export function getKnowledgeBaseEntries() {
  return entries;
}

/**
 * Randa daugiausia taškų surinkusį žinių bazės įrašą.
 * @returns {{ entry: object, score: number } | null}
 */
export function findBestMatch(answers) {
  if (!entries.length) return null;

  let bestEntry = null;
  let bestScore = -1;

  for (const entry of entries) {
    const score = scoreEntry(entry, answers);
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (!bestEntry) return null;

  return { entry: bestEntry, score: bestScore };
}

export function mapDirectionFromKB(planoKryptis) {
  const normalized = normalizeText(planoKryptis);

  if (normalized.includes('lengv')) {
    return 'lengvas';
  }
  if (normalized.includes('intensyv')) {
    return 'intensyvus';
  }
  return 'subalansuotas';
}
