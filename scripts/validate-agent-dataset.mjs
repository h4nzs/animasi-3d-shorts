import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dir = join(root, 'docs/agent-dataset');
const requiredFiles = ['README.md', 'lessons.jsonl', 'experiments.md', 'playbook.md', 'qa-checklist.md'];
const categories = new Set(['workflow', 'render', 'camera', 'rig', 'face', 'props', 'environment', 'verify', 'docs', 'copyright', 'hook', 'humor', 'pacing', 'caption', 'voice', 'audio', 'loop', 'format', 'platform', 'localization']);
const severities = new Set(['critical', 'important', 'tip']);
const statuses = new Set(['active', 'superseded']);
const requiredFields = ['id', 'date', 'session', 'category', 'severity', 'status', 'title', 'context', 'cause', 'solution', 'evidence', 'applies_to', 'tags', 'superseded_by'];

const errors = [];
for (const file of requiredFiles) {
  if (!existsSync(join(dir, file))) errors.push(`File hilang: docs/agent-dataset/${file}`);
}

const lines = readFileSync(join(dir, 'lessons.jsonl'), 'utf8').split('\n');
const ids = new Set();
let count = 0;

lines.forEach((raw, index) => {
  const line = raw.trim();
  if (!line) return;
  const lineNo = index + 1;
  let row;
  try {
    row = JSON.parse(line);
  } catch (err) {
    errors.push(`Baris ${lineNo}: JSON tidak valid (${err.message})`);
    return;
  }
  count += 1;
  for (const field of requiredFields) {
    if (!(field in row)) errors.push(`Baris ${lineNo}: field '${field}' tidak ada`);
  }
  if (ids.has(row.id)) errors.push(`Baris ${lineNo}: ID duplikat '${row.id}'`);
  ids.add(row.id);
  if (!/^L-\d{3}$/.test(row.id ?? '')) errors.push(`Baris ${lineNo}: format ID harus L-000`);
  if (!categories.has(row.category)) errors.push(`Baris ${lineNo}: category tidak dikenal '${row.category}'`);
  if (!severities.has(row.severity)) errors.push(`Baris ${lineNo}: severity tidak dikenal '${row.severity}'`);
  if (!statuses.has(row.status)) errors.push(`Baris ${lineNo}: status tidak dikenal '${row.status}'`);
  if (!Array.isArray(row.applies_to) || !Array.isArray(row.tags)) errors.push(`Baris ${lineNo}: applies_to & tags harus array`);
  if (row.status === 'superseded' && !row.superseded_by) errors.push(`Baris ${lineNo}: status superseded butuh superseded_by`);
});

if (errors.length) {
  console.error(`Dataset TIDAK valid (${errors.length} masalah):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}

console.log(`Dataset valid: ${count} pelajaran di docs/agent-dataset/lessons.jsonl`);
