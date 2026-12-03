/** The example questions on the Ask tab; also the first batch of the step 4.8 run (ai/serve/tools/lan-batch.ts). */
export const EXAMPLES = [
  'Why did the project stay with wide ranges instead of re-centering them?',
  'When did real capital first go into a position?',
  'What did the morning report of 21 August say about the hysteresis rule?',
];

/**
 * Questions a link may put in the Ask input, by a fixed id (`/assistant/?example=holding`, the Live page's call to
 * action). Only these ids are read, so a link cannot place its own text there; the question is filled in, never sent.
 */
export const LINKED_EXAMPLES: Record<string, string> = {
  holding: 'Why did the strategy not beat simply holding the tokens?',
};

/** The linked question for a query string, or '' when it names none (or an unknown id). */
export function linkedExample(search: string): string {
  const id = new URLSearchParams(search).get('example') ?? '';
  return Object.prototype.hasOwnProperty.call(LINKED_EXAMPLES, id) ? LINKED_EXAMPLES[id] : '';
}
