/* =========================================================
   Affordable Appliance Repair: page interactions
   0. Refresh starts at the top, smooth in-page links
   1. Header shadow + menu highlight
   2. "What's acting up?" appliances
   3. Service area map: the van drives to the town you pick
   4. ZIP / town checker
   5. Phone call bar, footer year
   (The sky and "Open now" scripts are in index.html.
    The road routes the van follows are in routes.js.)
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

/* ===== Tap the van: it honks, flashes its lights, and bounces ===== */
(function () {
  var body = document.querySelector('.van-body');
  var audio = null, timer = 0;

  // The horn is made of two notes played together, so there is no sound file to download
  function beep(at, length) {
    var volume = audio.createGain(), soften = audio.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = 1800;
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(0.12, at + 0.015);
    volume.gain.setValueAtTime(0.12, at + length - 0.04);
    volume.gain.linearRampToValueAtTime(0, at + length);
    soften.connect(volume).connect(audio.destination);
    [415, 520].forEach(function (note) {
      var horn = audio.createOscillator();
      horn.type = 'sawtooth';
      horn.frequency.value = note;
      horn.connect(soften);
      horn.start(at);
      horn.stop(at + length);
    });
  }

  document.getElementById('honk').addEventListener('click', function () {
    if (body.classList.contains('honking')) return;
    body.classList.add('honking');
    clearTimeout(timer);
    timer = setTimeout(function () { body.classList.remove('honking'); }, 720);
    var Sound = window.AudioContext || window.webkitAudioContext;
    if (!Sound) return;
    audio = audio || new Sound();
    audio.resume();
    beep(audio.currentTime + 0.02, 0.17);
    beep(audio.currentTime + 0.3, 0.26);
  });
})();

/* ===== 1. Header shadow + menu highlight ===== */
(function () {
  var header = document.querySelector('.site-header');
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var links = document.querySelectorAll('.site-nav a');
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      links.forEach(function (a) {
        if (a.getAttribute('href') === '#' + entry.target.id) a.classList.toggle('active', entry.isIntersecting);
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(function (a) { seen.observe(document.querySelector(a.getAttribute('href'))); });
})();

/* ===== 2. "What's acting up?" ===== */
(function () {
  var buttons = document.querySelectorAll('.appliance');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      buttons.forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', b === btn); });
      void btn.offsetWidth; // lets the animation replay when the same one is tapped again
      btn.classList.add('on');
      document.getElementById('fix-title').textContent = btn.getAttribute('data-title');
      document.getElementById('fix-text').textContent = btn.getAttribute('data-text');
    });
  });
})();

/* ===== 3. Service area map ===== */
var sendVan = function () {}; // replaced below once the map library has loaded

