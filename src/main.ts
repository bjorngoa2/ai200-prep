import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { DOMAINS, QUESTIONS, SKILLS } from './questions';
import { CHEAT_SHEET } from './cheatsheet';
import { LABS, renderLabCatalog, renderLabPage } from './labs';
import { loadLabProgress, saveLabProgress } from './labs/progress';
import { loadMotionPreference, replayMotion, saveMotionPreference, stopMotion } from './labs/motion';
import { renderAccuracyRadar } from './radar';
import { escapeHtml } from './html';
import {
  PASS_SCORE,
  READY_DOMAIN_SHARE,
  READY_FRESH_SHARE,
  READY_SCORE,
  READY_STREAK,
  SOLID_SKILL_SHARE,
  currentStreak,
  domainStats,
  dueQuestions,
  examQualifies,
  examReadiness,
  isCorrect,
  lastMockedAt,
  passStreak,
  pickMockExam,
  pickQuickSession,
  review,
  scaledScore,
  shuffle,
  skillStats,
  updateStreak,
} from './study';
import { loadState, saveState, type Session, type SessionMode } from './storage';
import type { DomainId, ExamRecord, Question } from './types';

const QUICK_SIZE = 10;
const EXAM_SIZE = 45;
const EXAM_MINUTES = 100;
/** Mock exams kept for history and freshness; enough to rotate through the whole bank. */
const EXAM_HISTORY = 50;

type View = 'home' | 'session' | 'results' | 'labs' | 'lab';

const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
const domainName = new Map(DOMAINS.map((d) => [d.id, d.name]));
const skillName = new Map(SKILLS.map((s) => [s.id, s.name]));
const app = document.querySelector<HTMLDivElement>('#app')!;

let state = loadState();
let view: View = 'home';
let timer: number | undefined;
let completedLabs = loadLabProgress();
let labProgressSaved = true;
let labMotionEnabled = loadMotionPreference();
let activeLab = LABS[0];

// ── helpers ──────────────────────────────────────────────────────────────────

/** Escapes text and renders `backticks` as inline code. */
function fmt(text: string): string {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>');
}

function codeBlock(code: string): string {
  return `<pre class="code-block"><code>${escapeHtml(code.replace(/^\n+|\s+$/g, ''))}</code></pre>`;
}

function persist(): void {
  saveState(state);
}

