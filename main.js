/* =========================================================
   Affordable Appliance Repair: page interactions
   1. Header shadow + menu highlight while scrolling
   2. "Now serving ___" town rotator in the hero
   3. Cards fade in as you scroll
   4. Service area map (Leaflet + free map tiles)
   5. "Do we come to you?" ZIP / town checker
   ========================================================= */

/* ---------- Towns Rod serves: [latitude, longitude] ---------- */
var TOWNS = {
  'Winston-Salem': [36.0999, -80.2442],
  'Clemmons':      [36.0215, -80.3820],
  'Kernersville':  [36.1199, -80.0737],
  'Lewisville':    [36.0971, -80.4198],
  'Pfafftown':     [36.1640, -80.3770],
  'Rural Hall':    [36.2404, -80.2934],
  'King':          [36.2807, -80.3592],
  'Tobaccoville':  [36.2307, -80.3709],
  'Walkertown':    [36.1754, -80.1531],
  'Germanton':     [36.2626, -80.2309],
  'Bermuda Run':   [36.0057, -80.4220],
  'Advance':       [35.9418, -80.4092],
  'Wallburg':      [36.0101, -80.1395]
};

/* ---------- ZIP codes inside the service area ---------- */
var ZIPS = {
  '27101': 'Winston-Salem', '27103': 'Winston-Salem', '27104': 'Winston-Salem',
  '27105': 'Winston-Salem', '27106': 'Winston-Salem', '27107': 'Winston-Salem',
  '27109': 'Winston-Salem', '27110': 'Winston-Salem', '27127': 'Winston-Salem',
  '27012': 'Clemmons',      '27284': 'Kernersville',  '27023': 'Lewisville',
  '27040': 'Pfafftown',     '27045': 'Rural Hall',    '27021': 'King',
  '27050': 'Tobaccoville',  '27051': 'Walkertown',    '27019': 'Germanton',
  '27006': 'Bermuda Run',   '27373': 'Wallburg'
};

/* ---------- Coverage outline, traced from the Yelp service area map ---------- */
var COVERAGE = [
  [36.3211, -80.4083], [36.3211, -80.3240], [36.2371, -80.1588],
  [36.1557, -80.0147], [36.0468, -80.0147], [35.9450, -80.3351],
  [35.9318, -80.3772], [35.9318, -80.4438], [36.0114, -80.4715],
  [36.2326, -80.5269]
];

var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== 0. Refresh always starts at the top ===== */
(function () {
  // Don't let the browser restore the old scroll position on refresh
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  var isReload = nav && nav.type === 'reload';
  var toTop = function () {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };
  if (isReload) {
    toTop();
    window.addEventListener('load', toTop);
  }

  // In-page links (menu, "See the service map") scroll smoothly
  // without adding #section to the address
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    } else {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  });
})();

