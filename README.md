# AI-200 Prep

An offline-first study app for Microsoft exam [AI-200: Developing AI Cloud Solutions on Azure](https://learn.microsoft.com/credentials/certifications/resources/study-guides/ai-200).
It is built for short sessions on the bus or train, in the style of driving-theory prep apps.

## Features

- **Quick session:** 10 questions, with due reviews first, then new questions, then your weakest ones.
- **Review mistakes:** spaced repetition (Leitner boxes at 0, 1, 3, 7, 16 and 35 days) brings missed questions back until they stick.
- **Mock exam:** 45 questions in 100 minutes, weighted by the study guide's skill areas, with a flag, a question grid and a linear estimate of the 1–1000 score.
- **Practice by skill area:** drill one domain at a time and see mastery and accuracy per domain.
- Every question has an explanation and a link to Microsoft Learn.
- Works fully offline once installed; progress is stored on the device in `localStorage`.

The questions are original practice material written from the study guide's skills outline.
They are not real exam questions.
Take Microsoft's free practice assessment as well before booking the exam.

## Develop

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # unit tests, plus validation of the question bank
npm run build     # type-check and production build into dist/
npm run preview   # serve dist/ with the service worker
npm run icons     # regenerate PNG icons from public/logo.svg
```

Questions live in `src/questions.ts`.
Wrap inline code in backticks, and end multi-answer questions with `(Choose two.)`.
`npm test` checks the whole bank for broken answers, duplicates and formatting.

## Deploy and install on your phone

The workflow in `.github/workflows/deploy.yml` publishes `dist/` to GitHub Pages on every push to `main`.

1. Create the repository and push: `gh repo create ai200-prep --public --source . --push`.
2. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Open `https://<user>.github.io/ai200-prep/` on your phone.
4. Install it: **Add to Home Screen** in Safari on iOS, or **Install app** in Chrome on Android.

After the first visit, the app works without a network connection.
New versions are picked up automatically the next time the app is opened online.
