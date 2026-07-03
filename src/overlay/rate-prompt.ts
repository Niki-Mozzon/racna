// A private, one-time "rate Racna" nudge. Nothing here leaves the browser: the
// score is a local tally, so this is not telemetry. It only counts deliberate,
// value-signalling actions (opening an error, copying, exporting), never passive
// error volume, so the prompt is earned rather than spammed. Once the user rates
// it never appears again; if they dismiss or ignore it the score resets and it
// can surface again after enough further use.

import { showRateToast } from './rendering/toast.js';

/** Chrome Web Store reviews tab, opened when the user clicks "Rate it". */
export const REVIEW_URL =
  'https://chromewebstore.google.com/detail/racna/ndnmoojoigohopagkggbjmdinlambgfg/reviews';

const SCORE_KEY = 'rateScore'; // running tally; storage.local, since it's written often
const DONE_KEY = 'ratePromptDone'; // set once the user rates; storage.sync, so it carries across devices
const THRESHOLD = 30; // points required before the prompt shows
// Points per action, weighted by how strongly each signals real value.
const WEIGHTS = {
  openModal: 1,
  copyAll: 3,
  export: 5,
} as const;

export type RateAction = keyof typeof WEIGHTS;

/**
 * Add `action`'s points to the running score; once it crosses THRESHOLD, reset
 * the score and show the prompt. Does nothing once the user has already rated.
 * Fire-and-forget: any storage error is swallowed so a missed count can never
 * break the UI.
 */
export async function recordRateAction(action: RateAction) {
  try {
    const r = await chrome.storage.sync.get({ [DONE_KEY]: false });
    const rateDone = r[DONE_KEY] === true;
    if (rateDone) {
      return;
    } else {
      const scoreRes = await chrome.storage.local.get({ [SCORE_KEY]: 0 });
      let score = Number(scoreRes[SCORE_KEY]);
      score += WEIGHTS[action];
      if (score >= THRESHOLD) {
        await chrome.storage.local.set({ [SCORE_KEY]: 0 });
        showRateToast();
      } else {
        await chrome.storage.local.set({ [SCORE_KEY]: score });
      }
    }
  } catch {
    /* ignore storage failures */
  }
}

/** Mark the prompt as done so it never shows again (called when the user clicks
 *  "Rate it"). Kept here so DONE_KEY stays private to this module. */
export function markRated(): void {
  try {
    void chrome.storage.sync.set({ [DONE_KEY]: true });
  } catch {
    /* ignore storage failures */
  }
}
