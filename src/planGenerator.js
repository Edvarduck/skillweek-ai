/**
 * 7 dienų mokymosi plano generavimas pagal vartotojo atsakymus.
 */

import { mapDirectionFromKB } from './knowledgeBase.js';
import { WEEKDAY_LABELS } from './questions.js';

const ALL_DAYS = [
  'pirmadienis',
  'antradienis',
  'treciadienis',
  'ketvirtadienis',
  'penktadienis',
  'sestadienis',
  'sekmadienis',
];

const DIRECTION_MAP = {
  '1-3': {
    id: 'lengvas',
    label: 'Lengvas',
    sessionMinutes: 25,
    description: 'Trumpesnės sesijos, mažesnis krūvis – idealu pradėti be spaudimo.',
  },
  '4-6': {
    id: 'subalansuotas',
    label: 'Subalansuotas',
    sessionMinutes: 50,
    description: 'Reguliarus tempas su pakankamai laiko teorijai ir praktikai.',
  },
  '7-10': {
    id: 'intensyvus',
    label: 'Intensyvus',
    sessionMinutes: 75,
    description: 'Daugiau laiko kasdien – greitesnis progresas, bet reikia poilsio.',
  },
};

const LEVEL_LABELS = {
  pradedantysis: 'Pradedantysis',
  vidutinis: 'Vidutinis',
  pazenges: 'Pažengęs',
};

const GOAL_LABELS = {
  pagrindai: 'Susipažinti su pagrindais',
  praktika: 'Pagerinti praktinius gebėjimus',
  projektas: 'Sukurti projektą',
  terminas: 'Pasiruošti terminui',
};

const METHOD_ACTIVITIES = {
  video: {
    theory: 'Peržiūrėkite vaizdo pamoką apie temą',
    practice: 'Pakartokite pamokoje parodytus pavyzdžius',
    review: 'Peržiūrėkite svarbiausias pamokos dalis',
  },
  text: {
    theory: 'Skaitykite straipsnį ar dokumentacijos skyrių',
    practice: 'Atlikite užduotis po perskaitytos medžiagos',
    review: 'Apibendrinkite pagrindines mintis užrašuose',
  },
  practice: {
    theory: 'Trumpai peržvelkite reikiamą teoriją',
    practice: 'Atlikite praktinę užduotį ar pratimą',
    review: 'Įvertinkite rezultatus ir pataisykite klaidas',
  },
  mixed: {
    theory: 'Skaitykite arba peržiūrėkite trumpą teorinę dalį',
    practice: 'Praktikuokite per užduotis ir pavyzdžius',
    review: 'Apibendrinkite savaitės progresą ir užrašus',
  },
};

const GOAL_FOCUS = {
  pagrindai: ['theory', 'theory', 'practice', 'review', 'theory', 'practice', 'review'],
  praktika: ['theory', 'practice', 'practice', 'review', 'practice', 'practice', 'review'],
  projektas: ['theory', 'practice', 'practice', 'practice', 'practice', 'review', 'review'],
  terminas: ['theory', 'practice', 'practice', 'review', 'practice', 'review', 'review'],
};

const OBSTACLE_ADVICE = {
  time: 'Planuokite trumpas, fiksuotas sesijas ir pridėkite priminimą telefone. Net 20 minučių reguliariai duoda geresnį rezultatą nei retos ilgos sesijos.',
  motivation: 'Pradėkite nuo mažiausios įmanomos užduoties – net 10 minučių skaičiuojasi. Po kiekvienos sesijos pažymėkite atliktą žingsnį, kad matytumėte progresą.',
  procrastination: 'Pasirinkite konkretų laiką ir vietą mokymuisi. Pirmas 5 minutes skirti tik pasiruošimui – atidaryti medžiagą ir pradėti lengviausią užduotį.',
  focus: 'Naudokite Pomodoro metodą: 25 minučių mokymasis, 5 minučių poilsis. Išjunkite pranešimus ir laikykite tik vieną užduotį matomoje vietoje.',
  other: 'Identifikuokite, kas konkrečiai trukdo, ir suskaidykite mokymąsi į mažus, aiškius žingsnius. Mažas, bet nuolatinis progresas yra svarbiausias.',
};

const LEVEL_MODIFIERS = {
  pradedantysis: {
    prefix: 'Susipažinkite su',
    complexity: 'pagrindinėmis sąvokomis',
  },
  vidutinis: {
    prefix: 'Gilinkite',
    complexity: 'praktinius įgūdžius',
  },
  pazenges: {
    prefix: 'Tobulinkite',
    complexity: 'pažengusias temas ir pritaikymą',
  },
};

export function getPlanDirection(weeklyHours) {
  return DIRECTION_MAP[weeklyHours] ?? DIRECTION_MAP['4-6'];
}

