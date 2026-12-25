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

  // PostHog disabled; preserve harmless calls from existing pages.
  window.cpdCapture = function () {};
})(window, document);