/* ===== 1. Header shadow + menu highlight ===== */
(function () {
  var header = document.querySelector('.site-header');
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var links = document.querySelectorAll('.site-nav a');
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('active'); });
      var link = byId[entry.target.id];
      if (link) {
        link.classList.add('active');
        // On phones the menu scrolls sideways; keep the active item in view
        // (scrolls only the menu, never the page)
        var nav = link.parentElement;
        if (nav.scrollWidth > nav.clientWidth) {
          nav.scrollTo({ left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
        }
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  Object.keys(byId).forEach(function (id) {
    var section = document.getElementById(id);
    if (section) observer.observe(section);
  });
})();

/* ===== 2. "Now serving ___" rotator ===== */
(function () {
  var el = document.getElementById('town-rotator');
  if (!el || reduceMotion) return;
  var names = Object.keys(TOWNS);
  var i = 0;


  setInterval(function () {
    el.classList.add('out');
    setTimeout(function () {
      i = (i + 1) % names.length;
      el.textContent = names[i];
      el.classList.remove('out');
    }, 350);
  }, 2200);
})();

/* ===== 3. Fade-in on scroll ===== */
(function () {
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  var items = document.querySelectorAll('.service, .step, .review, .promise, .van-photo, .map-wrap, .area-side');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach(function (el, n) {
    el.classList.add('reveal');
    el.style.transitionDelay = (n % 3) * 80 + 'ms';
    io.observe(el);
  });
})();

/* ===== 4. Service area map ===== */
var coverageMap = null;
var townMarkers = {};

(function () {
  if (typeof L === 'undefined') return; // map library failed to load; the town list still works

  coverageMap = L.map('coverage-map', {
    scrollWheelZoom: false,   // don't hijack page scrolling
    zoomControl: true
  });

  // Free OpenStreetMap tiles. The credit line in the corner is required; keep it.
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(coverageMap);

  var area = L.polygon(COVERAGE, {
    color: '#1d4d24',
    weight: 3,
    fillColor: '#2f7a3a',
    fillOpacity: 0.18,
    dashArray: '8 6',
    lineJoin: 'round'
  }).addTo(coverageMap);

  coverageMap.fitBounds(area.getBounds(), { padding: [24, 24] });

  var pin = function (big) {
    return L.divIcon({
      className: 'town-pin' + (big ? ' town-pin-big' : ''),
      html: '<span></span>',
      iconSize: big ? [22, 22] : [14, 14],
      iconAnchor: big ? [11, 11] : [7, 7]
    });
  };

  Object.keys(TOWNS).forEach(function (name) {
    var m = L.marker(TOWNS[name], { icon: pin(name === 'Winston-Salem'), title: name })
      .addTo(coverageMap)
      .bindPopup('<strong>' + name + '</strong><br>We service here! <a href="tel:+13363456125">Call Rod</a>');
    townMarkers[name] = m;
  });

  // Draw the outline in when the map first scrolls into view
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var path = area.getElement();
    if (path) {
      path.classList.add('area-path');
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) {
          path.classList.add('drawn');
          obs.disconnect();
        }
      }, { threshold: 0.4 }).observe(document.getElementById('coverage-map'));
    }
  }
})();

function showTown(name) {
  document.querySelectorAll('#town-chips button').forEach(function (b) {
    b.classList.toggle('selected', b.getAttribute('data-town') === name);
  });
  if (!coverageMap || !townMarkers[name]) return;
  coverageMap.flyTo(TOWNS[name], 12, { duration: reduceMotion ? 0 : 1.1 });
  setTimeout(function () { townMarkers[name].openPopup(); }, reduceMotion ? 0 : 1100);
}

document.querySelectorAll('#town-chips button').forEach(function (btn) {
  btn.addEventListener('click', function () { showTown(btn.getAttribute('data-town')); });
});

/* ===== 5. ZIP / town checker ===== */
(function () {
  var form = document.getElementById('zip-check');
  var input = document.getElementById('zip-input');
  var out = document.getElementById('zip-result');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q) return;

    var town = null;
    if (/^\d{5}$/.test(q)) {
      town = ZIPS[q] || null;
    } else {
      var key = q.toLowerCase().replace(/[^a-z]/g, '');
      Object.keys(TOWNS).forEach(function (name) {
        if (name.toLowerCase().replace(/[^a-z]/g, '') === key) town = name;
      });
    }

    out.classList.remove('yes', 'maybe');
    if (town) {
      out.innerHTML = '<strong>Good news!</strong> ' + town + ' is in our service area. <a href="tel:+13363456125">Call Rod at (336) 345-6125</a>';
      out.classList.add('yes');
      showTown(town);
    } else {
      out.innerHTML = 'That one may be just outside our usual area, but <a href="tel:+13363456125">give Rod a call</a> and he\'ll let you know.';
      out.classList.add('maybe');
    }
  });
})();

/* ===== Sticky call bar (phones): hidden while the hero call button is visible ===== */
(function () {
  var bar = document.querySelector('.mobile-call');
  var heroCall = document.getElementById('hero-call');
  if (!bar) return;
  if (!heroCall || !('IntersectionObserver' in window)) { bar.classList.add('show'); return; }
  new IntersectionObserver(function (entries) {
    // Show the bar once the hero button has scrolled off the top of the screen
    var e = entries[0];
    bar.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0);
  }).observe(heroCall);
})();

/* ===== Footer year ===== */
document.getElementById('year').textContent = new Date().getFullYear();
