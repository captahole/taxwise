// popup.js — TaxWise Chrome Extension
// Reuses data.js (TAX_RULES, calculateTax, compareTrip, checkHolidays, etc.)
// loaded via <script src="../data.js"> in popup.html

'use strict';

// ── Helpers ──────────────────────────────────────────────────────────────────
function escHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function fmt(n)    { return n.toLocaleString('en-US',{style:'currency',currency:'USD'}); }
function fmtPct(r) { return (r*100).toFixed(3).replace(/\.?0+$/,'') + '%'; }

function confidenceLabel(verified) {
  if (!verified || verified.split('-').length < 2) return { label:'Unverified', cls:'conf-low' };
  var parts  = verified.split('-');
  var d      = new Date(parseInt(parts[0]), parseInt(parts[1])-1, 1);
  var months = (new Date() - d) / (1000*60*60*24*30);
  if (months < 12) return { label:'Verified ' + verified, cls:'conf-high' };
  if (months < 24) return { label:'Check recommended', cls:'conf-med' };
  return { label:'Needs re-verification', cls:'conf-low' };
}

function showToast(msg) {
  var t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(function() { t.classList.remove('show'); }, 2000);
}

// ── Theme ─────────────────────────────────────────────────────────────────────
(function initTheme() {
  var saved = localStorage.getItem('tw-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  document.getElementById('theme-btn').textContent = saved === 'dark' ? '☀️' : '🌙';
})();

function toggleTheme() {
  var cur  = document.documentElement.getAttribute('data-theme');
  var next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('tw-theme', next);
  document.getElementById('theme-btn').textContent = next === 'dark' ? '☀️' : '🌙';
}

// ── Autocomplete ──────────────────────────────────────────────────────────────
function makeAutocomplete(inputId, hiddenId, dropdownId, clearBtnId, onChange) {
  var input    = document.getElementById(inputId);
  var hidden   = document.getElementById(hiddenId);
  var dropdown = document.getElementById(dropdownId);
  var focusIdx = -1;

  function getItems() { return dropdown.querySelectorAll('.ac-item'); }

  function renderDropdown(query) {
    var matches = searchCities(query);
    dropdown.innerHTML = '';
    focusIdx = -1;
    if (!query.trim()) { dropdown.classList.remove('open'); return; }
    if (!matches.length) {
      dropdown.innerHTML = '<div class="ac-empty">No match for "' + escHtml(query) + '"</div>';
      dropdown.classList.add('open');
      return;
    }
    matches.slice(0, 7).forEach(function(c) {
      var div = document.createElement('div');
      div.className = 'ac-item';
      div.dataset.code = c.code;
      div.innerHTML = '<span>' + escHtml(c.city) + ', ' + escHtml(c.state) + '</span>' +
                      '<span class="ac-item-code">' + escHtml(c.code) + '</span>';
      div.addEventListener('mousedown', function(e) { e.preventDefault(); commit(c); });
      dropdown.appendChild(div);
    });
    dropdown.classList.add('open');
  }

  function commit(c) {
    input.value  = c.city + ', ' + c.state + ' (' + c.code + ')';
    hidden.value = c.code;
    input.classList.add('has-value');
    dropdown.classList.remove('open');
    focusIdx = -1;
    updateSteps();
    if (onChange) onChange(c.code);
  }

  function moveFocus(dir) {
    var items = getItems();
    if (!items.length) return;
    items[focusIdx] && items[focusIdx].classList.remove('focused');
    focusIdx = Math.max(0, Math.min(items.length-1, focusIdx+dir));
    items[focusIdx].classList.add('focused');
    items[focusIdx].scrollIntoView({ block:'nearest' });
  }

  input.addEventListener('input', function() {
    hidden.value = '';
    input.classList.remove('has-value');
    renderDropdown(input.value);
  });

  input.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveFocus(1); return; }
    if (e.key === 'ArrowUp')   { e.preventDefault(); moveFocus(-1); return; }
    if (e.key === 'Enter' || e.key === 'Tab') {
      var items  = getItems();
      var target = focusIdx >= 0 && items[focusIdx] ? items[focusIdx] : dropdown.querySelector('.ac-item');
      if (target) { e.preventDefault(); var c = getCityByCode(target.dataset.code); if (c) commit(c); }
    }
    if (e.key === 'Escape') dropdown.classList.remove('open');
  });

  input.addEventListener('focus', function() {
    if (input.value && !hidden.value) renderDropdown(input.value);
  });

  input.addEventListener('blur', function() {
    setTimeout(function() { dropdown.classList.remove('open'); }, 150);
  });

  return {
    setValue: function(code) {
      var c = getCityByCode(code);
      if (c) commit(c);
      else { input.value = ''; hidden.value = ''; input.classList.remove('has-value'); }
    },
    getValue: function() { return hidden.value; },
    clear: function() {
      input.value = ''; hidden.value = '';
      input.classList.remove('has-value');
      dropdown.classList.remove('open');
      updateSteps(); liveCalculate();
    }
  };
}

