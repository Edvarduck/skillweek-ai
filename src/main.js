/**
 * SkillWeek AI – pagrindinis aplikacijos modulis.
 * Valdo ekranus: pradžia, klausimynas, rezultatas.
 */

import {
  QUESTIONS,
  TOTAL_STEPS,
  getQuestionByStep,
  getDefaultAnswers,
  WEEKDAYS,
} from './questions.js';
import { generatePlan, formatResultForCopy } from './planGenerator.js';
import { loadKnowledgeBase, findBestMatch } from './knowledgeBase.js';
import {
  saveAnswers,
  loadAnswers,
  saveCurrentStep,
  loadCurrentStep,
  saveResult,
  loadResult,
  clearAll,
} from './storage.js';

const app = document.getElementById('app');

const HEYGEN_VIDEO_URL =
  'https://app.heygen.com/videos/skillweek-ai-tavo-mokymosi-planas-8d570031417f4e3a849e45619d7186c2';

const TALLY_EMBED_URL =
  'https://tally.so/embed/GxaQeQ?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1';

const VIDEO_TRANSCRIPT = `Sveiki! Jeigu norite išmokti naują įgūdį, bet nežinote, kaip mokymąsi sutalpinti į savo savaitę, „SkillWeek AI“ padės susidaryti realistišką planą.

Jums reikės atsakyti į septynis trumpus klausimus apie norimą įgūdį, dabartinį lygį, tikslą, turimą laiką, tinkamas mokymosi dienas, mėgstamą mokymosi būdą ir pagrindinę kliūtį.

Pagal jūsų atsakymus sistema parinks tinkamiausią mokymosi intensyvumą ir pateiks individualų septynių dienų planą, konkrečias užduotis, rekomenduojamą sesijų trukmę bei paaiškinimą, kodėl pasirinktas toks planas.

Kai būsite pasiruošę, spauskite „Sukurti mano planą“ ir pradėkite.`;

let state = {
  screen: 'landing',
  currentStep: 1,
  answers: getDefaultAnswers(),
  result: null,
  error: null,
};

async function init() {
  await loadKnowledgeBase();
  setupTallyFormListener();

  const savedAnswers = loadAnswers();
  const savedResult = loadResult();
  const savedStep = loadCurrentStep();

  if (savedResult) {
    state.screen = 'result';
    state.result = savedResult;
    state.answers = savedAnswers ?? getDefaultAnswers();
  } else if (savedAnswers) {
    state.screen = 'questionnaire';
    state.answers = { ...getDefaultAnswers(), ...savedAnswers };
    state.currentStep = savedStep >= 1 && savedStep <= TOTAL_STEPS ? savedStep : 1;
  }

  render();
}

function setScreen(screen) {
  state.screen = screen;
  state.error = null;
  render();
}

function startQuestionnaire() {
  setScreen('questionnaire');
  saveCurrentStep(1);
}

function updateAnswers(partial) {
  state.answers = { ...state.answers, ...partial };
  saveAnswers(state.answers);
}

function validateCurrentStep() {
  const question = getQuestionByStep(state.currentStep);
  if (!question) return null;

  const value = state.answers[question.id];
  return question.validate(value);
}

function goToStep(step) {
  state.currentStep = step;
  state.error = null;
  saveCurrentStep(step);
  render();
}

function handleNext() {
  const error = validateCurrentStep();
  if (error) {
    state.error = error;
    render();
    return;
  }

  if (state.currentStep < TOTAL_STEPS) {
    goToStep(state.currentStep + 1);
  }
}

function handleBack() {
  if (state.currentStep > 1) {
    goToStep(state.currentStep - 1);
  } else {
    setScreen('landing');
  }
}

function handleGeneratePlan() {
  const error = validateCurrentStep();
  if (error) {
    state.error = error;
    render();
    return;
  }

  const kbMatch = findBestMatch(state.answers);
  const result = generatePlan(state.answers, kbMatch);
  state.result = result;
  saveResult(result);
  state.screen = 'result';
  state.error = null;
  render();
}

function handleRestart() {
  clearAll();
  state = {
    screen: 'landing',
    currentStep: 1,
    answers: getDefaultAnswers(),
    result: null,
    error: null,
  };
  render();
}

function goToLanding() {
  handleRestart();
}

