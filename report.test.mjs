import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { report, sourceLink } from './report.mjs';
const fixture = JSON.parse(readFileSync(new URL('./example.json', import.meta.url)));
test('counts editorial stages without counting the duplicate as a candidate', () => {
  const result = report(fixture);
  assert.equal(result.observations, 4);
  assert.equal(result.candidates, 3);
  assert.deepEqual(result.counts, {published:1, awaiting_processing:1, text_unavailable:1, duplicate:1});
  assert.equal(result.records[2].source_published_at, null);
  assert.deepEqual(result.unresolved_duplicates, []);
});
test('row order cannot affect the report', () => {
  assert.deepEqual(report([...fixture].reverse()), report(fixture));
});
test('flags missing and chained duplicate references', () => {
  assert.deepEqual(report(fixture.slice(1)).unresolved_duplicates, ['D']);
  assert.deepEqual(report([...fixture, {...fixture[3], id:'E', duplicate_of:'D'}]).unresolved_duplicates, ['E']);
});
test('cleans tracking while retaining meaningful query parameters', () => {
  assert.equal(sourceLink('https://news.example/a?b=1&utm_source=demo#part'), 'https://news.example/a?b=1');
});
test('rejects embedded credentials, unsupported schemes and duplicate IDs', () => {
  assert.throws(() => sourceLink('https://example:example@news.example'));
  assert.throws(() => sourceLink('file:///example'));
  assert.throws(() => report([...fixture, fixture[0]]));
});
