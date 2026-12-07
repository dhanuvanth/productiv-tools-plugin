#!/usr/bin/env node
// Automated requirement-to-spec translation using Gemini, reusing the same
// prompt a developer would run manually (team-prompts/translate-requirement.md
// / Claude Code's /translate-requirement command).
//
// shortcut: model name duplicated here instead of imported from
// services/modelConfig.ts (that file is TS, this runs as plain Node in CI
// with no build step). Keep this in sync with GEMINI_MODELS.REQUIREMENT_TRANSLATION
// if you change one, change the other.
import { GoogleGenerativeAI } from '@google/generative-ai';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const TRANSLATION_MODEL = 'gemini-2.5-pro';
const PLACEHOLDER = '[PASTE REQUIREMENT TEXT OR TICKET LINK]';
const __dirname = dirname(fileURLToPath(import.meta.url));

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REPO = process.env.GITHUB_REPOSITORY;
const ISSUE_NUMBER = process.env.ISSUE_NUMBER;

for (const [name, value] of Object.entries({ GEMINI_API_KEY, GITHUB_TOKEN, REPO, ISSUE_NUMBER })) {
  if (!value) {
    console.error(`Missing required env var: ${name}`);
    process.exit(1);
  }
}

const githubHeaders = {
  Authorization: `Bearer ${GITHUB_TOKEN}`,
  'User-Agent': 'archeval-requirement-translation',
  Accept: 'application/vnd.github.v3+json',
};

async function fetchIssue() {
  const res = await fetch(`https://api.github.com/repos/${REPO}/issues/${ISSUE_NUMBER}`, {
    headers: githubHeaders,
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch issue: ${res.status} ${await res.text()}`);
  }
  const issue = await res.json();
  return { title: issue.title ?? '', body: issue.body ?? '' };
}

async function postComment(body) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/issues/${ISSUE_NUMBER}/comments`, {
    method: 'POST',
    headers: { ...githubHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  });
  if (!res.ok) {
    throw new Error(`Failed to post comment: ${res.status} ${await res.text()}`);
  }
}

function loadPromptTemplate() {
  const templatePath = join(__dirname, '..', 'team-prompts', 'translate-requirement.md');
  return readFileSync(templatePath, 'utf-8');
}

async function translate(title, body, template) {
  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: TRANSLATION_MODEL });

  const requirementText = `Title: ${title}\n\n${body}`;
  const prompt = template.split(PLACEHOLDER).join(requirementText);

  const result = await model.generateContent(prompt);
  return (await result.response).text();
}

const { title, body } = await fetchIssue();
const template = loadPromptTemplate();
const spec = await translate(title, body, template);
await postComment(`### Auto-generated implementation spec (Gemini)\n\n${spec}`);
console.log('Posted spec comment.');
