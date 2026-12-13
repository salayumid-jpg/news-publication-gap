import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const stages = ['published', 'awaiting_processing', 'text_unavailable', 'duplicate'];
export function sourceLink(value) {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Expected an HTTP(S) source URL without embedded credentials');
  }
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.href;
}

// A snapshot of editorial events, not a crawler or a time-series counter.
export function report(rows) {
  if (!Array.isArray(rows)) throw new TypeError('Expected an array of observations');
  const records = new Map();
  for (const row of rows) {
    if (!row || typeof row.id !== 'string' || !row.id.trim() ||
        records.has(row.id) || !stages.includes(row.stage)) {
      throw new Error('Each observation needs a unique ID and a supported stage');
    }
    records.set(row.id, { id: row.id, stage: row.stage,
      source_url: sourceLink(row.source_url),
      source_published_at: row.source_published_at ?? null,
      duplicate_of: row.duplicate_of ?? null });
  }
  const counts = Object.fromEntries(stages.map(stage => [stage, 0]));
  const unresolved_duplicates = [];
  for (const row of records.values()) {
    counts[row.stage]++;
    if (row.stage === 'duplicate') {
      const target = records.get(row.duplicate_of);
      if (!target || target.stage === 'duplicate') unresolved_duplicates.push(row.id);
    }
  }
  return { observations: records.size, candidates: records.size - counts.duplicate,
    counts, unresolved_duplicates: unresolved_duplicates.sort(),
    records: [...records.values()].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (!process.argv[2]) throw new Error('Usage: node report.mjs example.json');
    console.log(JSON.stringify(report(JSON.parse(readFileSync(process.argv[2], 'utf8'))), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
