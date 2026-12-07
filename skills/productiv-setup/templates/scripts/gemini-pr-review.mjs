#!/usr/bin/env node
// Automated PR defect analysis using Gemini, reusing the same checklist a
// human reviewer would follow (team-prompts/security-review.md).
//
// shortcut: model name duplicated here instead of imported from
// services/modelConfig.ts (that file is TS, this runs as plain Node in CI
// with no build step). Keep this in sync with GEMINI_MODELS.CODE_REVIEW if
// you change one, change the other.
import { GoogleGenerativeAI } from '@google/generative-ai';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const CODE_REVIEW_MODEL = 'gemini-2.5-pro';
const __dirname = dirname(fileURLToPath(import.meta.url));

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REPO = process.env.GITHUB_REPOSITORY;
const PR_NUMBER = process.env.PR_NUMBER;

for (const [name, value] of Object.entries({ GEMINI_API_KEY, GITHUB_TOKEN, REPO, PR_NUMBER })) {
  if (!value) {
    console.error(`Missing required env var: ${name}`);
    process.exit(1);
  }
}

const githubHeaders = {
  Authorization: `Bearer ${GITHUB_TOKEN}`,
  'User-Agent': 'archeval-defect-analysis',
};

async function fetchDiff() {
  const res = await fetch(`https://api.github.com/repos/${REPO}/pulls/${PR_NUMBER}`, {
    headers: { ...githubHeaders, Accept: 'application/vnd.github.v3.diff' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch PR diff: ${res.status} ${await res.text()}`);
  }
  return res.text();
}

async function postComment(body) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/issues/${PR_NUMBER}/comments`, {
    method: 'POST',
    headers: { ...githubHeaders, Accept: 'application/vnd.github.v3+json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  });
  if (!res.ok) {
    throw new Error(`Failed to post PR comment: ${res.status} ${await res.text()}`);
  }
}

function loadChecklist() {
  const checklistPath = join(__dirname, '..', 'team-prompts', 'security-review.md');
  return readFileSync(checklistPath, 'utf-8');
}

async function reviewDiff(diff, checklist) {
  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: CODE_REVIEW_MODEL });

  const prompt = `${checklist}

Review the pull request diff below (ignore the "[DIFF / FILE / PR NUMBER]"
placeholder above — the diff itself is the target).

\`\`\`diff
${diff}
\`\`\`

Also flag plain correctness bugs introduced by this diff that you are
confident about, using the same output format. If nothing is found at all,
reply with exactly: "No issues found."`;

  const result = await model.generateContent(prompt);
  return (await result.response).text();
}

const diff = await fetchDiff();
const checklist = loadChecklist();
const findings = await reviewDiff(diff, checklist);
await postComment(`### Automated defect analysis (Gemini)\n\n${findings}`);
console.log('Posted review comment.');
