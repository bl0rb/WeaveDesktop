// The UI modules that need no window. Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answerNotices, answerSpaces } from '../ui/citations.js';
import { answerText, progressText } from '../ui/server-texts.js';

test('progress lines are translated, with the agent\'s name', () => {
  assert.equal(progressText('Anfrage wird geplant'), 'Planning the request');
  assert.equal(progressText('HR wird durchsucht'), 'Searching HR');
  assert.equal(progressText('HR abgeschlossen'), 'HR finished');
});

test('a generated answer is never translated', () => {
  for (const answer of ['Es gibt zwei Schritte.\n\n1. Das Archiv wird durchsucht', 'Das Archiv wird durchsucht', 'Der Umzug ist abgeschlossen', 'Fehler', 'constructor']) {
    assert.equal(answerText(answer), answer);
  }
});

test('fixed replies and notices are translated', () => {
  assert.equal(answerText('Ich habe dazu keine belegten Informationen gefunden.'), 'I found no documented information on this.');
  assert.equal(
    answerText('Ich habe dazu keine belegten Informationen gefunden. Nicht durchsucht, weil kein LLM-Zugang freigegeben ist: Recht, HR. Besitzer können im Portal einen eigenen Zugang eintragen oder den globalen beantragen.'),
    'I found no documented information on this. Not searched because no LLM access is approved: Recht, HR. Owners can enter their own access in the portal or request the global one.',
  );
  assert.equal(
    answerText('Die Frist endet.\n\nFür den Bereich HR liegen keine Ergebnisse vor; die Recherche war unvollständig.'),
    'Die Frist endet.\n\nThere are no results for HR; the research was incomplete.',
  );
  assert.equal(
    answerText('Nicht berücksichtigt, weil eine Antwort höchstens 5 Abschnitte hat: HR, Recht. Frage nach diesen Bereichen einzeln.'),
    'Not included because an answer has at most 5 sections: HR, Recht. Ask about these spaces one at a time.',
  );
});

test('an uncited source names no knowledge space but keeps its notice', () => {
  const sources = [
    { collection: 'allgemein', ref: 1 },
    { collection: 'tier', uncited: true, notice: 'Nur intern' },
  ];
  assert.deepEqual(answerSpaces(sources).map((space) => space.collection), ['allgemein']);
  assert.deepEqual(answerNotices(sources), ['Nur intern']);
});