var acHome = makeAutocomplete('home-input', 'home-code', 'home-drop', 'home-clear', liveCalculate);
var acCur  = makeAutocomplete('cur-input',  'cur-code',  'cur-drop',  'cur-clear',  liveCalculate);

// ── Geolocation ───────────────────────────────────────────────────────────────
function detectLocation() {
  var btn = document.getElementById('geo-btn');
  if (!navigator.geolocation) { showToast('Geolocation not supported.'); return; }
  btn.disabled = true; btn.textContent = '⏳';
  navigator.geolocation.getCurrentPosition(
    function(pos) {
      var code = nearestCity(pos.coords.latitude, pos.coords.longitude);
      if (code) acCur.setValue(code);
      else showToast('No supported city nearby.');
      btn.disabled = false; btn.textContent = '📍';
    },
    function() { showToast('Location access denied.'); btn.disabled = false; btn.textContent = '📍'; },
    { timeout: 8000 }
  );
}

// ── Category ──────────────────────────────────────────────────────────────────
function selectCat(btn) {
  document.querySelectorAll('.cat-chip').forEach(function(b) { b.classList.remove('active'); });
  btn.classList.add('active');
  document.getElementById('category').value = btn.getAttribute('data-val');
  liveCalculate();
}

// ── Price ─────────────────────────────────────────────────────────────────────
function setPrice(val) {
  document.getElementById('price').value = val;
  syncPreset();
  if (navigator.vibrate) navigator.vibrate(6);
  liveCalculate();
}
function onPriceInput() { syncPreset(); updateSteps(); liveCalculate(); }
function syncPreset() {
  var val = parseFloat(document.getElementById('price').value);
  document.querySelectorAll('.preset-btn').forEach(function(b) {
    b.classList.toggle('active', parseInt(b.textContent.replace(/[^0-9]/g,'')) === val);
  });
}

// ── Step hints ────────────────────────────────────────────────────────────────
function updateSteps() {
  var hasHome = !!document.getElementById('home-code').value;
  var hasCur  = !!document.getElementById('cur-code').value;
  var hasPrice= parseFloat(document.getElementById('price').value) > 0;
  var el = document.getElementById('ph-steps');
  if (!el) return;
  el.innerHTML =
    '<div class="ph-step' + (hasHome  ? ' done':'')+'">'+(hasHome  ?'✓':'○')+' Home city</div>'+
    '<div class="ph-step' + (hasCur   ? ' done':'')+'">'+(hasCur   ?'✓':'○')+' Current city</div>'+
    '<div class="ph-step' + (hasPrice ? ' done':'')+'">'+(hasPrice ?'✓':'○')+' Price</div>';
}

// ── Recent ────────────────────────────────────────────────────────────────────
var CAT_LABELS = { clothing:'Clothing', electronics:'Electronics', cosmetics:'Beauty',
  general:'General', alcohol:'Alcohol', groceries:'Groceries', restaurants:'Dining' };

function saveRecent(state) {
  var recent = JSON.parse(localStorage.getItem('tw-recent') || '[]');
  var entry  = { homeCode:state.homeCode, currentCode:state.currentCode,
    category:state.category, price:state.price, ts:Date.now() };
  recent = recent.filter(function(r) {
    return !(r.homeCode===entry.homeCode && r.currentCode===entry.currentCode &&
             r.category===entry.category && r.price===entry.price);
  });
  recent.unshift(entry);
  localStorage.setItem('tw-recent', JSON.stringify(recent.slice(0,3)));
  renderRecent();
}