(function () {
  if (typeof L === 'undefined') return; // map library failed to load; the town list still works

  var names = Object.keys(TOWNS);
  var map = L.map('coverage-map', { scrollWheelZoom: false, zoomSnap: 0.25 }); // don't hijack page scrolling

  // Free OpenStreetMap tiles. The credit line in the corner is required; keep it.
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  var area = L.polygon(COVERAGE, { color: '#1d4d24', weight: 3, fillColor: '#2f7a3a', fillOpacity: 0.16, dashArray: '8 6', interactive: false }).addTo(map);
  map.fitBounds(area.getBounds(), { padding: [12, 12] });

  names.forEach(function (name) {
    L.marker(TOWNS[name], {
      title: name, alt: name,
      icon: L.divIcon({ className: 'town-pin', html: '<span></span>', iconSize: [18, 18] })
    }).addTo(map).on('click', function () { showTown(name); });
  });

  var trail = L.polyline([], { color: '#10181a', weight: 5, opacity: 0.85, lineJoin: 'round', interactive: false }).addTo(map);
  var van = L.marker(TOWNS['Winston-Salem'], {
    interactive: false, keyboard: false, zIndexOffset: 1000,
    icon: L.divIcon({
      className: 'map-van', iconSize: [64, 32], iconAnchor: [32, 32], popupAnchor: [0, -26],
      html: '<svg viewBox="0 0 92 46" aria-hidden="true"><path d="M3 34q0-12 9-14l14-3L40 5q3-2 7-2h36q6 0 6 6v25z" fill="#10181a"/><path d="M6 32q0-9 8-10l14-3L42 7q2-1 5-1h35q4 0 4 4v22z" fill="#f4f7f4"/><path d="M33 18l10-9h8v9z" fill="#10181a"/><path d="M54 18h30v6H54z" fill="#2f7a3a"/><circle cx="21" cy="35" r="8" fill="#10181a"/><circle cx="21" cy="35" r="3.5" fill="#c6d3c9"/><circle cx="71" cy="35" r="8" fill="#10181a"/><circle cx="71" cy="35" r="3.5" fill="#c6d3c9"/></svg>'
    })
  }).addTo(map);
  var popup = L.popup({ offset: [0, -26], autoPan: true, closeButton: false });

  // Roads between two towns, as a list of [latitude, longitude] points
  function route(from, to) {
    var a = names.indexOf(from), b = names.indexOf(to);
    var saved = typeof ROUTES !== 'undefined' && ROUTES[Math.min(a, b) + '-' + Math.max(a, b)];
    if (!saved) return [TOWNS[from], TOWNS[to]];
    var n = saved.split(' '), pts = [];
    for (var i = 0; i < n.length; i += 2) pts.push([n[i] / 1e4, -n[i + 1] / 1e4]);
    if (a > b) pts.reverse();
    return [TOWNS[from]].concat(pts, [TOWNS[to]]);
  }

  var here = 'Winston-Salem';
  var frame = 0;

  function arrive(name) {
    van.setLatLng(TOWNS[name]);
    popup.setLatLng(TOWNS[name]).setContent('<strong>' + name + '</strong><br><a href="tel:+13363456125">Call Now</a>').openOn(map);
  }

  sendVan = function (name) {
    cancelAnimationFrame(frame);
    map.closePopup();
    var pts = route(here, name);
    var moved = here !== name;
    here = name;
    if (!moved) { trail.setLatLngs([]); arrive(name); return; }

    map.fitBounds(L.latLngBounds(pts), { padding: [50, 50], maxZoom: 13, animate: !reduceMotion });
    if (reduceMotion) { trail.setLatLngs(pts); arrive(name); return; }

    // Distance along the route at each point
    var dist = [0];
    for (var i = 1; i < pts.length; i++) dist.push(dist[i - 1] + map.distance(pts[i - 1], pts[i]));
    var total = dist[dist.length - 1];
    var time = Math.min(4200, 1600 + total / 12); // longer trips take a little longer
    var start = null, seg = 1, faceAt = 0;

    frame = requestAnimationFrame(function step(now) {
      if (start === null) start = now + 350; // let the map settle first
      var t = Math.max(0, Math.min(1, (now - start) / time));
      var d = total * (t < 0.5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2);
      while (seg < pts.length - 1 && dist[seg] < d) seg++;
      var len = dist[seg] - dist[seg - 1];
      var f = len ? Math.min(1, (d - dist[seg - 1]) / len) : 1;
      var p = [pts[seg - 1][0] + (pts[seg][0] - pts[seg - 1][0]) * f, pts[seg - 1][1] + (pts[seg][1] - pts[seg - 1][1]) * f];
      van.setLatLng(p);
      trail.setLatLngs(pts.slice(0, seg).concat([p]));

      // Face the way it's heading, looking a little down the road so it doesn't flicker
      if (d >= faceAt) {
        var k = seg;
        while (k < pts.length - 1 && dist[k] < d + total * 0.12) k++;
        van.getElement().classList.toggle('flip', pts[k][1] > p[1]);
        faceAt = d + total * 0.08;
      }
      if (t < 1) frame = requestAnimationFrame(step);
      else arrive(name);
    });
  };
})();

function showTown(name) {
  document.querySelectorAll('#town-chips button').forEach(function (b) {
    b.setAttribute('aria-pressed', b.getAttribute('data-town') === name);
  });
  document.getElementById('zip-result').textContent = 'Yes, Rod comes to ' + name + '.';
  sendVan(name);
}

document.querySelectorAll('#town-chips button').forEach(function (btn) {
  btn.addEventListener('click', function () {
    showTown(btn.getAttribute('data-town'));
    // On phones the map sits below the list, so bring it into view
    var box = document.getElementById('coverage-map');
    if (box.getBoundingClientRect().bottom > window.innerHeight) box.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  });
});

/* ===== 4. ZIP / town checker ===== */
document.getElementById('zip-check').addEventListener('submit', function (e) {
  e.preventDefault();
  var input = document.getElementById('zip-input');
  var q = input.value.trim();
  if (!q) return;
  var key = q.toLowerCase().replace(/[^a-z]/g, '');
  var town = /^\d{5}$/.test(q) ? ZIPS[q] : Object.keys(TOWNS).find(function (name) {
    return name.toLowerCase().replace(/[^a-z]/g, '') === key;
  });
  if (town) { input.blur(); showTown(town); return; }
  document.getElementById('zip-result').innerHTML = 'That may be just outside our usual area, but <a href="tel:+13363456125">give Rod a call</a> and he\'ll let you know.';
});

/* ===== 5. Sticky call bar (phones): hidden while the hero call button is visible ===== */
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
