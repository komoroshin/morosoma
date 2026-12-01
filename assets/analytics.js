// MoroSoma analytics — GoatCounter custom events v2
// Privacy-first: no cookies, no PII, no session recordings.
// Events are tracked as goatcounter.count({path: 'name', event: true})
// and inherit the session's referrer/UTM campaign automatically.

(function() {
  'use strict';

  function track(name) {
    if (typeof goatcounter !== 'undefined' && goatcounter.count) {
      goatcounter.count({path: name, event: true});
    }
  }

  // ===== 1. SCROLL DEPTH (once per threshold) =====
  (function() {
    var fired = {};
    var thresholds = [25, 50, 75, 90];

    function checkScroll() {
      var pct = (window.scrollY + window.innerHeight) / document.body.scrollHeight * 100;
      thresholds.forEach(function(t) {
        if (!fired[t] && pct >= t) {
          fired[t] = true;
          track('scroll_' + t);
        }
      });
      // If all thresholds fired, remove listener
      if (thresholds.every(function(t) { return fired[t]; })) {
        window.removeEventListener('scroll', onScroll);
      }
    }

    var onScroll = function() { checkScroll(); };
    checkScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
  })();

  // ===== 2. ENGAGED TIME (active tab only) =====
  (function() {
    var activeMs = 0;
    var thresholds = [30, 120, 300]; // seconds
    var fired = {};
    var lastTick = Date.now();
    var hidden = document.hidden;

    function tick() {
      var now = Date.now();
      if (!hidden) {
        activeMs += (now - lastTick);
        thresholds.forEach(function(t) {
          if (!fired[t] && activeMs >= t * 1000) {
            fired[t] = true;
            track('engaged_' + t + 's');
          }
        });
      }
      lastTick = now;
      // Stop if all fired
      if (!thresholds.every(function(t) { return fired[t]; })) {
        setTimeout(tick, 1000);
      }
    }

    document.addEventListener('visibilitychange', function() {
      if (document.hidden) {
        // Flush current interval before pausing
        var now = Date.now();
        if (!hidden) activeMs += (now - lastTick);
        lastTick = now;
        hidden = true;
      } else {
        lastTick = Date.now();
        hidden = false;
      }
    });

    setTimeout(tick, 1000);
  })();

  // ===== 3. AUDIO PLAYER =====
  (function() {
    var audio = document.getElementById('audio');
    if (!audio) return;

    var playFired = false, p25 = false, p50 = false, p90 = false;

    audio.addEventListener('play', function() {
      if (!playFired) { playFired = true; track('audio_play'); }
    });

    audio.addEventListener('timeupdate', function() {
      if (!audio.duration) return;
      var pct = audio.currentTime / audio.duration * 100;
      if (!p25 && pct >= 25) { p25 = true; track('audio_25pct'); }
      if (!p50 && pct >= 50) { p50 = true; track('audio_50pct'); }
      if (!p90 && pct >= 90) { p90 = true; track('audio_90pct'); }
    });
  })();

  // ===== 4. CONTENT NAVIGATION =====
  document.addEventListener('click', function(e) {
    var a = e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';

    // Course details
    if (href === '#course' || href.endsWith('/#course')) {
      track('course_details_click');
    }

    // Stories
    if (href === 'stories/' || href.endsWith('/stories/') || href === '/stories' || href === '#stories') {
      track('stories_open');
    }

    // Manifesto
    if (href === 'manifesto/' || href.endsWith('/manifesto/') || href === '/manifesto') {
      track('manifesto_open');
    }

    // ---- Commercial events ----
    // Individual booking (Telegram link with "индивидуальное" or "записаться")
    if (href.includes('t.me/kmoroshin') && (href.includes('индивидуальное') || href.includes('записаться'))) {
      track('individual_booking_click');
    }

    // Course purchase (Telegram link with "приобрести" or "миникурс")
    if (href.includes('t.me/kmoroshin') && (href.includes('приобрести') || href.includes('миникурс'))) {
      track('course_purchase_click');
    }

    // General Telegram contact (bare link, no specific intent params)
    if ((href === 'https://t.me/kmoroshin' || href === 'https://t.me/kmoroshin/')) {
      track('telegram_contact_click');
    }
  });

})();