function pct(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function questionsOf(session: Session): Question[] {
  return session.questionIds.map((id) => byId.get(id)).filter((q): q is Question => q !== undefined);
}

function currentQuestion(session: Session): Question {
  return questionsOf(session)[session.index];
}

// ── session lifecycle ────────────────────────────────────────────────────────

function startSession(mode: SessionMode, title: string, questions: Question[]): void {
  if (questions.length === 0) return;
  const unfinished = state.session && !state.session.finished;
  if (unfinished && state.session!.mode === 'exam' && !confirm('Abandon your unfinished mock exam?')) return;
  const now = Date.now();
  state.session = {
    mode,
    title,
    questionIds: questions.map((q) => q.id),
    optionOrder: Object.fromEntries(questions.map((q) => [q.id, shuffle(q.options.map((_, i) => i))])),
    index: 0,
    selections: {},
    checked: {},
    flagged: [],
    startedAt: now,
    endsAt: mode === 'exam' ? now + EXAM_MINUTES * 60_000 : undefined,
    finished: false,
  };
  persist();
  show('session');
}

function recordAnswer(question: Question, correct: boolean): void {
  const now = Date.now();
  state.cards[question.id] = review(state.cards[question.id], correct, now);
  state.streak = updateStreak(state.streak, now);
}

function checkPractice(session: Session, question: Question): void {
  if (session.checked[question.id]) return;
  session.checked[question.id] = true;
  recordAnswer(question, isCorrect(question, session.selections[question.id] ?? []));
  persist();
  render();
  // The explanation renders below the options; bring it above the fixed bottom bar.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelector('.feedback')?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
}

function finishSession(): void {
  const session = state.session;
  if (!session || session.finished) return;
  if (session.mode === 'exam') {
    const questions = questionsOf(session);
    let correct = 0;
    const domains: NonNullable<ExamRecord['domains']> = {};
    for (const q of questions) {
      const ok = isCorrect(q, session.selections[q.id] ?? []);
      if (ok) correct++;
      recordAnswer(q, ok);
      const d = (domains[q.domain] ??= { correct: 0, total: 0 });
      d.total++;
      if (ok) d.correct++;
    }
    const record: ExamRecord = {
      at: Date.now(),
      score: scaledScore(correct, questions.length),
      correct,
      total: questions.length,
      questionIds: questions.map((q) => q.id),
      domains,
    };
    state.exams = [...state.exams, record].slice(-EXAM_HISTORY);
  }
  session.finished = true;
  persist();
  show('results');
}

function show(next: View): void {
  view = next;
  window.scrollTo(0, 0);
  render();
}

// ── views ────────────────────────────────────────────────────────────────────

function renderHome(): string {
  const now = Date.now();
  const stats = domainStats(QUESTIONS, DOMAINS, state.cards);
  const due = dueQuestions(QUESTIONS, state.cards, now).length;
  const seen = QUESTIONS.filter((q) => state.cards[q.id]).length;
  const streak = currentStreak(state.streak, now);
  const skills = skillStats(QUESTIONS, SKILLS, state.cards);
  const readiness = examReadiness(skills, state.exams);
  const resumable = state.session && !state.session.finished ? state.session : null;
  const lastExam = state.exams.at(-1);
  const skillsByNeed = [...skills].sort((a, b) => Number(a.isSolid) - Number(b.isSolid) || a.solid / a.total - b.solid / b.total);
  const toWork = skills.length - readiness.skillsSolid;
  const passDots = Array.from({ length: READY_STREAK }, (_, i) =>
    `<span class="dot ${i < Math.min(readiness.passStreak, READY_STREAK) ? 'on' : ''}"></span>`).join('');

  return `
    <header class="home-header">
      <div>
        <h1>AI-200 Prep</h1>
        <p class="muted">Developing AI Cloud Solutions on Azure</p>
      </div>
      <div class="streak" title="Days in a row"><strong>${streak}</strong><span>day streak</span></div>
    </header>

    <section class="card readiness ${readiness.ready ? 'ready' : ''}">
      <div class="row"><strong>Exam readiness</strong><span class="badge">${readiness.ready ? 'Ready ✓' : 'Not yet'}</span></div>
      <div class="check">
        <div class="row"><span>Skills solid</span><strong>${readiness.skillsSolid}/${readiness.skillsTotal}</strong></div>
        <div class="bar"><div style="width:${pct(readiness.skillsSolid / readiness.skillsTotal)}"></div></div>
      </div>
      <div class="check">
        <div class="row"><span>Mock exams passed in a row</span><strong>${Math.min(readiness.passStreak, READY_STREAK)}/${READY_STREAK}</strong></div>
        <div class="dots" aria-hidden="true">${passDots}</div>
      </div>
      <details class="skills">
        <summary>${toWork === 0 ? `All ${skills.length} skills are solid` : `${toWork} skill${toWork === 1 ? '' : 's'} to work on`}</summary>
        ${skillsByNeed.map((s) => `
          <button class="skill-row" data-action="skill" data-skill="${s.skill.id}">
            <span class="skill-name">${s.isSolid ? '✓ ' : ''}${escapeHtml(s.skill.name)}</span>
            <span class="muted small">${s.solid}/${s.total} ›</span>
          </button>`).join('')}
      </details>
      <p class="muted small">${seen}/${QUESTIONS.length} seen · ${due} due${lastExam ? ` · last mock ${lastExam.score}` : ''}</p>
    </section>

    ${resumable ? `
      <button class="action resume" data-action="resume">
        <strong>Resume: ${escapeHtml(resumable.title)}</strong>
        <span>Question ${resumable.index + 1} of ${resumable.questionIds.length}</span>
      </button>` : ''}

    <button class="action cheat-entry" data-action="open-cheat">
      <strong>Cheat sheet</strong>
      <span>Search all exam skills · available offline</span>
    </button>

    <button class="action lab-entry" data-action="open-lab">
      <strong>Interactive labs <span class="lab-entry-badge">HANDS-ON</span></strong>
      <span>Explore visual challenges across all four skill areas · offline</span>
    </button>

    <button class="action primary" data-action="quick">
      <strong>Quick session</strong>
      <span>${QUICK_SIZE} questions · reviews first, then new ones</span>
    </button>
    <button class="action" data-action="review" ${due === 0 ? 'disabled' : ''}>
      <strong>Review mistakes</strong>
      <span>${due === 0 ? 'Nothing due right now' : `${due} question${due === 1 ? '' : 's'} due`}</span>
    </button>
    <button class="action" data-action="exam">
      <strong>Mock exam</strong>
      <span>${EXAM_SIZE} questions · ${EXAM_MINUTES} min · weighted like the real exam</span>
    </button>

    ${renderAccuracyRadar(stats)}

    <h2>Practice by skill area</h2>
    ${stats.map((s) => `
      <button class="action domain" data-action="domain" data-domain="${s.domain.id}">
        <div class="row"><strong>${escapeHtml(s.domain.name)}</strong><span class="muted small">${s.domain.weight - 2.5}–${s.domain.weight + 2.5}%</span></div>
        <div class="bar"><div style="width:${pct(s.total ? s.mastered / s.total : 0)}"></div></div>
        <span>${s.mastered}/${s.total} mastered${s.accuracy === null ? '' : ` · ${pct(s.accuracy)} correct`}</span>
      </button>`).join('')}

    <footer>
      <p class="muted small">Original practice questions based on the
        <a href="https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200" target="_blank" rel="noopener">official study guide</a>.
        You're <strong>exam ready</strong> when every skill is solid (${pct(SOLID_SKILL_SHARE)} of its questions answered right twice in a row)
        and you pass ${READY_STREAK} different mock exams in a row with ${READY_SCORE}+ and at least ${pct(READY_DOMAIN_SHARE)} in every area.
        That bar is deliberately higher than the real exam's ${PASS_SCORE}, because the mock score is a linear estimate.</p>
      <button class="link-button" data-action="reset">Reset progress</button>
    </footer>
    ${renderCheatSheet()}`;
}

function renderCheatSheet(): string {
  const recent = state.session && byId.get(state.session.questionIds[state.session.index]);
  const selected = recent?.skill ?? SKILLS[0].id;
  return `
    <dialog class="cheat-sheet" aria-labelledby="cheat-title">
      <div class="cheat-header">
        <div><h2 id="cheat-title">Cheat sheet</h2><p class="muted small">Quick reference · available offline</p></div>
        <button class="icon-button" data-action="close-cheat" aria-label="Close cheat sheet">✕</button>
      </div>
      <label for="cheat-search">Search topics and notes</label>
      <input id="cheat-search" type="search" placeholder="e.g. managed identity, vectors" autocomplete="off">
      <label for="cheat-skill">Skill${recent ? ' · initially selected from your last question' : ''}</label>
      <select id="cheat-skill">${renderSkillOptions(SKILLS, selected)}</select>
      <div id="cheat-content" aria-live="polite">${renderCheatContent(selected)}</div>
    </dialog>`;
}

function renderSkillOptions(skills: typeof SKILLS, selected: string): string {
  return DOMAINS.map((domain) => {
    const inDomain = skills.filter((skill) => skill.domain === domain.id);
    if (!inDomain.length) return '';
    return `<optgroup label="${escapeHtml(domain.name)}">${inDomain.map((skill) =>
      `<option value="${escapeHtml(skill.id)}" ${skill.id === selected ? 'selected' : ''}>${escapeHtml(skill.name)}</option>`).join('')}</optgroup>`;
  }).join('');
}

function renderCheatContent(skillId: string): string {
  const skill = SKILLS.find((item) => item.id === skillId);
  if (!skill) return '<p class="muted">No matching skills. Try another search.</p>';
  const links = [...new Set(QUESTIONS.filter((question) => question.skill === skillId).map((question) => question.link))].slice(0, 4);
  return `
    <p class="tag">${escapeHtml(domainName.get(skill.domain) ?? '')}</p>
    <h3>${escapeHtml(skill.name)}</h3>
    <ul>${(CHEAT_SHEET[skillId] ?? []).map((note) => `<li>${fmt(note)}</li>`).join('')}</ul>
    ${links.length ? `<p class="small"><strong>Microsoft Learn</strong> · external links require a connection</p>
      <div class="cheat-links">${links.map((link, index) => `<a href="${escapeHtml(link)}" target="_blank" rel="noopener">Related article ${index + 1} ↗</a>`).join('')}</div>` : ''}`;
}

function renderSession(session: Session): string {
  const questions = questionsOf(session);
  const question = questions[session.index];
  const selected = session.selections[question.id] ?? [];
  const multi = question.answers.length > 1;
  const isExam = session.mode === 'exam';
  const checked = !isExam && Boolean(session.checked[question.id]);
  const correct = checked && isCorrect(question, selected);
  const last = session.index === questions.length - 1;
  const flagged = session.flagged.includes(question.id);

  const options = session.optionOrder[question.id].map((original, displayIndex) => {
    const isSelected = selected.includes(original);
    const classes = ['option'];
    if (isSelected) classes.push('selected');
    if (checked && question.answers.includes(original)) classes.push('correct');
    if (checked && isSelected && !question.answers.includes(original)) classes.push('wrong');
    return `
      <button class="${classes.join(' ')}" data-action="select" data-option="${original}" aria-pressed="${isSelected}" ${checked ? 'disabled' : ''}>
        <span class="letter">${String.fromCharCode(65 + displayIndex)}</span>
        <span class="option-text">${fmt(question.options[original])}</span>
      </button>`;
  }).join('');

  let footer: string;
  if (isExam) {
    footer = `
      <button class="secondary" data-action="prev" ${session.index === 0 ? 'disabled' : ''}>Back</button>
      ${last ? '<button class="primary" data-action="finish">Finish exam</button>' : '<button class="primary" data-action="next">Next</button>'}`;
  } else if (!checked) {
    footer = multi
      ? `<button class="primary" data-action="check" ${selected.length === question.answers.length ? '' : 'disabled'}>Check answer</button>`
      : '<p class="muted small hint">Tap an answer</p>';
  } else {
    footer = `<button class="primary" data-action="${last ? 'finish' : 'next'}">${last ? 'See results' : 'Next question'}</button>`;
  }

  const progress = (session.index + (checked ? 1 : 0)) / questions.length;

  return `
    <header class="session-header">
      <button class="icon-button" data-action="home" aria-label="Back to home">✕</button>
      <div class="session-meta">
        <span>${session.index + 1} / ${questions.length}</span>
        ${isExam ? '<span id="timer" class="timer"></span>' : ''}
      </div>
      ${isExam
        ? `<button class="icon-button ${flagged ? 'flagged' : ''}" data-action="flag" aria-pressed="${flagged}" aria-label="Flag for review">⚑</button>`
        : '<span class="icon-spacer"></span>'}
    </header>
    <div class="bar thin"><div style="width:${pct(progress)}"></div></div>

    <main class="question">
      <p class="tag">${escapeHtml(domainName.get(question.domain) ?? '')} · ${escapeHtml(question.topic)}</p>
      <h2>${fmt(question.q)}</h2>
      ${question.code ? codeBlock(question.code) : ''}
      ${multi ? `<p class="muted small">Choose ${question.answers.length}.</p>` : ''}
      <div class="options">${options}</div>
      ${checked ? `
        <div class="feedback ${correct ? 'ok' : 'bad'}">
          <strong>${correct ? 'Correct' : 'Not quite'}</strong>
          <p>${fmt(question.explanation)}</p>
          <a href="${escapeHtml(question.link)}" target="_blank" rel="noopener">Read more ↗</a>
        </div>` : ''}
      ${isExam ? renderExamNav(session, questions) : ''}
    </main>
    <nav class="bottom-bar">${footer}</nav>`;
}

function renderExamNav(session: Session, questions: Question[]): string {
  const cells = questions.map((q, i) => {
    const classes = ['cell'];
    if ((session.selections[q.id] ?? []).length > 0) classes.push('answered');
    if (session.flagged.includes(q.id)) classes.push('flagged');
    if (i === session.index) classes.push('current');
    return `<button class="${classes.join(' ')}" data-action="goto" data-index="${i}">${i + 1}</button>`;
  }).join('');
  return `<details class="exam-nav"><summary>All questions</summary><div class="grid">${cells}</div></details>`;
}

function renderResults(session: Session): string {
  const questions = questionsOf(session);
  const isExam = session.mode === 'exam';
  // Practice sessions can be left early; only grade what was actually answered.
  const graded = isExam ? questions : questions.filter((q) => session.checked[q.id]);
  const results = graded.map((q) => ({ q, ok: isCorrect(q, session.selections[q.id] ?? []) }));
  const correct = results.filter((r) => r.ok).length;
  const missed = results.filter((r) => !r.ok);
  const score = scaledScore(correct, results.length);
  const passed = score >= PASS_SCORE;
  const examIndex = isExam ? state.exams.findLastIndex((e) => e.at >= session.startedAt) : -1;
  const record = examIndex >= 0 ? state.exams[examIndex] : undefined;
  const counts = record ? examQualifies(record, state.exams.slice(0, examIndex)) : false;

  const byDomain = DOMAINS.map((d) => {
    const inDomain = results.filter((r) => r.q.domain === d.id);
    return { d, total: inDomain.length, ok: inDomain.filter((r) => r.ok).length };
  }).filter((x) => x.total > 0);

  const missedHtml = missed.map(({ q }) => {
    const picked = (session.selections[q.id] ?? []).map((i) => fmt(q.options[i])).join('<br>') || '<em>No answer</em>';
    return `
      <details class="card review">
        <summary>${fmt(q.q)}</summary>
        ${q.code ? codeBlock(q.code) : ''}
        <p class="small"><span class="label bad">Your answer</span><br>${picked}</p>
        <p class="small"><span class="label ok">Correct answer</span><br>${q.answers.map((i) => fmt(q.options[i])).join('<br>')}</p>
        <p class="small">${fmt(q.explanation)}</p>
        <a class="small" href="${escapeHtml(q.link)}" target="_blank" rel="noopener">Read more ↗</a>
      </details>`;
  }).join('');

  return `
    <header class="results-header ${isExam ? (passed ? 'pass' : 'fail') : ''}">
      <p class="muted">${escapeHtml(session.title)}</p>
      ${isExam
        ? `<div class="score">${score}</div><p><strong>${passed ? 'Pass' : 'Not yet'}</strong> · ${correct}/${results.length} correct · pass mark ${PASS_SCORE}</p>
           ${record ? `<p class="small">${counts
             ? `✓ Counts toward exam readiness (${Math.min(passStreak(state.exams.slice(0, examIndex + 1)), READY_STREAK)}/${READY_STREAK} in a row)`
             : `Doesn't count toward readiness: needs ${READY_SCORE}+, at least ${pct(READY_DOMAIN_SHARE)} in every area and ${pct(READY_FRESH_SHARE)} new questions`}</p>` : ''}`
        : `<div class="score">${correct}/${results.length}</div><p>correct</p>`}
    </header>

    ${byDomain.length ? `
      <section class="card">
        ${byDomain.map((x) => `
          <div class="domain-result">
            <div class="row"><span>${escapeHtml(x.d.name)}</span><span>${x.ok}/${x.total}</span></div>
            <div class="bar"><div style="width:${pct(x.ok / x.total)}"></div></div>
          </div>`).join('')}
      </section>` : ''}

    ${results.length === 0 ? '' : missed.length ? `<h2>Review your mistakes (${missed.length})</h2>${missedHtml}` : '<h2>Perfect run!</h2>'}

    <nav class="bottom-bar">
      <button class="secondary" data-action="home">Home</button>
      <button class="primary" data-action="quick">Quick session</button>
    </nav>`;
}

// ── render & events ──────────────────────────────────────────────────────────

function render(): void {
  window.clearInterval(timer);
  const session = state.session;
  if (view === 'session' && session && !session.finished) {
    app.innerHTML = renderSession(session);
    const endsAt = session.endsAt;
    if (endsAt) {
      tick(endsAt);
      timer = window.setInterval(() => tick(endsAt), 1000);
    }
  } else if (view === 'labs' || view === 'lab') {
    const examInProgress = Boolean(session && session.mode === 'exam' && !session.finished);
    if (view === 'labs') {
      app.innerHTML = renderLabCatalog(completedLabs, examInProgress, labProgressSaved);
    } else {
      app.innerHTML = renderLabPage(activeLab, completedLabs.includes(activeLab.id), examInProgress, labMotionEnabled);
      activeLab.mount(app, () => {
        if (!completedLabs.includes(activeLab.id)) completedLabs.push(activeLab.id);
        labProgressSaved = saveLabProgress(completedLabs);
        const status = app.querySelector('#lab-completion');
        if (status) status.textContent = labProgressSaved ? '✓ Completed' : '✓ Completed · could not save on this device';
      });
    }
  } else if (view === 'results' && session?.finished) {
    app.innerHTML = renderResults(session);
  } else {
    view = 'home';
    app.innerHTML = renderHome();
  }
}

function tick(endsAt: number): void {
  const left = Math.max(0, endsAt - Date.now());
  const el = document.getElementById('timer');
  if (el) {
    const minutes = Math.floor(left / 60_000);
    const seconds = Math.floor((left % 60_000) / 1000);
    el.textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
    el.classList.toggle('low', left < 5 * 60_000);
  }
  if (left === 0) finishSession();
}

function handleSelect(session: Session, option: number): void {
  const question = currentQuestion(session);
  const current = session.selections[question.id] ?? [];
  if (question.answers.length === 1) {
    session.selections[question.id] = [option];
    if (session.mode === 'practice') return checkPractice(session, question);
  } else if (current.includes(option)) {
    session.selections[question.id] = current.filter((o) => o !== option);
  } else if (current.length < question.answers.length) {
    session.selections[question.id] = [...current, option];
  }
  persist();
  render();
}

function goTo(session: Session, index: number): void {
  session.index = Math.max(0, Math.min(index, session.questionIds.length - 1));
  persist();
  show('session');
}

app.addEventListener('click', (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>('[data-action]');
  if (!target || (target as HTMLButtonElement).disabled) return;
  const session = state.session;
  const now = Date.now();

  switch (target.dataset.action) {
    case 'open-lab':
      return show('labs');
    case 'select-lab': {
      const selected = LABS.find((lab) => lab.id === target.dataset.lab);
      if (!selected) return;
      activeLab = selected;
      return show('lab');
    }
    case 'open-cheat':
      return app.querySelector<HTMLDialogElement>('.cheat-sheet')?.showModal();
    case 'close-cheat':
      return app.querySelector<HTMLDialogElement>('.cheat-sheet')?.close();
    case 'quick':
      return startSession('practice', 'Quick session', pickQuickSession(QUESTIONS, state.cards, now, QUICK_SIZE));
    case 'review':
      return startSession('practice', 'Review', dueQuestions(QUESTIONS, state.cards, now).slice(0, QUICK_SIZE * 2));
    case 'exam':
      return startSession('exam', 'Mock exam', pickMockExam(QUESTIONS, DOMAINS, EXAM_SIZE, Math.random, lastMockedAt(state.exams)));
    case 'domain': {
      const id = target.dataset.domain as DomainId;
      const inDomain = QUESTIONS.filter((q) => q.domain === id);
      return startSession('practice', domainName.get(id) ?? 'Practice', pickQuickSession(inDomain, state.cards, now, QUICK_SIZE));
    }
    case 'skill': {
      const id = target.dataset.skill ?? '';
      const inSkill = QUESTIONS.filter((q) => q.skill === id);
      return startSession('practice', skillName.get(id) ?? 'Practice', pickQuickSession(inSkill, state.cards, now, QUICK_SIZE));
    }
    case 'resume':
      return show('session');
    case 'home':
      return show('home');
    case 'reset':
      if (confirm('Delete all progress, streaks and exam history?')) {
        localStorage.clear();
        state = loadState();
        completedLabs = loadLabProgress();
        labProgressSaved = true;
        labMotionEnabled = loadMotionPreference();
        show('home');
      }
      return;
  }

  if (!session || session.finished) return;
  switch (target.dataset.action) {
    case 'select':
      return handleSelect(session, Number(target.dataset.option));
    case 'check':
      return checkPractice(session, currentQuestion(session));
    case 'next':
      return goTo(session, session.index + 1);
    case 'prev':
      return goTo(session, session.index - 1);
    case 'goto':
      return goTo(session, Number(target.dataset.index));
    case 'flag': {
      const id = session.questionIds[session.index];
      session.flagged = session.flagged.includes(id) ? session.flagged.filter((f) => f !== id) : [...session.flagged, id];
      persist();
      return render();
    }
    case 'finish': {
      const unanswered = session.questionIds.filter((id) => !(session.selections[id] ?? []).length).length;
      if (session.mode === 'exam' && unanswered > 0 && !confirm(`${unanswered} question${unanswered === 1 ? '' : 's'} unanswered. Finish anyway?`)) return;
      return finishSession();
    }
  }
});

app.addEventListener('change', (event) => {
  const target = event.target;
  if (target instanceof HTMLInputElement && target.id === 'lab-motion-toggle') {
    labMotionEnabled = target.checked;
    saveMotionPreference(labMotionEnabled);
    app.querySelector('.lab')?.classList.toggle('lab-motion-off', !labMotionEnabled);
    if (!labMotionEnabled) stopMotion(app);
    else {
      const area = app.querySelector<HTMLElement>('[data-motion-area]');
      if (area) replayMotion(area);
    }
    return;
  }
  if (!(target instanceof HTMLSelectElement) || target.id !== 'cheat-skill') return;
  const content = app.querySelector('#cheat-content');
  if (content) content.innerHTML = renderCheatContent(target.value);
});

app.addEventListener('input', (event) => {
  const input = event.target as HTMLInputElement;
  if (input.id !== 'cheat-search') return;
  const select = app.querySelector<HTMLSelectElement>('#cheat-skill')!;
  const terms = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = SKILLS.filter((skill) => {
    const topics = QUESTIONS.filter((question) => question.skill === skill.id).map((question) => question.topic);
    const text = [skill.name, skill.text, domainName.get(skill.domain), ...topics, ...(CHEAT_SHEET[skill.id] ?? [])].join(' ').toLocaleLowerCase();
    return terms.every((term) => text.includes(term));
  });
  const selected = matches.some((skill) => skill.id === select.value) ? select.value : matches[0]?.id ?? '';
  select.innerHTML = renderSkillOptions(matches, selected);
  select.disabled = matches.length === 0;
  app.querySelector('#cheat-content')!.innerHTML = renderCheatContent(selected);
});

window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
  if (event.matches) stopMotion(app);
});

registerSW({ immediate: true });

// Drop a saved session that refers to questions removed from the bank in an app update.
if (state.session && questionsOf(state.session).length !== state.session.questionIds.length) {
  state.session = null;
  persist();
}

// An exam whose time ran out while the app was closed is scored on next open.
if (state.session?.endsAt && !state.session.finished && Date.now() >= state.session.endsAt) finishSession();
else render();
