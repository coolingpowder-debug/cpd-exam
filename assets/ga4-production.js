// Only the public exam site may send data to the production GA4 property.
(function (window, document) {
  var location = window.location;
  if (location.protocol !== 'https:' ||
      location.hostname !== 'coolingpowder-debug.github.io' ||
      (location.pathname !== '/cpd-exam' && !location.pathname.startsWith('/cpd-exam/'))) return;

  var id = 'G-CBEGKE8QFW';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: true });

  var tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(tag);

  // Supplemental event analytics is loaded independently; it cannot block the exam.
  window.__cpdCaptureQueue = [];
  window.cpdCapture = function (name, params) {
    try {
      if (window.localStorage.getItem('cpd_posthog_consent_v1') !== 'allow' ||
          window.navigator.globalPrivacyControl === true || window.navigator.doNotTrack === '1' ||
          window.doNotTrack === '1') return;
    } catch (_) { return; }
    if (window.__cpdCaptureQueue.length < 16) {
      params = params || {};
      window.__cpdCaptureQueue.push([name, { exam_type:params.exam_type, set_no:params.set_no, video_id:params.video_id }]);
    }
  };
  var supplemental = document.createElement('script');
  supplemental.async = true;
  supplemental.src = new URL('posthog-production.js', document.currentScript.src).href;
  supplemental.onerror = function () {
    delete window.__cpdCaptureQueue;
    window.cpdCapture = function () {};
  };
  document.head.appendChild(supplemental);
})(window, document);
