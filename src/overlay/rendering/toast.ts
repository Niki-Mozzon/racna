import { findWatchRule } from '../rules/matching.js';
import { state } from '../state.js';
import { entryClass, entryIcon, escHtml, linkifyHtml, truncate, urlPath } from '../util.js';

// Watch-rule and rate toasts. Multiple toasts stack in the overlay's
// bottom-anchored column (newest nearest the panel), capped at MAX_TOASTS
// including the pinned rate toast (which is never evicted). Each watch toast's
// Entry is held in a per-element WeakMap (toastEntries), so its actions resolve
// the right entry without any single-toast global state, and it keeps working
// even after the entry is cleared from the panel.

import type { Entry } from '../../shared/types.js';

const MAX_TOASTS = 3;

const toastEntries = new WeakMap<Element, Entry>();

type ActionHandler = (btn: HTMLElement) => void;

// Indirection to break a would-be import cycle (toast → actions → toast).
// actions.ts injects the real handler via setToastActionHandler at load time;
// until then clicks are no-ops.
let toastActionHandler: ActionHandler = () => {
  /* set by actions.ts at init */
};

export function setToastActionHandler(fn: ActionHandler): void {
  toastActionHandler = fn;
}

/** Animate a specific toast out (the `.leaving` CSS slides it right and
 *  collapses its height so neighbours glide down), then remove it from the DOM
 *  once the transition has finished. Safe to call twice. */
export function leaveToast(el: HTMLElement): void {
  if (el.classList.contains('leaving')) return;
  el.classList.add('leaving');
  setTimeout(() => {
    el.remove();
  }, 400);
}

/** The entry a watch toast represents. Stored per-element so it survives even
 *  after the entry is cleared from the panel (Clear / clear-on-nav). */
export function getToastEntry(el: Element): Entry | undefined {
  return toastEntries.get(el);
}

/** Enforce the cap: keep at most MAX_TOASTS live toasts, evicting the oldest
 *  non-rate one. The rate toast counts toward the cap but is pinned and never
 *  evicted. Oldest = first in DOM order, since new toasts mount at the bottom. */
function trimToasts(): void {
  if (!state.rootEl) return;
  const live = state.rootEl.querySelectorAll('.racna-toast:not(.leaving)');
  if (live.length <= MAX_TOASTS) return;
  const oldest = state.rootEl.querySelector('.racna-toast:not(.leaving):not(.rate)');
  if (oldest) leaveToast(oldest as HTMLElement);
}

/** Wire click delegation, mount the toast at the bottom of the stack (just above
 *  the rate toast if one is showing, else above the badge/panel), play the enter
 *  animation, and enforce the cap. */
function mountToast(el: HTMLElement): void {
  if (!state.rootEl) return;
  el.addEventListener('click', (ev) => {
    const target = ev.target instanceof Element ? ev.target : null;
    const btn = target?.closest<HTMLElement>('[data-action]');
    if (btn) toastActionHandler(btn);
  });
  const anchor = el.classList.contains('rate')
    ? state.badgeEl
    : (state.rootEl.querySelector('.racna-toast.rate:not(.leaving)') ?? state.badgeEl);
  state.rootEl.insertBefore(el, anchor);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.classList.remove('enter');
    });
  });
  trimToasts();
}

/** Show a toast for a watch-matched entry. Includes the matching rule's note
 *  (if any) as a reminder of why it's being watched. */
export function showToast(e: Entry): void {
  if (!state.rootEl) return;
  const cls = entryClass(e);
  const iconHtml = '<span class="toast-icon">' + entryIcon(e) + '</span>';
  const msgText =
    e.kind === 'network'
      ? (e.method ?? 'REQ') + ' ' + truncate(urlPath(e.url ?? ''), 48)
      : truncate(e.message, 60);
  const rule = findWatchRule(e);
  const note = rule?.note ?? '';
  const noteHtml = note ? '<div class="toast-note">' + linkifyHtml(note) + '</div>' : '';
  const toastEl = document.createElement('div');
  toastEl.className = 'racna-toast enter ' + cls;
  toastEntries.set(toastEl, e);
  toastEl.innerHTML =
    '<div class="toast-body">' +
    iconHtml +
    '<div class="toast-text">' +
    '<span class="toast-msg">' +
    escHtml(msgText) +
    '</span>' +
    noteHtml +
    '</div>' +
    '<div class="toast-actions">' +
    '<button class="pbtn" data-action="view-toast">View</button>' +
    '<button class="pbtn" data-action="edit-rule-from-toast">Rule</button>' +
    '<button class="pbtn pbtn-close" data-action="dismiss-toast">×</button>' +
    '</div>' +
    '</div>';
  mountToast(toastEl);
}

/** Show the one-time "rate it" toast, pinned at the bottom of the stack. Deduped:
 *  if one is already showing, do nothing. */
export function showRateToast(): void {
  if (!state.rootEl) return;
  if (state.rootEl.querySelector('.racna-toast.rate:not(.leaving)')) return;
  const toastEl = document.createElement('div');
  toastEl.className = 'racna-toast rate enter';
  toastEl.innerHTML =
    '<div class="toast-body">' +
    '<span class="toast-icon">★</span>' +
    '<div class="toast-text">' +
    '<span class="toast-msg">Built by one person. If Racna\'s useful, a quick review would mean a lot to me.</span>' +
    '</div>' +
    '<div class="toast-actions">' +
    '<button class="pbtn" data-action="rate-open">Rate it</button>' +
    '<button class="pbtn" data-action="rate-dismiss">Not now</button>' +
    '</div>' +
    '</div>';
  mountToast(toastEl);
}
