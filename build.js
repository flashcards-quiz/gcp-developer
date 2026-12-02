import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SEPARATOR = '--------------------------------------------------';
const CORRECT_MARKER = 'corretta/e:';
const WRONG_MARKER = 'sbagliate:';
const CASE_STUDY_INDICATOR = 'This is a case study';
const CASE_STUDY_REFER_PATTERN = /For this question, refer to the .+ case study/i;
const CASE_STUDY_BULLET_PATTERN = /^\s*[*•✑]/;

function parseAnswers(text) {
  const answers = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ')) {
      answers.push(trimmed.slice(2).trim());
    } else if (trimmed && answers.length > 0) {
      answers[answers.length - 1] += ' ' + trimmed;
    }
  }
  return answers;
}

function findLastLineIndex(lines, pattern) {
  for (let i = lines.length - 1; i >= 0; i--) {
    if (pattern.test(lines[i])) return i;
  }
  return -1;
}

// The question starts at the "refer to the case study" line or, when missing, right after the last requirement bullet.
function findQuestionStartIndex(lines) {
  const referLineIndex = findLastLineIndex(lines, CASE_STUDY_REFER_PATTERN);
  if (referLineIndex !== -1) return referLineIndex;

  const lastBulletIndex = findLastLineIndex(lines, CASE_STUDY_BULLET_PATTERN);
  return lastBulletIndex === -1 ? -1 : lastBulletIndex + 1;
}

function extractCaseStudyParts(text) {
  const lines = text.split('\n');
  const questionStartIndex = findQuestionStartIndex(lines);

  if (questionStartIndex <= 0 || questionStartIndex >= lines.length) {
    return { context: null, question: text.trim() };
  }

  const context = lines.slice(0, questionStartIndex).join('\n').trim();
  const question = lines.slice(questionStartIndex).join('\n').trim();
  return { context, question };
}

function hasDuplicateOptions(options) {
  return new Set(options).size !== options.length;
}

function applyAnswerOverride(id, correctAnswers, wrongAnswers, overrides) {
  const override = overrides[id];
  if (!override) return { correctAnswers, wrongAnswers };

  const options = [...correctAnswers, ...wrongAnswers];
  const unknown = override.filter(answer => !options.includes(answer));
  if (unknown.length > 0) {
    throw new Error(`Answer override for question ${id} does not match any option: ${unknown.join(' | ')}`);
  }
  return {
    correctAnswers: override,
    wrongAnswers: options.filter(answer => !override.includes(answer)),
  };
}

function splitQuestion(rawQuestion) {
  if (!rawQuestion.includes(CASE_STUDY_INDICATOR)) return { text: rawQuestion, context: null };
  const parts = extractCaseStudyParts(rawQuestion);
  return { text: parts.question, context: parts.context };
}

// Questions whose options were images in the source get hand-written options instead.
function buildReconstructedQuestion(id, rawQuestion, reconstruction) {
  return {
    id,
    text: reconstruction.text ?? rawQuestion,
    context: null,
    correctAnswers: reconstruction.correctAnswers,
    wrongAnswers: reconstruction.wrongAnswers,
    hasImage: false,
    reconstructed: true,
  };
}

function parseBlock(block, { overrides, reconstructions }) {
  const trimmed = block.trim();
  if (!trimmed) return null;

  const correctIndex = trimmed.indexOf(CORRECT_MARKER);
  const wrongIndex = trimmed.indexOf(WRONG_MARKER);
  if (correctIndex === -1 || wrongIndex === -1) return null;

  const rawQuestion = trimmed.slice(0, correctIndex).trim();
  const correctSection = trimmed.slice(correctIndex + CORRECT_MARKER.length, wrongIndex).trim();
  const wrongSection = trimmed.slice(wrongIndex + WRONG_MARKER.length).trim();

  const idMatch = rawQuestion.match(/^(\d+)\.\s/);
  const id = idMatch ? parseInt(idMatch[1], 10) : null;

  if (reconstructions[id]) {
    return buildReconstructedQuestion(id, rawQuestion, reconstructions[id]);
  }

  const parsedCorrect = parseAnswers(correctSection);
  const parsedWrong = parseAnswers(wrongSection);
  const hasOverride = Boolean(overrides[id]);

  const { correctAnswers, wrongAnswers } = applyAnswerOverride(
    id,
    parsedCorrect.filter(Boolean),
    parsedWrong.filter(Boolean),
    overrides,
  );
  // Options whose text was an image come through empty or as identical stubs: they can't be told apart.
  const hasImage = parsedWrong.some(a => !a)
    || (!hasOverride && parsedCorrect.some(a => !a))
    || hasDuplicateOptions([...correctAnswers, ...wrongAnswers]);

  if (correctAnswers.length === 0 || wrongAnswers.length === 0) {
    return null;
  }

  const { text, context } = splitQuestion(rawQuestion);

  return {
    id,
    text,
    context,
    correctAnswers,
    wrongAnswers,
    hasImage,
  };
}

function loadJsonIfExists(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function attachExplanations(questions, explanations) {
  return questions.map(q => ({ ...q, explanation: explanations[q.id] ?? null }));
}

function build() {
  const inputPath = path.join(__dirname, 'domande.md');
  const explanationsPath = path.join(__dirname, 'data', 'explanations.json');
  const overridesPath = path.join(__dirname, 'data', 'answer-overrides.json');
  const reconstructionsPath = path.join(__dirname, 'data', 'reconstructed-options.json');
  const outputDir = path.join(__dirname, 'public', 'data');
  const outputPath = path.join(outputDir, 'questions.json');

  const content = fs.readFileSync(inputPath, 'utf-8');
  const blocks = content.split(SEPARATOR);

  const fixes = {
    overrides: loadJsonIfExists(overridesPath),
    reconstructions: loadJsonIfExists(reconstructionsPath),
  };
  const parsedQuestions = blocks
    .map(block => parseBlock(block, fixes))
    .filter(Boolean);
  const questions = attachExplanations(parsedQuestions, loadJsonIfExists(explanationsPath));

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(questions, null, 2), 'utf-8');

  const imageQuestions = questions.filter(q => q.hasImage).length;
  const caseStudyQuestions = questions.filter(q => q.context).length;
  const usableQuestions = questions.filter(q => !q.hasImage).length;

  console.log(`Parsed ${questions.length} questions`);
  console.log(`  Case study: ${caseStudyQuestions}`);
  console.log(`  With images (skipped in quiz): ${imageQuestions}`);
  const explainedQuestions = questions.filter(q => q.explanation).length;
  const reconstructedQuestions = questions.filter(q => q.reconstructed).length;
  const multiAnswerQuestions = questions.filter(q => q.correctAnswers.length > 1).length;

  console.log(`  Usable for quiz: ${usableQuestions}`);
  console.log(`  Reconstructed options: ${reconstructedQuestions}`);
  console.log(`  Multiple correct answers: ${multiAnswerQuestions}`);
  console.log(`  With explanation: ${explainedQuestions}`);
  console.log(`Output: ${outputPath}`);
}

build();