function renderRecent() {
  var recent = JSON.parse(localStorage.getItem('tw-recent') || '[]');
  var sec  = document.getElementById('recent-section');
  var list = document.getElementById('recent-list');
  if (!recent.length) { sec.style.display = 'none'; return; }
  sec.style.display = 'block';
  list.innerHTML = '';
  recent.forEach(function(r) {
    var home = getCityByCode(r.homeCode);
    var cur  = getCityByCode(r.currentCode);
    if (!home || !cur) return;
    var div = document.createElement('div');
    div.className = 'recent-item';
    div.innerHTML = '<div>' +
      '<div class="recent-label">' + escHtml(cur.city) + ' → ' + escHtml(home.city) + '</div>' +
      '<div class="recent-meta">' + (CAT_LABELS[r.category]||r.category) + ' · ' + fmt(r.price) + '</div>' +
      '</div><span style="color:var(--muted)">›</span>';
    div.onclick = function() {
      acHome.setValue(r.homeCode);
      acCur.setValue(r.currentCode);
      document.getElementById('price').value = r.price;
      document.getElementById('category').value = r.category;
      document.querySelectorAll('.cat-chip').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-val') === r.category);
      });
      syncPreset(); updateSteps(); liveCalculate();
    };
    list.appendChild(div);
  });
}

// ── Share ─────────────────────────────────────────────────────────────────────
var lastCalcState = {};

function shareResult() {
  var s = lastCalcState;
  if (!s.homeCode) { showToast('Run a comparison first.'); return; }
  // Link to the web app with params pre-filled
  var base   = 'https://taxwise.netlify.app/';
  var params = new URLSearchParams({ home:s.homeCode, cur:s.currentCode, cat:s.category, price:s.price });
  var url    = base + '?' + params.toString();
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(url).then(function() { showToast('✅ Link copied!'); });
  } else { showToast(url); }
}

function openWebApp() {
  var s = lastCalcState;
  var base = 'https://taxwise.netlify.app/';
  if (s.homeCode) {
    var params = new URLSearchParams({ home:s.homeCode, cur:s.currentCode, cat:s.category, price:s.price||'' });
    base += '?' + params.toString();
  }
  chrome.tabs.create({ url: base });
}

// ── Calculate ─────────────────────────────────────────────────────────────────
var calcTimer = null;
function liveCalculate() {
  clearTimeout(calcTimer);
  calcTimer = setTimeout(calculate, 280);
}

document.getElementById('price').addEventListener('input', liveCalculate);

function calculate() {
  var homeCode = document.getElementById('home-code').value;
  var curCode  = document.getElementById('cur-code').value;
  var category = document.getElementById('category').value;
  var price    = parseFloat(document.getElementById('price').value);
  updateSteps();

  if (!homeCode || !curCode || !price || price <= 0) {
    document.getElementById('placeholder').style.display = 'block';
    document.getElementById('results-content').style.display = 'none';
    document.getElementById('footer').style.display = 'none';
    return;
  }

  lastCalcState = { homeCode, currentCode: curCode, category, price };
  var data = compareTrip(homeCode, curCode, [], category, price);
  if (!data) return;
  saveRecent(lastCalcState);
  renderResults(data, category, price);
}

