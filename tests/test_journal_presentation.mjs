import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/index.js';
import { buildJournalViewModel } from '../src/game/journal.js';
test('journal totals all six currently reachable fairies, not legacy or unknown IDs', () => {
  const ids = LEVELS.flatMap(l=>l.sections.map(s=>s.fairy?.id).filter(Boolean));
  assert.equal(ids.length,6);
  assert.equal(buildJournalViewModel(LEVELS,null).fairySummary,'Fairies: 0/6 found · 0 banked');
  assert.equal(buildJournalViewModel(LEVELS,null,0,0,{foundIds:[...ids,'fairy_ccc_plaza'],banked:7}).fairySummary,'Fairies: 6/6 found · 7 banked');
});
test('explicit ridge and trestle speaking lines do not duplicate speaker', () => {
  const cues = LEVELS.flatMap(l=>l.sections.flatMap(s=>s.companions||[]));
  const spoken = cues.filter(c=>c.who==='owl_npc' || /^owl1_(dexter|ember)/.test(c.id));
  assert.equal(spoken.length, 3);
  for (const {line} of spoken) assert.match(line,/^"/);
});
