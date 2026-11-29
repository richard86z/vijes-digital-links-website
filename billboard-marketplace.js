/* Vijes Billboard 2.0 — global directory and live public campaign feed. */
(function () {
  'use strict';

  var FEED_URL = 'https://api-v2.appdeploy.ai/app/vijes-ads-manager-y6cp0s/api/billboard/ads';
  var METRICS_URL = 'https://api-v2.appdeploy.ai/app/vijes-ads-manager-y6cp0s/api/billboard/metrics';

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function youtubeEmbedUrl(value) {
    if (!value) return '';
    try {
      var url = new URL(value);
      var host = url.hostname.toLowerCase().replace('www.', '');
      var parts = url.pathname.split('/').filter(Boolean);
      var id = host === 'youtu.be' ? parts[0] :
        (url.searchParams.get('v') || (['shorts', 'embed'].indexOf(parts[0]) !== -1 ? parts[1] : ''));
      if (['youtube.com', 'm.youtube.com', 'youtu.be'].indexOf(host) === -1 ||
          !/^[A-Za-z0-9_-]{11}$/.test(id || '')) return '';
      return 'https://www.youtube-nocookie.com/embed/' + id;
    } catch (error) {
      return '';
    }
  }

  function sendMetric(campaignId, eventName) {
    if (!campaignId) return;
    fetch(METRICS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ campaignId: campaignId, event: eventName }),
      keepalive: true
    }).catch(function () {
      // A metrics failure must never prevent an advert from being displayed.
    });
  }

  function renderCampaign(ad) {
    var card = element('article', 'billboard-live-card');
    card.setAttribute('data-campaign-id', ad.id || '');

    if (ad.videoUrl && ad.videoType === 'uploaded') {
      var video = element('video', 'billboard-live-video');
      video.src = ad.videoUrl;
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', (ad.advertiser || 'Advertiser') + ' video advert');
      video.style.width = '100%';
      video.style.aspectRatio = '16 / 9';
      video.style.objectFit = 'contain';
      video.style.background = '#071b29';
      card.appendChild(video);
    } else if (ad.videoUrl && ad.videoType === 'youtube') {
      var embedUrl = youtubeEmbedUrl(ad.videoUrl);
      if (embedUrl) {
        var frame = element('iframe', 'billboard-live-video');
        frame.src = embedUrl;
        frame.title = (ad.advertiser || 'Advertiser') + ' YouTube video advert';
        frame.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        frame.setAttribute('allowfullscreen', '');
        frame.setAttribute('loading', 'lazy');
        frame.style.width = '100%';
        frame.style.aspectRatio = '16 / 9';
        frame.style.border = '0';
        frame.style.background = '#071b29';
        card.appendChild(frame);
      }
    }

    if (ad.imageUrl) {
      var image = element('img', 'billboard-live-image');
      image.src = ad.imageUrl;
      image.alt = ad.advertiser ? ad.advertiser + ' advert' : 'Advert image';
      image.loading = 'lazy';
      image.referrerPolicy = 'no-referrer';
      image.addEventListener('error', function () {
        image.remove();
      });
      card.appendChild(image);
    }

    var body = element('div', 'billboard-live-body');
    body.appendChild(element('p', 'billboard-live-kicker', ad.placement || 'FEATURED CAMPAIGN'));
    if (ad.advertiser) body.appendChild(element('p', 'billboard-live-advertiser', ad.advertiser));
    body.appendChild(element('h3', 'billboard-live-headline', ad.headline || 'Featured campaign'));
    if (ad.description) body.appendChild(element('p', 'billboard-live-description', ad.description));

    var details = element('div', 'billboard-live-details');
    [ad.category, ad.targetMarket || ad.country].filter(Boolean).forEach(function (value) {
      details.appendChild(element('span', '', value));
    });
    if (details.childNodes.length) body.appendChild(details);

    if (ad.id) {
      var detailLink = element('a', 'billboard-live-details-link', 'View campaign details →');
      detailLink.href = 'billboard-campaign.html?id=' + encodeURIComponent(ad.id);
      body.appendChild(detailLink);
    }

    if (ad.destinationUrl) {
      var link = element('a', 'billboard-live-action', 'Visit website ↗');
      link.href = ad.destinationUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer sponsored';
      link.addEventListener('click', function () {
        sendMetric(ad.id, 'click');
      });
      body.appendChild(link);
    }

    card.appendChild(body);
    return card;
  }

  function showDiagnostics(container, diagnostics) {
    if (!diagnostics || new URLSearchParams(window.location.search).get('debug') !== '1') return;
    var details = element(
      'p',
      'billboard-feed-status',
      'Feed diagnostics — checked ' + (diagnostics.checkedDate || 'date unavailable') +
      '; records: ' + (diagnostics.totalCampaigns || 0) +
      '; approved: ' + (diagnostics.approvedCampaigns || 0) +
      '; payment verified: ' + (diagnostics.paymentVerifiedCampaigns || 0) +
      '; published/scheduled: ' + (diagnostics.publishedOrScheduledCampaigns || 0) +
      '; within dates: ' + (diagnostics.campaignsWithinDates || 0) +
      '; eligible: ' + (diagnostics.eligibleCampaigns || 0) +
      '; future: ' + (diagnostics.futureCampaigns || 0) +
      '; expired: ' + (diagnostics.expiredCampaigns || 0) +
      '; invalid dates: ' + (diagnostics.invalidDateCampaigns || 0) +
      (diagnostics.hasMore ? '; more records may be available' : '')
    );
    details.setAttribute('aria-live', 'polite');
    container.appendChild(details);
  }

  function loadFeed(container) {
    container.replaceChildren(element('p', 'billboard-feed-status', 'Loading approved campaigns…'));

    fetch(FEED_URL, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-store',
      headers: { 'Accept': 'application/json' }
    })
      .then(function (response) {
        if (!response.ok) throw new Error('The advert feed returned HTTP ' + response.status + '.');
        return response.json();
      })
      .then(function (payload) {
        container.replaceChildren();
        var ads = Array.isArray(payload.ads) ? payload.ads : [];

        if (!ads.length) {
          container.appendChild(element(
            'div',
            'billboard-empty',
            ''
          ));
          var empty = container.firstChild;
          empty.appendChild(element('span', 'empty-symbol', '✦'));
          empty.appendChild(element('p', 'empty-kicker', 'THE BILLBOARD'));
          empty.appendChild(element('h3', '', 'No active campaigns just yet.'));
          empty.appendChild(element('p', '', 'Approved, payment-verified campaigns will appear here during their scheduled dates. Check back soon or enquire about advertising with Vijes.'));
          var enquiry = element('a', '', 'Request an advertising placement →');
          enquiry.href = '#advertise';
          empty.appendChild(enquiry);
          showDiagnostics(container, payload.diagnostics);
          return;
        }

        var grid = element('div', 'billboard-live-grid');
        ads.forEach(function (ad) {
          grid.appendChild(renderCampaign(ad));
        });
        container.appendChild(grid);

        if ('IntersectionObserver' in window) {
          var seen = Object.create(null);
          var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              var id = entry.target.getAttribute('data-campaign-id');
              if (id && !seen[id]) {
                seen[id] = true;
                sendMetric(id, 'impression');
              }
              observer.unobserve(entry.target);
            });
          }, { threshold: 0.35 });
          grid.querySelectorAll('[data-campaign-id]').forEach(function (card) {
            observer.observe(card);
          });
        } else {
          ads.forEach(function (ad) {
            sendMetric(ad.id, 'impression');
          });
        }
        showDiagnostics(container, payload.diagnostics);
      })
      .catch(function (error) {
        container.replaceChildren();
        var message = element(
          'p',
          'billboard-feed-error',
          'We could not load the live campaigns right now. Please try again.'
        );
        container.appendChild(message);
        var retry = element('button', 'billboard-feed-retry', 'Retry loading adverts');
        retry.type = 'button';
        retry.addEventListener('click', function () {
          loadFeed(container);
        });
        container.appendChild(retry);
        if (window.console && console.warn) console.warn('Vijes public Billboard feed:', error);
      });
  }

  function init() {
    var feed = document.querySelector('.billboard-live-feed');
    if (feed) loadFeed(feed);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();