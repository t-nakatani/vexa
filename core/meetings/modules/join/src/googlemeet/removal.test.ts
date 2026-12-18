/**
 * Regression guard: the bot must notice Google Meet's "This meeting has ended" page.
 *
 * When a free account hits the 60-minute group-call limit (or the host ends the call for
 * everyone), Meet replaces the call with a page reading "This meeting has ended" and a
 * "Return to home screen" button. None of googleRemovalIndicators matched that page, so the
 * removal monitor never fired and the bot stayed on it until it was stopped by hand.
 *
 * Fabricated-page test in the style of msteams/removal.test.ts: no browser, no live meeting.
 *
 * Run: npx tsx src/googlemeet/removal.test.ts
 */

import { checkForGoogleRemoval } from './removal';
import { googleRemovalIndicators } from './selectors';

function mockPage(visible: string[]): any {
  return {
    locator: (sel: string) => ({
      first: () => ({
        isVisible: async () => visible.includes(sel),
      }),
    }),
  };
}

let passed = 0, failed = 0;
function check(name: string, actual: boolean, expected: boolean) {
  if (actual === expected) { console.log(`  \x1b[32mPASS\x1b[0m  ${name}`); passed++; }
  else { console.log(`  \x1b[31mFAIL\x1b[0m  ${name} (expected ${expected}, got ${actual})`); failed++; }
}

const ENDED_PAGE = [
  'text="This meeting has ended"',
  'button:has-text("Return to home screen")',
];

(async () => {
  console.log('\n=== Google Meet ended page ===');

  for (const sel of ENDED_PAGE) {
    check(`ended-page selector in googleRemovalIndicators: ${sel}`, googleRemovalIndicators.includes(sel), true);
    check(`ended page (${sel}) visible -> checkForGoogleRemoval = true`, await checkForGoogleRemoval(mockPage([sel])), true);
  }

  check('live call (nothing visible) -> checkForGoogleRemoval = false', await checkForGoogleRemoval(mockPage([])), false);

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
})();
