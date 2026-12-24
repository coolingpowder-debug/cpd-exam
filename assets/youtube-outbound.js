(() => {
  document.addEventListener('click', trackYouTubeExit);
  document.addEventListener('auxclick', trackYouTubeExit);

  function trackYouTubeExit(event) {
    if (!event.isTrusted || event.defaultPrevented ||
        (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target?.closest?.('a[href]');
    if (!link || typeof window.gtag !== 'function') return;
    const url = new URL(link.href, location.href);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return;
    const isShortHost = /^(www\.)?youtu\.be$/i.test(url.hostname);
    const isYouTube = /^(?:(?:www|m|music)\.)?youtube\.com$/i.test(url.hostname);
    if (!isShortHost && !isYouTube) return;

    const parts = url.pathname.split('/').filter(Boolean);
    const candidate = isShortHost ? parts[0] :
      parts[0] === 'watch' ? url.searchParams.get('v') :
      /^(shorts|live|embed|v)$/.test(parts[0] || '') ? parts[1] : null;
    const isVideo = /^[\w-]{11}$/.test(candidate || '');
    const isChannel = isYouTube && /^(?:@[^/]+|channel|c|user)$/.test(parts[0] || '');
    if (!isVideo && !isChannel) return;

    const params = {
      landing_page: location.pathname,
      link_url: url.href,
      link_position: link.dataset.position || 'related'
    };
    if (isVideo) params.video_id = candidate;
    const name = isVideo ? 'click_youtube' :
      url.searchParams.get('sub_confirmation') === '1' ? 'click_subscribe' : 'click_youtube_channel';
    window.gtag('event', name, params);
    if (typeof window.cpdCapture === 'function') window.cpdCapture(name, params);
  }
})();
