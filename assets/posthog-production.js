/* PostHog disabled at the site owner's request on 2026-12-25.
 * Compatibility stub for cached pages; no tracking, consent UI or network requests.
 */
(function (w) {
  "use strict";
  delete w.__cpdCaptureQueue;
  w.cpdCapture = function () {};
})(window);