async function handleCopyResult() {
  if (!state.result) return;

  const text = formatResultForCopy(state.result);
  try {
    await navigator.clipboard.writeText(text);
    showToast('Rezultatas nukopijuotas!');
  } catch {
    showToast('Nepavyko nukopijuoti. Bandykite pažymėti tekstą rankiniu būdu.');
  }
}

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('toast--visible'));

  setTimeout(() => {
    toast.classList.remove('toast--visible');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

function render() {
  switch (state.screen) {
    case 'landing':
      app.innerHTML = renderLanding();
      bindLandingEvents();
      break;
    case 'questionnaire':
      app.innerHTML = renderQuestionnaire();
      bindQuestionnaireEvents();
      break;
    case 'result':
      app.innerHTML = renderResult();
      bindResultEvents();
      break;
    default:
      app.innerHTML = renderLanding();
      bindLandingEvents();
  }
}

/* ── Pradžios ekranas ── */

function renderLanding() {
  return `
    <div class="screen screen--landing">
      <header class="hero">
        <img
          src="/visuals/skillweek-logo.png"
          alt="SkillWeek AI logotipas"
          class="hero__logo"
          width="220"
          height="80"
        />
        <h1 class="hero__title">Susikurk realistišką 7 dienų mokymosi planą</h1>
        <p class="hero__subtitle">
          SkillWeek AI padeda susidaryti individualų savaitės planą pagal tavo tikslą,
          dabartinį lygį, turimą laiką ir mokymosi įpročius – viskas naršyklėje, be registracijos.
        </p>
        <div class="hero__cta">
          <button type="button" class="btn btn--primary btn--large btn--hero" id="btn-start-hero">
            Sukurti mano 7 dienų planą
          </button>
        </div>
        <img
          src="/visuals/skillweek-hero.png"
          alt="Mokymosi plano iliustracija"
          class="hero__illustration"
          width="600"
          height="400"
        />
      </header>

      <section class="features" aria-label="Pagrindinės funkcijos">
        <article class="feature-card">
          <div class="feature-card__icon feature-card__icon--goal" aria-hidden="true"></div>
          <h2 class="feature-card__title">Aiškus tikslas</h2>
          <p class="feature-card__text">
            Apibrėžk, ko nori pasiekti, ir gauk planą, pritaikytą tavo lygiui bei prioritetams.
          </p>
        </article>
        <article class="feature-card">
          <div class="feature-card__icon feature-card__icon--plan" aria-hidden="true"></div>
          <h2 class="feature-card__title">7 dienų planas</h2>
          <p class="feature-card__text">
            Kasdienės užduotys pagal tavo laiką, dienas ir mėgstamą mokymosi būdą.
          </p>
        </article>
        <article class="feature-card">
          <div class="feature-card__icon feature-card__icon--progress" aria-hidden="true"></div>
          <h2 class="feature-card__title">Progreso sekimas</h2>
          <p class="feature-card__text">
            Realistiškas tempas ir patarimai, padedantys įveikti dažniausias kliūtis.
          </p>
        </article>
      </section>

      <section class="video-section" aria-labelledby="video-section-title">
        <h2 id="video-section-title" class="video-section__title">Kaip veikia SkillWeek AI?</h2>
        <p class="video-section__intro">
          Peržiūrėk trumpą instrukciją ir sužinok, kokios informacijos reikės bei kokį rezultatą gausi.
        </p>

        <div class="video-embed" id="video-embed">
          <a
            href="${HEYGEN_VIDEO_URL}"
            target="_blank"
            rel="noopener noreferrer"
            class="video-embed__fallback"
            id="video-fallback"
            aria-label="Peržiūrėti SkillWeek AI naudojimosi instrukciją"
          >
            <span class="video-embed__play-icon" aria-hidden="true">▶</span>
            <span class="video-embed__fallback-text">SkillWeek AI – naudojimosi instrukcija</span>
            <span class="btn btn--primary video-embed__cta">Peržiūrėti instrukciją</span>
          </a>
        </div>

        <p class="video-section__backup">
          <a href="${HEYGEN_VIDEO_URL}" target="_blank" rel="noopener noreferrer">
            Atidaryti vaizdo įrašą naujame lange
          </a>
        </p>

        <details class="video-transcript">
          <summary class="video-transcript__toggle">Rodyti vaizdo įrašo tekstą</summary>
          <div class="video-transcript__content">
            ${VIDEO_TRANSCRIPT.split('\n\n').map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          </div>
        </details>
      </section>

      <div class="cta-wrap">
        <button type="button" class="btn btn--primary btn--large" id="btn-start">
          Sukurti mano planą
        </button>
      </div>

      <footer class="footer">
        <p>SkillWeek AI &copy; ${new Date().getFullYear()}</p>
      </footer>
    </div>
  `;
}

function bindLandingEvents() {
  document.getElementById('btn-start')?.addEventListener('click', startQuestionnaire);
  document.getElementById('btn-start-hero')?.addEventListener('click', startQuestionnaire);
}

/* ── Klausimynas ── */

function renderQuestionnaire() {
  const question = getQuestionByStep(state.currentStep);
  if (!question) return '';

  const progress = Math.round((state.currentStep / TOTAL_STEPS) * 100);

  return `
    <div class="screen screen--questionnaire">
      <header class="quiz-header">
        <img
          src="/visuals/skillweek-logo.png"
          alt="SkillWeek AI"
          class="quiz-header__logo"
          width="140"
          height="50"
        />
        <div class="progress" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress__bar" style="width: ${progress}%"></div>
        </div>
        <p class="progress__label">Žingsnis ${state.currentStep} iš ${TOTAL_STEPS}</p>
      </header>

      <main class="quiz-body">
        <h1 class="quiz-body__title">${question.title}</h1>
        <p class="quiz-body__description">${question.description}</p>

        <div class="quiz-body__input">
          ${renderQuestionInput(question)}
        </div>

        ${state.error ? `<p class="error-message" role="alert">${state.error}</p>` : ''}
      </main>

      <footer class="quiz-footer">
        <button type="button" class="btn btn--secondary" id="btn-back">
          Atgal
        </button>
        ${
          state.currentStep === TOTAL_STEPS
            ? `<button type="button" class="btn btn--primary" id="btn-generate">Sukurti planą</button>`
            : `<button type="button" class="btn btn--primary" id="btn-next">Toliau</button>`
        }
      </footer>
    </div>
  `;
}

function renderQuestionInput(question) {
  const value = state.answers[question.id];

  if (question.type === 'text') {
    return `
      <label class="sr-only" for="input-${question.id}">${question.title}</label>
      <input
        type="text"
        id="input-${question.id}"
        class="text-input"
        placeholder="${question.placeholder ?? ''}"
        value="${escapeHtml(value)}"
        autocomplete="off"
      />
    `;
  }

  if (question.type === 'radio') {
    return `
      <fieldset class="option-group">
        <legend class="sr-only">${question.title}</legend>
        ${question.options
          .map(
            (opt) => `
          <label class="option-card ${value === opt.value ? 'option-card--selected' : ''}">
            <input
              type="radio"
              name="${question.id}"
              value="${opt.value}"
              ${value === opt.value ? 'checked' : ''}
            />
            <span class="option-card__indicator" aria-hidden="true"></span>
            <span class="option-card__content">
              <span class="option-card__label">${opt.label}</span>
              ${opt.hint ? `<span class="option-card__hint">${opt.hint}</span>` : ''}
              ${value === opt.value ? '<span class="option-card__selected-label">Pasirinkta</span>' : ''}
            </span>
          </label>
        `,
          )
          .join('')}
      </fieldset>
    `;
  }

  if (question.type === 'checkbox') {
    const selected = Array.isArray(value) ? value : [];
    return `
      <fieldset class="option-group option-group--days">
        <legend class="sr-only">${question.title}</legend>
        ${WEEKDAYS.map(
          (day) => `
          <label class="day-chip ${selected.includes(day.id) ? 'day-chip--selected' : ''}">
            <input
              type="checkbox"
              name="${question.id}"
              value="${day.id}"
              ${selected.includes(day.id) ? 'checked' : ''}
            />
            <span class="day-chip__indicator" aria-hidden="true"></span>
            <span class="day-chip__label">${day.label}</span>
          </label>
        `,
        ).join('')}
        <p class="days-hint">Pasirinkite visas dienas, kuriomis galite mokytis</p>
      </fieldset>
    `;
  }

  return '';
}

function bindQuestionnaireEvents() {
  const question = getQuestionByStep(state.currentStep);
  if (!question) return;

  if (question.type === 'text') {
    const input = document.getElementById(`input-${question.id}`);
    input?.addEventListener('input', (e) => {
      updateAnswers({ [question.id]: e.target.value });
      if (state.error) {
        state.error = null;
        render();
      }
    });
    input?.focus();
  }

  if (question.type === 'radio') {
    document.querySelectorAll(`input[name="${question.id}"]`).forEach((radio) => {
      radio.addEventListener('change', (e) => {
        updateAnswers({ [question.id]: e.target.value });
        state.error = null;
        render();
      });
    });
  }

  if (question.type === 'checkbox') {
    document.querySelectorAll(`input[name="${question.id}"]`).forEach((checkbox) => {
      checkbox.addEventListener('change', () => {
        const checked = [...document.querySelectorAll(`input[name="${question.id}"]:checked`)].map(
          (el) => el.value,
        );
        updateAnswers({ [question.id]: checked });
        state.error = null;
        render();
      });
    });
  }

  document.getElementById('btn-back')?.addEventListener('click', handleBack);
  document.getElementById('btn-next')?.addEventListener('click', handleNext);
  document.getElementById('btn-generate')?.addEventListener('click', handleGeneratePlan);
}

/* ── Rezultato ekranas ── */

const GOAL_LABELS = {
  pagrindai: 'Susipažinti su pagrindais',
  praktika: 'Pagerinti praktinius gebėjimus',
  projektas: 'Sukurti projektą',
  terminas: 'Pasiruošti terminui',
};

const METHOD_LABELS = {
  video: 'Vaizdo įrašai',
  text: 'Tekstas',
  practice: 'Praktinės užduotys',
  mixed: 'Mišrus būdas',
};

const HOURS_LABELS = {
  '1-3': '1–3 val.',
  '4-6': '4–6 val.',
  '7-10': '7–10 val.',
};

function renderResult() {
  const { result, answers } = state;
  if (!result) return '';

  const directionClass = `direction-badge--${result.direction.id}`;
  const goalLabel = GOAL_LABELS[answers.goal] ?? '—';
  const methodLabel = METHOD_LABELS[answers.learningMethod] ?? '—';
  const hoursLabel = HOURS_LABELS[result.summary.weeklyHours] ?? result.summary.weeklyHours;

  return `
    <div class="screen screen--result">
      <header class="result-header">
        <img
          src="/visuals/skillweek-logo.png"
          alt="SkillWeek AI"
          class="result-header__logo"
          width="140"
          height="50"
        />
        <h1 class="result-header__title">Tavo 7 dienų planas paruoštas!</h1>
        <p class="result-header__skill">${escapeHtml(result.skill)}</p>
      </header>

      <div class="result-actions-top">
        <button type="button" class="btn btn--primary btn--large btn--copy-top" id="btn-copy-top">
          Kopijuoti mano planą
        </button>
      </div>

      <section class="plan-overview" aria-label="Plano santrauka">
        <div class="plan-overview__item">
          <span class="plan-overview__label">Plano kryptis</span>
          <span class="direction-badge ${directionClass}">${result.direction.label}</span>
        </div>
        <div class="plan-overview__item">
          <span class="plan-overview__label">Aktyvios dienos</span>
          <span class="plan-overview__value">${result.summary.activeDays} iš 7</span>
        </div>
        <div class="plan-overview__item">
          <span class="plan-overview__label">Savaitės laikas</span>
          <span class="plan-overview__value">${hoursLabel}</span>
        </div>
        <div class="plan-overview__item">
          <span class="plan-overview__label">Pagrindinis tikslas</span>
          <span class="plan-overview__value">${goalLabel}</span>
        </div>
      </section>

      <section class="result-plan" aria-label="7 dienų planas">
        <h2 class="section-title">Kasdienės užduotys</h2>
        <ol class="plan-list">
          ${result.days
            .map((day) =>
              day.active
                ? `
            <li class="plan-item plan-item--active">
              <div class="plan-item__header">
                <span class="plan-item__day">${day.day}</span>
                <div class="plan-item__meta">
                  <span class="plan-item__type">${methodLabel}</span>
                  <span class="plan-item__duration">${day.duration}</span>
                </div>
              </div>
              <p class="plan-item__task">${escapeHtml(day.task)}</p>
            </li>
          `
                : `
            <li class="plan-item plan-item--rest">
              <span class="plan-item__day">${day.day}</span>
              <span class="plan-item__rest-label">Poilsio diena</span>
            </li>
          `,
            )
            .join('')}
        </ol>
      </section>

      <section class="result-info">
        ${
          result.knowledgeBase
            ? `
        <div class="info-card info-card--kb">
          <h2 class="info-card__title">Rekomendacija iš žinių bazės</h2>
          <p class="info-card__meta">Įrašas: ${escapeHtml(result.knowledgeBase.id)}</p>
          <p class="info-card__text">${escapeHtml(result.knowledgeBase.recommendation)}</p>
          <p class="info-card__risk">
            <strong>Rizika:</strong> ${escapeHtml(result.knowledgeBase.risk)}
          </p>
        </div>
        `
            : ''
        }
        <div class="info-card">
          <h2 class="info-card__title">Kodėl pasirinkta tokia kryptis?</h2>
          <p class="info-card__text">${result.explanation}</p>
        </div>
        <div class="info-card info-card--tip">
          <h2 class="info-card__title">Patarimas pagal tavo kliūtį</h2>
          <p class="info-card__text">${result.advice}</p>
        </div>
      </section>

      <footer class="result-footer">
        <button type="button" class="btn btn--secondary" id="btn-restart">
          Pradėti iš naujo
        </button>
      </footer>

      <section class="feedback-section" aria-labelledby="feedback-section-title">
        <h2 id="feedback-section-title" class="feedback-section__title">Kaip vertinate savo planą?</h2>
        <p class="feedback-section__intro">
          Palikite trumpą atsiliepimą apie gautą planą arba praneškite, jeigu naudojantis produktu kilo problema.
        </p>

        <div class="feedback-embed" id="feedback-embed">
          <iframe
            id="tally-iframe"
            data-tally-src="${TALLY_EMBED_URL}"
            loading="lazy"
            width="100%"
            height="480"
            frameborder="0"
            marginheight="0"
            marginwidth="0"
            title="SkillWeek AI – Atsiliepimas"
          ></iframe>
          <div class="feedback-embed__fallback" id="tally-fallback" hidden>
            <button type="button" class="btn btn--primary" id="btn-go-home-fallback">
              Grįžti į pradžią
            </button>
          </div>
        </div>

        <div class="feedback-complete" id="feedback-complete" hidden>
          <p class="feedback-complete__text">Ačiū už atsiliepimą!</p>
          <button type="button" class="btn btn--primary btn--large" id="btn-go-home">
            Grįžti į pradžią
          </button>
        </div>
      </section>
    </div>
  `;
}

function bindResultEvents() {
  document.getElementById('btn-copy-top')?.addEventListener('click', handleCopyResult);
  document.getElementById('btn-restart')?.addEventListener('click', handleRestart);
  document.getElementById('btn-go-home')?.addEventListener('click', goToLanding);
  document.getElementById('btn-go-home-fallback')?.addEventListener('click', goToLanding);
  setupTallyEmbed();
}

function setupTallyFormListener() {
  if (window._skillweekTallyListener) return;
  window._skillweekTallyListener = true;

  window.addEventListener('message', (event) => {
    if (event.origin !== 'https://tally.so' && event.origin !== 'https://tally.io') {
      return;
    }

    let data = event.data;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        if (!data.includes('Tally.FormSubmitted')) return;
        showFeedbackComplete();
        return;
      }
    }

    if (data?.event === 'Tally.FormSubmitted') {
      showFeedbackComplete();
    }
  });
}

function showFeedbackComplete() {
  document.getElementById('feedback-embed')?.setAttribute('hidden', '');
  document.getElementById('feedback-complete')?.removeAttribute('hidden');
}

function setupTallyEmbed() {
  const iframe = document.getElementById('tally-iframe');
  const fallback = document.getElementById('tally-fallback');
  if (!iframe) return;

  const showFallback = () => {
    if (fallback) fallback.hidden = false;
    iframe.hidden = true;
  };

  const loadEmbeds = () => {
    if (typeof window.Tally !== 'undefined') {
      window.Tally.loadEmbeds();
    } else {
      showFallback();
    }
  };

  iframe.addEventListener('error', showFallback);

  const scriptSrc = 'https://tally.so/widgets/embed.js';
  const existing = document.querySelector(`script[src="${scriptSrc}"]`);

  if (existing) {
    loadEmbeds();
    return;
  }

  const script = document.createElement('script');
  script.src = scriptSrc;
  script.onload = loadEmbeds;
  script.onerror = showFallback;
  document.body.appendChild(script);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

init();
