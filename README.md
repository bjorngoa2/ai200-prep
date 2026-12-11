# AI-200 Prep

An offline-first study app for Microsoft exam [AI-200: Developing AI Cloud Solutions on Azure](https://learn.microsoft.com/credentials/certifications/resources/study-guides/ai-200).
It is built for short sessions on the bus or train, in the style of driving-theory prep apps.

## Features

- **Quick session:** 10 questions, with due reviews first, then new questions, then your weakest ones.
- **Review mistakes:** spaced repetition (Leitner boxes at 0, 1, 3, 7, 16 and 35 days) brings missed questions back until they stick.
- **Mock exam:** 45 questions in 100 minutes, weighted by the study guide's skill areas, with a flag, a question grid and a linear estimate of the 1–1000 score.
- **Practice by skill area:** drill one domain at a time and see mastery and accuracy per domain.
- **Practice one skill:** each of the study guide's 27 skills can be drilled on its own from the readiness card.
- **Exam readiness:** a strict checklist that tells you when you're ready to book the exam (see below).
- **Accuracy radar:** compare answer accuracy across skill areas alongside question coverage and attempt counts.
- **Cheat sheet:** search an offline reference for every skill from the home screen; it opens on the skill from your last question.
- **Interactive labs:** experiment offline with containers, scaling, data retrieval, caching, messaging, secrets and KQL.
  Lab completion is stored on the device separately from exam readiness.
  Some labs include replayable animations that can be turned off and respect reduced-motion settings.
- Code-reading questions show C#, Python, Bicep, KQL, CLI and other snippets the way the exam does.
- Every question has an explanation and a link to Microsoft Learn.
- Works fully offline once installed; progress is stored on the device in `localStorage`.

The questions are original practice material written from the study guide's skills outline.
They are not real exam questions.
Take Microsoft's free practice assessment as well before booking the exam.

## When am I ready?

The home screen shows **Exam ready** once both of these are true:

1. **Every skill is solid.** For each of the 27 skills, at least 80% of its questions are answered correctly twice in a row (Leitner box 2 or higher).
2. **Four mock exams passed in a row.** Each needs a score of 800 or more and at least 70% in every skill area.
   At least 80% of each mock's questions must be new compared with the three mocks before it, so you can't pass by remembering answers.

The bar is deliberately higher than the real exam's 700, because the mock score is only a linear estimate of Microsoft's scaled score.
Mock exams pick questions you haven't seen in a mock recently and spread them across every skill, so four mocks in a row cover most of the bank.
Reaching **Exam ready** is a strong signal, not a guarantee.

## Develop

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # unit tests, plus validation of the question bank
npm run build     # type-check and production build into dist/
npm run preview   # serve dist/ with the service worker
npm run icons     # regenerate PNG icons from public/logo.svg
```

Questions live in `src/questions/`, one file per area, and each one is tagged with a `skill` id from `src/skills.ts`.
Put code-reading snippets in the optional `code` field, indented with two spaces.
Wrap inline code in backticks, and end multi-answer questions with `(Choose two.)`.
`npm test` checks the whole bank for broken answers, duplicates and formatting, and requires a minimum number of questions for every skill.

## Deploy and install on your phone

The workflow in `.github/workflows/deploy.yml` publishes `dist/` to GitHub Pages on every push to `main`.

1. Create the repository and push: `gh repo create ai200-prep --public --source . --push`.
2. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Open `https://<user>.github.io/ai200-prep/` on your phone.
4. Install it: **Add to Home Screen** in Safari on iOS, or **Install app** in Chrome on Android.

After the first visit, the app works without a network connection.
New versions are picked up automatically the next time the app is opened online.
