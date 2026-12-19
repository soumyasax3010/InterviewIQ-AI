# InterviewIQ AI

InterviewIQ helps candidates review a résumé against job requirements, then practise technical and behavioral interview questions. The Next.js Pages Router app includes the separate SecureHire AI recruiter sign-in.

## Run locally

Use Node.js 22.13+ on the 22.x line, or Node.js 24+, and npm.

```bash
npm ci
npm run dev -- -p 3001 -H localhost
```

Open [localhost:3001/landing](http://localhost:3001/landing). For a local production run, stop the development server first.

```bash
npm run build
npm start -- -p 3001 -H localhost
```

The build command is `next build` and the start command is `next start`. No environment variables are required for the public sample or browser-only Story Bank.

## Try the demo

1. Click **Try a sample** to review a fictional internship résumé and a concrete suggestion for improving one bullet.
2. Open **See job matches**. React has a verified résumé quote. Kubernetes shows **No evidence found**.
3. Click **Practise this requirement**, then **Show example retry** to compare two fictional answers. The sample also includes a read-only STAR story. It needs no account, microphone, API key, upload, or live AI call.
4. To try the real candidate tools with fictional data, upload [the internship PDF](tests/fixtures/fictional-internship-resume.pdf), click **Analyze résumé**, then upload a TXT job description containing:

   ```text
   Requirements
   - Experience with React.
   - Experience with Kubernetes.
   ```

5. Open focused practice and submit an answer. A configured provider can return one strength, one improvement, and a quote checked against the submitted answer. You can retry the same question once. If feedback is unavailable, you can request feedback again without consuming the answer retry.
6. Choose **Save as STAR story** beside either answer. Add a title and fill in only the Situation, Task, Action, and Result you can substantiate. The original answer is copied verbatim into editable notes. Open **Story Bank** to create, open, edit, practise, or delete stories.

The regular interview is available through **Interview setup → Start interview**. It does not require a résumé or a story.

## Local data and provider settings

- Story Bank entries are stored in `localStorage` for this browser and origin. They are not synced, and clearing site data removes them. A different browser profile, hostname, or port has its own Story Bank. The fictional example never writes to it.
- The app parses candidate PDF and DOCX files in the browser. PDF extraction uses a version-matched PDF.js worker from cdnjs. Uploading and matching do not send the document to AI. A regular AI interview can send a condensed résumé brief to the chosen provider. Focused feedback sends the submitted answer and opening-question context. Practising a saved STAR story does not send the saved story or its title.
- For live practice, open **Settings** in the interview, choose an OpenAI or Gemini model, and enter the corresponding key. Azure Speech credentials and region are only needed for live transcription. The settings are saved in browser storage. Keep real keys and private documents out of Git.

## SecureHire AI recruiter sign-in

Create a GitHub OAuth App with homepage `http://localhost:3001` and callback `http://localhost:3001/api/auth/callback/github`. Copy `.env.example` to the ignored `.env.local` and fill in the OAuth credentials, a generated `NEXTAUTH_SECRET`, and comma-separated numeric GitHub account IDs for the recruiter allowlist. Open `/recruiter` after starting the server. Both the page and the recruiter API check access on the server. Recruiter uploads and database storage are outside this release.

## Verification

```bash
npm test
npm run lint
npm run build
npm audit --omit=dev
git diff --check
```

The tests cover source-grounded résumé dates, the requirement matcher, focused feedback quote verification, the fictional sample, Story Bank storage, and recruiter authorization. The release was checked in local Chrome with fictional data: PDF upload on the upgraded worker, React and Kubernetes match results, saving a focused answer verbatim, refreshing and editing a story, practising and deleting it, mobile layout, and the regular interview route. Signed-out recruiter requests were also checked. No live external AI response was verified for this release.

## License

MIT. See [LICENSE](LICENSE).
