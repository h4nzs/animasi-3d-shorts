// Mengubah output JSON whisper.cpp (dengan `-ml 1`) menjadi kata + timestamp.
import fs from 'node:fs';

const [rawPath, txtPath, wordsJsonPath] = process.argv.slice(2);
if (!rawPath || !txtPath || !wordsJsonPath) {
  console.error('Pemakaian: node scripts/format-vo-stt.mjs <raw.json> <out.txt> <out.words.json>');
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(rawPath, 'utf8'));
const words = [];
const punct = /^[.,!?;:…]+$/;

for (const seg of raw.transcription ?? []) {
  const piece = seg.text ?? '';
  if (!piece.trim()) continue;
  const start = seg.offsets.from;
  const end = seg.offsets.to;
  if (punct.test(piece.trim())) {
    if (words.length > 0) {
      words[words.length - 1].word += piece.trim();
      words[words.length - 1].end = Math.max(words[words.length - 1].end, end);
    }
    continue;
  }
  const startsWord = /^\s/.test(piece) || words.length === 0;
  if (startsWord) {
    words.push({ start, end, word: piece.trim() });
  } else {
    const last = words[words.length - 1];
    last.word += piece.trim();
    last.end = Math.max(last.end, end);
  }
}

const fmt = (ms) => (ms / 1000).toFixed(2).padStart(6, ' ');
const lines = words.map((w) => `${fmt(w.start)} - ${fmt(w.end)}  ${w.word}`);
fs.writeFileSync(txtPath, lines.join('\n') + '\n');
fs.writeFileSync(
  wordsJsonPath,
  JSON.stringify(
    {
      language: raw.result?.language ?? null,
      words: words.map((w) => ({ word: w.word, startFrame: Math.round(w.start * 0.03), endFrame: Math.round(w.end * 0.03), startMs: w.start, endMs: w.end })),
    },
    null,
    2,
  ) + '\n',
);
console.log(`Bahasa terdeteksi: ${raw.result?.language ?? '?'}; ${words.length} kata.`);