// ── Render ────────────────────────────────────────────────────────────────────
function renderResults(data, category, price) {
  var home = data.home, homeTax = data.homeTax, results = data.results;
  var best = results[0];
  var today = new Date();

  // Holiday banners
  var hBanners = document.getElementById('holiday-banners');
  hBanners.innerHTML = '';
  results.forEach(function(r) {
    checkHolidays(r.code, category, today).forEach(function(h) {
      var d = document.createElement('div');
      d.className = 'holiday-banner';
      d.style.marginBottom = '6px';
      d.innerHTML = '<strong>🎉 ' + escHtml(h.label) + '</strong>' + escHtml(h.note);
      hBanners.appendChild(d);
    });
  });

  // Zero-tax callout
  var zeros = results.filter(function(r) { return r.rate === 0; });
  var zBox  = document.getElementById('zero-callout');
  if (zeros.length) {
    var names = zeros.map(function(r) { return r.city; }).join(' & ');
    zBox.innerHTML = '<div class="zero-callout">🎯 No tax on ' +
      (category==='clothing'?'clothing':'this item') + ' in ' + escHtml(names) + '</div>';
  } else { zBox.innerHTML = ''; }

  // Verdict
  var isMeaningful = best.savings > 0.50;
  var isHome       = best.savings < 0;
  var vBox = document.getElementById('verdict-box');
  if (isHome) {
    vBox.innerHTML = '<div class="verdict neutral">' +
      '<div class="verdict-label">Buy at Home</div>' +
      '<div class="verdict-city">' + escHtml(home.city) + '</div>' +
      '<div class="verdict-savings">Lowest tax on your trip</div></div>';
  } else if (!isMeaningful) {
    vBox.innerHTML = '<div class="verdict neutral">' +
      '<div class="verdict-label">No Meaningful Difference</div>' +
      '<div class="verdict-city">' + escHtml(best.city) + '</div>' +
      '<div class="verdict-savings">Max savings: ' + fmt(Math.max.apply(null,results.map(function(r){return r.savings;}))) + '</div></div>';
  } else {
    vBox.innerHTML = '<div class="verdict best">' +
      '<div class="verdict-label">✓ Buy it in</div>' +
      '<div class="verdict-city">' + escHtml(best.city) + '</div>' +
      '<div class="verdict-savings">Save ' + fmt(best.savings) + ' vs. home</div></div>';
  }

  // City rows
  var cityList = document.getElementById('city-list');
  cityList.innerHTML = '';

  function makeRow(cityName, state, taxInfo, isHome, isBest, savings, cityCode) {
    var taxClass = taxInfo.tax === 0 ? 'zero' : taxInfo.tax < price*0.05 ? 'low' : '';
    var badge    = isHome ? '<span class="badge badge-home">Home</span>'
                 : isBest ? '<span class="badge badge-best">Best</span>' : '';
    var hols   = cityCode ? checkHolidays(cityCode, category, today) : [];
    var hBadge = hols.length ? '<span class="badge badge-holiday">🎉 Holiday</span>' : '';
    var savLine = '';
    if (!isHome && savings !== undefined) {
      var col = savings > 0 ? 'var(--green)' : 'var(--danger)';
      var lbl = savings > 0 ? '↓ Save ' : '↑ Pay extra ';
      savLine = '<div class="result-savings" style="color:'+col+'">' + lbl + fmt(Math.abs(savings)) + ' vs. home</div>';
    }
    var conf    = confidenceLabel(taxInfo.verified);
    var rateStr = taxInfo.rate > 0 ? 'Rate: ' + fmtPct(taxInfo.rate) + ' · ' : '';
    var confHtml= '<span class="'+conf.cls+'">'+conf.label+'</span>';
    var srcHtml = taxInfo.source
      ? ' <a class="source-link" href="'+escHtml(taxInfo.source)+'" target="_blank" rel="noopener">Source</a>'
      : '';
    return '<div class="result-header">' +
      '<span class="result-name">' + escHtml(cityName) + ', ' + escHtml(state) + badge + hBadge + '</span>' +
      '<span class="result-tax '+taxClass+'">' + fmt(taxInfo.tax) + '</span></div>' +
      savLine +
      '<div class="result-detail">' + rateStr + confHtml + srcHtml + '</div>';
  }

  var homeDiv = document.createElement('div');
  homeDiv.className = 'result-row home-row';
  homeDiv.innerHTML = makeRow(home.city, home.state, homeTax, true, false, undefined, home.code);
  cityList.appendChild(homeDiv);

  results.forEach(function(r, i) {
    var div = document.createElement('div');
    div.className = 'result-row' + (i===0 && isMeaningful ? ' winner' : '');
    div.innerHTML = makeRow(r.city, r.state,
      { tax:r.tax, rate:r.rate, note:r.note, source:r.source, verified:r.verified },
      false, i===0 && isMeaningful, r.savings, r.code);
    cityList.appendChild(div);
  });

  document.getElementById('placeholder').style.display = 'none';
  document.getElementById('results-content').style.display = 'block';
  document.getElementById('footer').style.display = 'flex';
}

// ── Init ──────────────────────────────────────────────────────────────────────
updateSteps();
renderRecent();
