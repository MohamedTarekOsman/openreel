(function () {
  var grid = document.getElementById('grid');
  var chipsEl = document.getElementById('chips');
  var qEl = document.getElementById('q');
  var countEl = document.getElementById('count');
  var emptyEl = document.getElementById('empty');
  var wrap = document.getElementById('player');
  var video = document.getElementById('video');
  var statusEl = document.getElementById('p-status');
  var pTitle = document.getElementById('p-title');
  var pMeta = document.getElementById('p-meta');
  var pBlurb = document.getElementById('p-blurb');
  var pArchive = document.getElementById('p-archive');
  var closeBtn = document.getElementById('close');
  var playerTop = document.querySelector('.player-top');

  var ccBtn = document.createElement('button');
  ccBtn.className = 'cc';
  ccBtn.type = 'button';
  ccBtn.textContent = 'CC';
  ccBtn.title = 'Subtitles on/off';
  ccBtn.setAttribute('aria-pressed', 'false');
  ccBtn.hidden = true;
  if (closeBtn && closeBtn.parentNode) closeBtn.parentNode.insertBefore(ccBtn, closeBtn);

  var films = [];
  var bySlug = {};
  var genre = 'All';
  var query = '';
  var current = null;

  function runtime(m) {
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return r ? h + 'h ' + r + 'm' : h + 'h';
  }

  function card(f) {
    var b = document.createElement('button');
    b.className = 'card';
    b.type = 'button';
    b.setAttribute('aria-label', 'Play ' + f.title);
    b.innerHTML =
      '<div class="thumb"><img loading="lazy" src="' + f.still + '" alt="">' +
      '<div class="playdot"><span></span></div></div>' +
      '<div class="info"><h3>' + f.title + '</h3>' +
      '<p class="meta">' + f.year + ' &middot; ' + runtime(f.minutes) + ' &middot; ' + f.genres.join(', ') + '</p></div>';
    b.addEventListener('click', function () { open(f.slug); });
    return b;
  }

  function matches(f) {
    if (genre !== 'All' && f.genres.indexOf(genre) === -1) return false;
    if (!query) return true;
    var hay = (f.title + ' ' + f.year + ' ' + f.genres.join(' ') + ' ' + f.blurb).toLowerCase();
    return hay.indexOf(query) !== -1;
  }

  function render() {
    var list = films.filter(matches);
    grid.textContent = '';
    list.forEach(function (f) { grid.appendChild(card(f)); });
    emptyEl.hidden = list.length !== 0;
    countEl.textContent = list.length + (list.length === 1 ? ' film' : ' films');
  }

  function renderChips() {
    var set = {};
    films.forEach(function (f) { f.genres.forEach(function (g) { set[g] = true; }); });
    var list = ['All'].concat(Object.keys(set).sort());
    chipsEl.textContent = '';
    list.forEach(function (g) {
      var b = document.createElement('button');
      b.className = 'chip' + (g === genre ? ' on' : '');
      b.type = 'button';
      b.textContent = g;
      b.addEventListener('click', function () {
        genre = g;
        Array.prototype.forEach.call(chipsEl.children, function (c) { c.classList.toggle('on', c.textContent === g); });
        render();
      });
      chipsEl.appendChild(b);
    });
  }

  function setStatus(html) {
    if (!html) { statusEl.hidden = true; statusEl.innerHTML = ''; return; }
    statusEl.hidden = false;
    statusEl.innerHTML = html;
  }

  function open(slug, fromHash) {
    var f = bySlug[slug];
    if (!f) return;
    current = f;
    pTitle.textContent = f.title;
    pMeta.textContent = f.year + ' \u00b7 ' + runtime(f.minutes) + ' \u00b7 ' + f.genres.join(', ');
    pBlurb.textContent = f.blurb;
    pArchive.href = f.archive;
    wrap.hidden = false;
    document.body.style.overflow = 'hidden';
    clearMedia();
    var isIA = (f.archive || '').indexOf('archive.org') > -1;
    pArchive.textContent = f.source === 'youtube' ? 'Open this video on YouTube'
      : isIA ? 'Open this film on the Internet Archive'
      : 'Open this video on its source page';
    if (f.subs) {
      var tr = document.createElement('track');
      tr.kind = 'subtitles'; tr.label = 'English'; tr.srclang = 'en'; tr.src = f.subs;
      video.appendChild(tr);
      ccBtn.hidden = false;
    }
    if (f.source === 'youtube') {
      video.style.display = 'none';
      setStatus('');
      var cover = document.createElement('button');
      cover.type = 'button';
      cover.id = 'ytcover';
      cover.className = 'ytcover';
      cover.style.backgroundImage = 'url("' + f.still + '")';
      cover.setAttribute('aria-label', 'Play ' + f.title);
      cover.innerHTML = '<span class="ytplay" aria-hidden="true"></span><span class="ytnote">Play on YouTube</span>';
      cover.addEventListener('click', function () { playYouTube(f, cover); });
      playerTop.appendChild(cover);
    } else {
      setStatus('Loading the film\u2026');
      video.poster = f.still;
      video.src = f.video;
      video.load();
      var p = video.play();
      if (p && p.catch) { p.catch(function () { /* autoplay blocked: controls are right there */ }); }
    }
    if (!fromHash) { history.replaceState(null, '', '#/f/' + slug); }
    try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); }
  }

  function playYouTube(f, cover) {
    setStatus('Loading the video from YouTube\u2026');
    var ifr = document.createElement('iframe');
    ifr.id = 'ytframe';
    ifr.className = 'ytframe';
    ifr.src = f.video;
    ifr.title = f.title;
    ifr.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    ifr.setAttribute('allowfullscreen', '');
    ifr.addEventListener('load', function () { setStatus(''); });
    playerTop.appendChild(ifr);
    if (cover && cover.parentNode) cover.parentNode.removeChild(cover);
    setTimeout(function () {
      var yt = document.getElementById('ytframe');
      if (yt && !statusEl.hidden) {
        setStatus('YouTube is taking too long here. <a href="' + f.archive + '" target="_blank" rel="noopener">Open the video on YouTube</a>.');
      }
    }, 8000);
  }

  function clearMedia() {
    var yt = document.getElementById('ytframe');
    if (yt) yt.parentNode.removeChild(yt);
    var cv = document.getElementById('ytcover');
    if (cv) cv.parentNode.removeChild(cv);
    video.style.display = '';
    ccBtn.hidden = true;
    ccBtn.classList.remove('on');
    ccBtn.setAttribute('aria-pressed', 'false');
    Array.prototype.slice.call(video.querySelectorAll('track')).forEach(function (t) { t.parentNode.removeChild(t); });
    video.pause();
    video.removeAttribute('src');
    video.load();
  }

  function close() {
    wrap.hidden = true;
    document.body.style.overflow = '';
    clearMedia();
    current = null;
    if (location.hash.indexOf('#/f/') === 0) { history.replaceState(null, '', location.pathname + location.search); }
  }

  video.addEventListener('playing', function () { setStatus(''); });
  video.addEventListener('canplay', function () { setStatus(''); });
  video.addEventListener('error', function () {
    if (!current) return;
    var where = (current.archive || '').indexOf('archive.org') > -1 ? 'the Internet Archive' : 'its source page';
    setStatus('This video would not load here. It may be a slow connection, or the file may be down. <a href="' + current.archive + '" target="_blank" rel="noopener">Open it on ' + where + ' instead</a>.');
  });

  ccBtn.addEventListener('click', function () {
    var t = video.textTracks && video.textTracks[0];
    if (!t) return;
    var on = t.mode !== 'showing';
    t.mode = on ? 'showing' : 'hidden';
    ccBtn.classList.toggle('on', on);
    ccBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });

  closeBtn.addEventListener('click', close);
  wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !wrap.hidden) close();
    if (e.key === '/' && document.activeElement !== qEl && wrap.hidden) { e.preventDefault(); qEl.focus(); }
  });

  qEl.addEventListener('input', function () { query = qEl.value.trim().toLowerCase(); render(); });

  window.addEventListener('hashchange', function () {
    var m = location.hash.match(/^#\/f\/(.+)$/);
    if (m && bySlug[m[1]]) {
      if (!current || current.slug !== m[1]) open(m[1], true);
    } else if (!m && !wrap.hidden) {
      wrap.hidden = true;
      document.body.style.overflow = '';
      video.pause();
      video.removeAttribute('src');
      video.load();
      current = null;
    }
  });

  fetch('films.json')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      films = data;
      films.forEach(function (f) { bySlug[f.slug] = f; });
      renderChips();
      render();
      var m = location.hash.match(/^#\/f\/(.+)$/);
      if (m && bySlug[m[1]]) open(m[1], true);
    })
    .catch(function () {
      countEl.textContent = '';
      emptyEl.hidden = false;
      emptyEl.textContent = 'Could not load the film list.';
    });
})();
