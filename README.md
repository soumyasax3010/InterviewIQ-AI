# InterviewIQ

**Practise for the job you want.**

Review a résumé, see which job requirements it supports, and practise answering questions about that experience.

[Try the demo](#try-the-demo) · [Product tour](#product-tour) · [Core features](#core-features) · [Architecture](#architecture-and-data-flow) · [Run locally](#run-locally) · [Verification](#verification-and-limitations)

## Try the demo

Start [InterviewIQ locally](#run-locally), then open [the landing page](http://localhost:3001/landing). The current release has a Vercel **Preview** that requires sign-in. The public production site still serves an older build, so use the local walkthrough for the features shown here.

1. Click **Try a sample** to review Mira Fable’s [fictional internship résumé](tests/fixtures/fictional-internship-resume.pdf). Check the extracted dates and the suggested improvement to the dashboard bullet. [Résumé preview](#resume-preview)
2. Click **See job matches**. **React** is backed by “Built a React dashboard for a fictional library.” **Kubernetes** shows **No evidence found** because the résumé contains no explicit mention of it. [Evidence-backed job match](#evidence-backed-job-match)
3. Choose **Practise this requirement**. React asks about a decision in the quoted work. Kubernetes asks a hypothetical fundamentals question. **Show example retry** displays both fictional answers and their feedback. A read-only STAR story appears in the same sample. [Focused practice and feedback](#focused-practice-and-feedback)
4. To try saving your own fictional example, [open Story Bank](http://localhost:3001/story-bank), select **New story**, and save a title and any STAR details you can substantiate. Refresh and reopen it to see that it persisted in the same browser. [STAR Story Bank](#star-story-bank)

The guided sample and browser-only Story Bank need no account, microphone, API key, or live AI call. The sample also needs no upload and never changes your workspace.

<details>
<summary>Repeat the demo through the real candidate workspace</summary>

Upload the [fictional internship PDF](tests/fixtures/fictional-internship-resume.pdf) and click **Analyze résumé**. Then upload a TXT job description containing:

```text
Requirements
- Experience with React.
- Experience with Kubernetes.
```

Choose **Practise this requirement** on React, submit a fictional answer, and select **Save as STAR story** beside it. Fill in a title and leave any details you cannot verify blank. Saving and practising locally need no key; live feedback needs a configured model provider.

</details>

## Product tour

[![InterviewIQ’s rose-and-plum landing page with Start practising, Try a sample, and a React evidence preview](docs/images/interviewiq-landing.jpg)](#try-the-demo)

<details open>
<summary>Job match · React has a verified quote; Kubernetes has no evidence</summary>

[![Guided sample showing React marked Evidence found with the library dashboard quote, and Kubernetes marked No evidence found](docs/images/interviewiq-sample-evidence.jpg)](#evidence-backed-job-match)

</details>

<details>
<summary>Story Bank · a saved story reopened after refresh</summary>

[![Story Bank after refresh with the fictional React dashboard story reopened, its original answer preserved, and the unknown Result field left blank](docs/images/interviewiq-story-bank.jpg)](#star-story-bank)

</details>

Screenshots are from the local production build using fictional data.

## Core features

<a name="resume-preview"></a>

### Résumé preview

Read extracted PDF or DOCX content in a résumé-style layout and compare it with **View extracted text**. Work dates stay as stated. The preview shows a career total only when the document makes a clear, explicit claim. Automated résumé assessment is separate from extracted facts.

### Evidence-backed job match

Compare PDF, DOCX, or TXT job descriptions with the extracted résumé. Each requirement keeps its wording and receives **Evidence found**, **Needs review**, or **No evidence found**. An evidence result must quote the extracted résumé; a related term alone is insufficient.

### Focused practice and feedback

Open a question directly from a requirement. Evidence-backed questions refer to the verified work; missing evidence leads to a hypothetical; ambiguous evidence invites clarification. The starter works without a provider key. With OpenAI or Gemini configured, feedback can supply one strength, one specific improvement, and an exact excerpt from the submitted answer. The candidate can retry the same question once and compare both attempts. The public sample shows prewritten feedback.

### STAR Story Bank

Create, open, edit, delete, or practise a story. Save either practice answer verbatim as editable notes, then fill in **Situation**, **Task**, **Action**, and **Result**. Unknown details can stay blank. Practising a saved story opens a behavioral question without placing story text in the URL.

### SecureHire recruiter access

The separate recruiter page uses GitHub OAuth and a server-side allowlist of numeric GitHub account IDs. The page and its API enforce access separately. Automated tests cover signed-out, non-recruiter, and allowlisted cases. Local browser checks covered the signed-out redirect and API `401`; a signed-in OAuth session was not retested for this release. Recruiter document uploads are outside this release.

## Architecture and data flow

**Next.js Pages Router · React · Material UI · Redux Toolkit · PDF.js · Mammoth**

```mermaid
flowchart LR
    A["Résumé file"] --> B["Text extraction in the browser"]
    B --> C["Résumé preview and stated dates"]
    B --> D["Requirement matching and verified quotes"]
    J["Job description"] --> D
    D --> E["In-memory practice context and local question"]
    E --> F["Candidate answer"]
    F -->|"Live feedback with a configured key"| G["OpenAI or Gemini request"]
    G --> H["Feedback and answer quote check"]
    F -->|"Save as STAR story"| I["Story Bank in browser localStorage"]
```

- **Quotes are checked against the source.** Job evidence must appear in the extracted résumé, and a feedback quote must appear in the submitted answer.
- **Dates stay in context.** Education and project dates never become work experience totals.
- **The sample stays separate.** It runs the matcher on a checked-in snapshot of the fictional PDF and keeps its state outside the candidate’s workspace.

## Run locally

Use Node.js 22.13+ on the 22.x line, or Node.js 24+, and npm.

```bash
npm ci
npm run dev -- -p 3001 -H localhost
```

Open [localhost:3001/landing](http://localhost:3001/landing).

```bash
npm test
npm run lint
npm run build
```

Stop the development server before running the production build. Once built, start it with:

```bash
npm start -- -p 3001 -H localhost
```

### Configuration

| Feature | Configuration |
| --- | --- |
| Guided sample, candidate upload and matching, Story Bank | No server environment variables |
| Live AI feedback | OpenAI or Gemini model and key in InterviewIQ **Settings** |
| Live speech transcription | Azure Speech key and region in **Settings** |
| SecureHire GitHub OAuth | `GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `SECUREHIRE_RECRUITER_GITHUB_IDS` |

<details>
<summary>SecureHire OAuth setup</summary>

Copy [the placeholder template](.env.example) to the ignored `.env.local`. Register a GitHub OAuth App with homepage `http://localhost:3001` and callback `http://localhost:3001/api/auth/callback/github`. Set the GitHub Client ID and secret, generate a random `NEXTAUTH_SECRET`, set `NEXTAUTH_URL` to the app origin, and enter a comma-separated list of numeric GitHub account IDs. Open [the local recruiter page](http://localhost:3001/recruiter) to sign in. Keep credentials out of Git.

</details>

<details>
<summary>Vercel deployment</summary>

[PR #1](https://github.com/soumyasax3010/InterviewIQ-AI/pull/1) is connected to Vercel Preview through GitHub. The application uses the Next.js build script and server routes; keep the [Next.js framework preset](https://vercel.com/docs/builds/configure-a-build) and select a supported Node.js runtime. The local `npm start` command is for self-hosting. Set recruiter OAuth variables only in the Vercel environment where recruiter sign-in is enabled. Match the GitHub OAuth callback to that environment’s origin and keep the variables server-side.

</details>

## Verification and limitations

| Check | Result |
| --- | --- |
| Automated tests | 24 passing. Covers date preservation, evidence matching, quote validation, sample fidelity, Story Bank storage, and recruiter authorization. |
| Release checks | Lint, production build, `git diff --check`, and production dependency audit passed. The audit reported zero vulnerabilities. |
| Scripted browser checks | Local Chrome with fictional data: the guided sample, React and Kubernetes matches, PDF parsing after the PDF.js upgrade, focused practice, and saving, refreshing, opening, editing, deleting, and practising a STAR story. Also checked mobile layout, the regular interview route, and signed-out recruiter access. |
| Manual review | Inspected the captured desktop screenshots for legibility and fictional data. |

Story Bank uses browser-local storage scoped to the current origin and profile. Stories do not sync and are lost if site data is cleared. PDF extraction needs a reachable PDF.js worker and a text layer; scanned PDFs need OCR first. Matching recognizes explicit terms conservatively and is not an assessment of candidate suitability.

Live practice requires the relevant provider. The sample uses fixed examples, and a live provider response was not verified for this release. A regular AI interview can send a condensed résumé brief to the selected provider; focused feedback sends the candidate’s submitted answer and opening-question context. Saved STAR story text does not enter that request unless the candidate includes it in their answer.

<details>
<summary>Troubleshooting</summary>

- If PDF extraction fails, try a text-based PDF or DOCX and check that the browser can reach the PDF.js CDN.
- If feedback is unavailable, check the model and key in **Settings**. Your focused answer stays visible and you can request feedback again without using the answer retry.
- If a saved story is missing, check that you are on the same hostname, port, and browser profile.

</details>

[MIT license](LICENSE) · [Back to demo](#try-the-demo)
