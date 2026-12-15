// Weave-Runtime's fixed replies, notices and progress lines in English -- the
// same rules as the web chat (services/chat/src/lib/server-texts.ts).
// Generated answers, texts an admin configured and names stay as they are.

// Not `map[key]`: an answer can be "constructor".
const own = (map, key) => (Object.hasOwn(map, key) ? map[key] : undefined);

/** Replies that are a whole answer. */
const REPLIES = {
  'Ich habe dazu keine belegten Informationen gefunden.': 'I found no documented information on this.',
  'Ich bin mir nicht sicher, worauf sich deine Frage bezieht. Meinst du eines dieser Dokumente?':
    'I am not sure what your question refers to. Do you mean one of these documents?',
  'Zu diesem Thema kann ich keine Auskunft geben.': 'I cannot provide information on this topic.',
  'Diese Art von Anfrage kann ich in dieser Version noch nicht bearbeiten (Dokumentverarbeitung, Aktionen und mehrstufige Anfragen sind für eine spätere Version vorgesehen). Bitte stelle mir stattdessen eine einfache Frage.':
    'I cannot handle this kind of request in this version yet (document processing, actions and multi-step requests are planned for a later version). Please ask me a simple question instead.',
  'Hallo! Für Fragen mit Datensuche oder für Aktionen nutze ich einen Automatisierungs-Workflow -- stell mir dazu gerne eine konkrete Frage oder Aufgabe.':
    'Hello! For questions that need a data search and for actions I use an automation workflow -- just give me a specific question or task.',
  'Deine Collections-Auswahl für diese Anfrage enthält keine Collection, auf die du bei diesem Bot Zugriff hast -- passe deine Auswahl an und versuche es erneut.':
    'Your selection for this request contains no knowledge space you can access with this bot -- adjust it and try again.',
};
const WHICH_DOCUMENT = /^Deine Frage passt zu mehreren Dokumenten: (.+)\. Welches meinst du\?$/;

/** Notices Runtime puts on a line of their own into a generated answer. */
const NOTICES = [
  [/^Für den Bereich (.+) liegen keine Ergebnisse vor; die Recherche war unvollständig\.$/gm, 'There are no results for $1; the research was incomplete.'],
  [/^### Dokumente ohne Wissensbereich$/gm, '### Documents without a knowledge space'],
  [/^Nicht berücksichtigt, weil eine Antwort höchstens (\d+) Abschnitte hat: (.+)\. Frage nach diesen Bereichen einzeln\.$/gm,
    'Not included because an answer has at most $1 sections: $2. Ask about these spaces one at a time.'],
  [/^Für diesen Bereich konnte keine Antwort erzeugt werden\.$/gm, 'No answer could be generated for this space.'],
];
/** Ends a guard's reply, or is all of it. */
const NOT_SEARCHED =
  /(^| )Nicht durchsucht, weil kein LLM-Zugang freigegeben ist: (.+)\. Besitzer können im Portal einen eigenen Zugang eintragen oder den globalen beantragen\.$/;

const PROGRESS = {
  'Anfrage wird geplant': 'Planning the request',
  'Ergebnisse werden zusammengeführt': 'Combining the results',
  'Antwort wird formuliert': 'Writing the answer',
};
const AGENT_PROGRESS = [
  [/^(.+) wird durchsucht$/, 'Searching $1'],
  [/^(.+) abgeschlossen$/, '$1 finished'],
];

const replaceAll = (text, pairs) => pairs.reduce((value, [pattern, target]) => value.replace(pattern, target), text);

/** An answer with Runtime's fixed replies and notices in English. */
export function answerText(text) {
  const notSearched = NOT_SEARCHED.exec(text);
  const reply = notSearched ? text.slice(0, notSearched.index) : text;
  const translated = own(REPLIES, reply.trim())
    ?? replaceAll(reply.replace(WHICH_DOCUMENT, 'Your question matches several documents: $1. Which one do you mean?'), NOTICES);
  if (!notSearched) return translated;
  return `${translated}${notSearched[1]}Not searched because no LLM access is approved: ${notSearched[2]}. Owners can enter their own access in the portal or request the global one.`;
}

/** The message of a `status` event in English. */
export const progressText = (text) => own(PROGRESS, text) ?? replaceAll(text, AGENT_PROGRESS);
