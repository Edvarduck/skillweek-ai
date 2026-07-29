/**
 * Klausimyno žingsnių apibrėžimai ir validacija.
 */

export const WEEKDAYS = [
  { id: 'pirmadienis', label: 'Pr' },
  { id: 'antradienis', label: 'An' },
  { id: 'treciadienis', label: 'Tr' },
  { id: 'ketvirtadienis', label: 'Kt' },
  { id: 'penktadienis', label: 'Pn' },
  { id: 'sestadienis', label: 'Št' },
  { id: 'sekmadienis', label: 'Sk' },
];

export const WEEKDAY_LABELS = {
  pirmadienis: 'Pirmadienis',
  antradienis: 'Antradienis',
  treciadienis: 'Trečiadienis',
  ketvirtadienis: 'Ketvirtadienis',
  penktadienis: 'Penktadienis',
  sestadienis: 'Šeštadienis',
  sekmadienis: 'Sekmadienis',
};

export const QUESTIONS = [
  {
    id: 'skill',
    step: 1,
    title: 'Kokį įgūdį norite išmokti?',
    description: 'Įveskite konkretų įgūdį ar temą, kuria norite pradėti mokytis.',
    type: 'text',
    placeholder: 'Pvz.: JavaScript pagrindai, Excel formulės, viešas kalbėjimas…',
    required: true,
    validate: (value) => {
      if (!value || !value.trim()) {
        return 'Įveskite įgūdį, kurį norite mokytis.';
      }
      if (value.trim().length < 2) {
        return 'Įgūdis turi būti bent 2 simbolių ilgio.';
      }
      return null;
    },
  },
  {
    id: 'level',
    step: 2,
    title: 'Koks jūsų dabartinis lygis?',
    description: 'Pasirinkite variantą, kuris geriausiai apibūdina jūsų patirtį.',
    type: 'radio',
    required: true,
    options: [
      { value: 'pradedantysis', label: 'Pradedantysis', hint: 'Dar tik pradedu arba turiu minimalią patirtį' },
      { value: 'vidutinis', label: 'Vidutinis', hint: 'Turiu pagrindus ir noriu gilinti žinias' },
      { value: 'pazenges', label: 'Pažengęs', hint: 'Jau turiu patirties ir noriu tobulėti toliau' },
    ],
    validate: (value) => (!value ? 'Pasirinkite savo dabartinį lygį.' : null),
  },
  {
    id: 'goal',
    step: 3,
    title: 'Koks jūsų pagrindinis tikslas?',
    description: 'Ką norite pasiekti per šią savaitę?',
    type: 'radio',
    required: true,
    options: [
      { value: 'pagrindai', label: 'Susipažinti su pagrindais', hint: 'Suprasti esmines sąvokas ir terminologiją' },
      { value: 'praktika', label: 'Pagerinti praktinius gebėjimus', hint: 'Daugiau praktikuotis ir taikyti žinias' },
      { value: 'projektas', label: 'Sukurti projektą', hint: 'Sukurti konkretų rezultatą ar darbą' },
      { value: 'terminas', label: 'Pasiruošti terminui', hint: 'Pasiruošti testui, egzaminui ar pristatymui' },
    ],
    validate: (value) => (!value ? 'Pasirinkite pagrindinį tikslą.' : null),
  },
  {
    id: 'weeklyHours',
    step: 4,
    title: 'Kiek laiko galite skirti per savaitę?',
    description: 'Pasirinkite realistišką laiko intervalą.',
    type: 'radio',
    required: true,
    options: [
      { value: '1-3', label: '1–3 valandos', hint: 'Lengvas tempas, tinka užimtiems' },
      { value: '4-6', label: '4–6 valandos', hint: 'Subalansuotas tempas, reguliarus progresas' },
      { value: '7-10', label: '7–10 valandų', hint: 'Intensyvus tempas, greitas progresas' },
    ],
    validate: (value) => (!value ? 'Pasirinkite savaitės laiko intervalą.' : null),
  },
  {
    id: 'studyDays',
    step: 5,
    title: 'Kuriomis savaitės dienomis galite mokytis?',
    description: 'Galite pasirinkti kelias dienas.',
    type: 'checkbox',
    required: true,
    options: WEEKDAYS.map((day) => ({ value: day.id, label: day.label })),
    validate: (value) => {
      if (!Array.isArray(value) || value.length === 0) {
        return 'Pasirinkite bent vieną savaitės dieną.';
      }
      return null;
    },
  },
  {
    id: 'learningMethod',
    step: 6,
    title: 'Koks jūsų mėgstamiausias mokymosi būdas?',
    description: 'Pasirinkite formatą, kuris jums labiausiai tinka.',
    type: 'radio',
    required: true,
    options: [
      { value: 'video', label: 'Vaizdo įrašai', hint: 'Mokymasis per vaizdo pamokas ir demonstracijas' },
      { value: 'text', label: 'Tekstas', hint: 'Straipsniai, knygos ir rašytinė medžiaga' },
      { value: 'practice', label: 'Praktinės užduotys', hint: 'Mokymasis per darymą ir pratimus' },
      { value: 'mixed', label: 'Mišrus būdas', hint: 'Derinama teorija, praktika ir vaizdo medžiaga' },
    ],
    validate: (value) => (!value ? 'Pasirinkite mokymosi būdą.' : null),
  },
  {
    id: 'obstacle',
    step: 7,
    title: 'Kokia jūsų pagrindinė kliūtis?',
    description: 'Tai padės pritaikyti planą ir pateikti naudingą patarimą.',
    type: 'radio',
    required: true,
    options: [
      { value: 'time', label: 'Laiko trūkumas', hint: 'Sunku rasti laiko mokymuisi' },
      { value: 'motivation', label: 'Motyvacijos trūkumas', hint: 'Kartais sunku pradėti ar tęsti' },
      { value: 'procrastination', label: 'Atidėliojimas', hint: 'Nuolat atidedu mokymąsi vėlesniam laikui' },
      { value: 'focus', label: 'Sunku susikaupti', hint: 'Dėmesys blaškosi ar sesijos per trumpos' },
      { value: 'other', label: 'Kita', hint: 'Kita kliūtis, kuri trukdo mokytis' },
    ],
    validate: (value) => (!value ? 'Pasirinkite pagrindinę kliūtį.' : null),
  },
];

export const TOTAL_STEPS = QUESTIONS.length;

export function getQuestionByStep(step) {
  return QUESTIONS.find((q) => q.step === step) ?? null;
}

export function getDefaultAnswers() {
  return {
    skill: '',
    level: '',
    goal: '',
    weeklyHours: '',
    studyDays: [],
    learningMethod: '',
    obstacle: '',
  };
}