function getDirectionFromKnowledgeBase(kbEntry, weeklyHours) {
  const fallback = getPlanDirection(weeklyHours);
  const id = mapDirectionFromKB(kbEntry.planoKryptis);

  return {
    id,
    label: kbEntry.planoKryptis,
    description: fallback.description,
    sessionMinutes: fallback.sessionMinutes,
  };
}

function buildDayActivity(focus, method, skill, levelMod, isStudyDay, sessionMinutes) {
  if (!isStudyDay) {
    return {
      active: false,
      task: 'Poilsio diena – galite peržvelgti užrašus arba praleisti mokymąsi.',
      duration: '—',
    };
  }

  const activities = METHOD_ACTIVITIES[method] ?? METHOD_ACTIVITIES.mixed;
  const taskTemplate = activities[focus] ?? activities.practice;

  return {
    active: true,
    task: `${levelMod.prefix} „${skill}“: ${taskTemplate.toLowerCase()} (${levelMod.complexity}).`,
    duration: `~${sessionMinutes} min.`,
  };
}

function buildExplanation(answers, direction, kbMatch) {
  const level = LEVEL_LABELS[answers.level] ?? 'pasirinktas';
  const goal = GOAL_LABELS[answers.goal] ?? 'nustatytas';
  const daysCount = answers.studyDays.length;

  const base =
    `Pasirinkote ${direction.label.toLowerCase()} planą, nes savaitėje skiriate ${answers.weeklyHours.replace('-', '–')} valandas. ` +
    `Esate ${level.toLowerCase()} lygyje, o tikslas – ${goal.toLowerCase()}. ` +
    `Suplanavome ${daysCount} aktyvias mokymosi dienas per savaitę, pritaikytas jūsų tempui ir mokymosi būdui.`;

  if (kbMatch?.entry) {
    return (
      `${base} Plano kryptis ir rekomendacija parinkta pagal artimiausią atitikmenį žinių bazėje (${kbMatch.entry.id}, ${kbMatch.score} tašk.).`
    );
  }

  return base;
}

export function generatePlan(answers, kbMatch = null) {
  const direction = kbMatch?.entry
    ? getDirectionFromKnowledgeBase(kbMatch.entry, answers.weeklyHours)
    : getPlanDirection(answers.weeklyHours);
  const levelMod = LEVEL_MODIFIERS[answers.level] ?? LEVEL_MODIFIERS.pradedantysis;
  const focusSequence = GOAL_FOCUS[answers.goal] ?? GOAL_FOCUS.pagrindai;
  const studyDaysSet = new Set(answers.studyDays);

  const days = ALL_DAYS.map((dayId, index) => {
    const isStudyDay = studyDaysSet.has(dayId);
    const focus = focusSequence[index];
    const activity = buildDayActivity(
      focus,
      answers.learningMethod,
      answers.skill.trim(),
      levelMod,
      isStudyDay,
      direction.sessionMinutes,
    );

    return {
      day: WEEKDAY_LABELS[dayId],
      dayId,
      ...activity,
    };
  });

  const activeDays = days.filter((d) => d.active).length;
  const totalMinutes = activeDays * direction.sessionMinutes;

  return {
    skill: answers.skill.trim(),
    direction: {
      id: direction.id,
      label: direction.label,
      description: direction.description,
    },
    days,
    explanation: buildExplanation(answers, direction, kbMatch),
    advice: OBSTACLE_ADVICE[answers.obstacle] ?? OBSTACLE_ADVICE.other,
    knowledgeBase: kbMatch?.entry
      ? {
          id: kbMatch.entry.id,
          recommendation: kbMatch.entry.rekomendacija,
          risk: kbMatch.entry.rizika,
          score: kbMatch.score,
        }
      : null,
    summary: {
      activeDays,
      totalMinutes,
      weeklyHours: answers.weeklyHours,
    },
    generatedAt: new Date().toISOString(),
  };
}

export function formatResultForCopy(result) {
  const lines = [
    '=== SkillWeek AI – 7 dienų mokymosi planas ===',
    '',
    `Įgūdis: ${result.skill}`,
    `Plano kryptis: ${result.direction.label}`,
    '',
    '--- Savaitės planas ---',
  ];

  result.days.forEach((day, index) => {
    lines.push(`${index + 1}. ${day.day}: ${day.task} (${day.duration})`);
  });

  lines.push(
    '',
    '--- Kodėl tokia kryptis? ---',
    result.explanation,
    '',
    '--- Patarimas ---',
    result.advice,
  );

  if (result.knowledgeBase) {
    lines.push(
      '',
      '--- Rekomendacija iš žinių bazės ---',
      result.knowledgeBase.recommendation,
      '',
      'Rizika:',
      result.knowledgeBase.risk,
    );
  }

  lines.push('', 'Sukurta su SkillWeek AI');

  return lines.join('\n');
}
