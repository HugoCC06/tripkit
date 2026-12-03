/* Tripkit: one link for the whole group trip. Vanilla JS, no build step. */
(() => {
'use strict';

// ---------- config ----------
const SB = 'https://bqdjhmebjinmastmrktq.supabase.co';
const KEY = 'sb_publishable_38kBa8pLiCnQ95iI2N-D0g_eaAH9y32';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxZGpobWViamlubWFzdG1ya3RxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNDgwODksImV4cCI6MjExMTgyNDA4OX0.adUxLy4ZVbi7wuPCzTyEKFOkIwPI-VbKmBSZGFVSO0M';
const DEMO_ID = 'lisbon-demo';
const POLL_MS = 5000;
const COLORS = ['#1F8A84','#7B61FF','#F2A541','#2E86DE','#E84393','#FF5A3C','#16A085','#8E5A3C','#5F6CAF','#D35400','#2D3436','#00A8C6'];
const GRADS = [
  'linear-gradient(135deg,#FF7A55,#FF5A3C 55%,#F0447A)',
  'linear-gradient(135deg,#137A74,#1F9E94 55%,#5CCDB6)',
  'linear-gradient(135deg,#2E5BFF,#4F7BFF 55%,#62B6F5)',
  'linear-gradient(135deg,#6A4CFF,#9461FF 55%,#E07BC4)',
  'linear-gradient(135deg,#E08A1E,#F2A541 45%,#FF6B45)',
  'linear-gradient(135deg,#1B1F2A,#2F3A52 60%,#55658A)'
];
const EMOJIS = ['🌴','🏔️','🏙️','🏖️','🎉','⛺','🚗','✈️','🎿','🍷','🎶','🧳'];
const CURRENCIES = ['GBP','EUR','USD','CHF','SEK','NOK','DKK','PLN','CZK','HUF','TRY','AUD','CAD','NZD','JPY','THB','MXN','BRL','ZAR','AED','INR'];
const PACK_GROUP = ['Speaker','First aid kit','Playing cards','Sunscreen','Snacks','Adapter plugs','Umbrella','Board game'];
const PACK_ME = ['Passport','Phone charger','Toothbrush','Headphones','Medication','Sunglasses','Swimwear','Wallet / cards'];

// ---------- helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = p => p + '_' + (crypto.randomUUID ? crypto.randomUUID().replace(/-/g,'').slice(0,12) : Math.random().toString(36).slice(2,14));
const LS = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const meKey = id => 'tk_me_' + id;
const initial = n => (String(n || '?').trim()[0] || '?').toUpperCase();
const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseDay = s => { if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; const d = new Date(s + 'T00:00:00'); return isNaN(d) ? null : d; };
const fmtDay = (s, opts = { weekday:'short', day:'numeric', month:'short' }) => { const d = parseDay(s); return d ? d.toLocaleDateString('en-GB', opts) : ''; };

function fmtRange(a, b) {
  const da = parseDay(a), db = parseDay(b);
  if (!da) return '';
  if (!db || a === b) return da.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
  const sameMonth = da.getMonth() === db.getMonth() && da.getFullYear() === db.getFullYear();
  const left = sameMonth ? da.getDate() : da.toLocaleDateString('en-GB', { day:'numeric', month:'short' });
  return `${left}–${db.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })}`;
}
function countdown(a, b) {
  const da = parseDay(a); if (!da) return '';
  const today = parseDay(isoDay(new Date()));
  const db = parseDay(b) || da;
  const days = Math.round((da - today) / 864e5);
  if (days > 1) return `in ${days} days`;
  if (days === 1) return 'tomorrow!';
  if (today <= db) return 'happening now 🎉';
  return 'trip done ✓';
}
function daysBetween(a, b) {
  const da = parseDay(a); if (!da) return [];
  const db = parseDay(b) || da;
  const out = []; const d = new Date(da);
  while (d <= db && out.length < 31) { out.push(isoDay(d)); d.setDate(d.getDate() + 1); }
  return out;
}
function money(cents, cur) {
  try { return new Intl.NumberFormat('en-GB', { style:'currency', currency: cur || 'GBP' }).format((cents || 0) / 100); }
  catch { return ((cents || 0) / 100).toFixed(2) + ' ' + (cur || ''); }
}
function parseAmount(s) {
  const n = parseFloat(String(s).replace(/[^\d.,-]/g, '').replace(',', '.'));
  if (!isFinite(n) || n <= 0 || n > 1e7) return null;
  return Math.round(n * 100);
}
function toast(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied!'); }
  catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Copied!'); } catch { toast('Copy failed: select and copy manually'); } ta.remove(); }
}

// ---------- API ----------
let useAnon = false;
async function rpc(fn, args) {
  const headers = { 'Content-Type': 'application/json', apikey: useAnon ? ANON : KEY };
  if (useAnon) headers.Authorization = 'Bearer ' + ANON;
  const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers, body: JSON.stringify(args) });
  if ((r.status === 401 || r.status === 403) && !useAnon) { useAnon = true; return rpc(fn, args); }
  if (!r.ok) {
    let m = 'Something went wrong. Try again.';
    try { const j = await r.json(); if (j && j.message) m = j.message; } catch {}
    if (/read-only/i.test(m)) m = 'This is a demo trip. Start your own to edit!';
    throw new Error(m);
  }
  const t = await r.text(); return t ? JSON.parse(t) : null;
}

// ---------- state ----------
const S = { id: null, trip: null, tab: 'plan', me: null, open: null, drafts: {}, pending: 0, timer: null, sig: '', dirty: false, readonly: false, justCreated: false, live: true };

function D() {
  const items = (S.trip && S.trip.items) || [];
  const by = k => items.filter(i => i.kind === k).map(i => ({ id: i.id, ...i.data, _c: i.created_at }));
  const members = by('member');
  const mm = Object.fromEntries(members.map(m => [m.id, m]));
  return { members, mm, activities: by('activity'), polls: by('poll'), votes: by('vote'), packs: by('pack'), expenses: by('expense') };
}
const tripData = () => (S.trip && S.trip.data) || {};
const cur = () => tripData().currency || 'GBP';
function av(m, size) {
  if (!m) return `<span class="av" style="background:#c9bfae${size ? `;width:${size}px;height:${size}px;font-size:${Math.round(size*.42)}px` : ''}">?</span>`;
  return `<span class="av" title="${esc(m.name)}" style="background:${esc(m.color || COLORS[0])}${size ? `;width:${size}px;height:${size}px;font-size:${Math.round(size*.42)}px` : ''}">${esc(initial(m.name))}</span>`;
}
const nameOf = (id, mm) => id === S.me ? 'You' : (mm[id] ? mm[id].name : 'Someone');

// ---------- writes (optimistic) ----------
function guard() { if (S.readonly) { toast('This is a demo. Start your own trip to edit!'); return false; } return true; }
async function put(kind, id, data) {
  if (!guard()) return;
  const items = S.trip.items; const ex = items.find(i => i.id === id);
  if (ex) { ex.data = data; ex.kind = kind; } else items.push({ id, kind, data, created_at: new Date().toISOString() });
  render(); S.pending++;
  try { await rpc('upsert_item', { p_trip: S.id, p_id: id, p_kind: kind, p_data: data }); }
  catch (e) { toast(e.message); }
  finally { S.pending--; }
  refresh(true);
}
async function del(id) {
  if (!guard()) return;
  S.trip.items = S.trip.items.filter(i => i.id !== id); render(); S.pending++;
  try { await rpc('delete_item', { p_trip: S.id, p_id: id }); }
  catch (e) { toast(e.message); }
  finally { S.pending--; }
  refresh(true);
}

// ---------- sync ----------
function isTyping() { const a = document.activeElement; return a && $('#trip').contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName); }
async function refresh(force) {
  if (!S.id || S.pending > 0 || (S.refreshing && !force)) return;
  S.refreshing = true;
  try {
    // cheap check first: only download the whole trip when something changed
    if (!force) {
      const v = await rpc('trip_version', { p_id: S.id });
      setLive(true);
      if (v && v === S.ver) return;
      S.ver = v;
    }
    const t = await rpc('get_trip', { p_id: S.id });
    setLive(true);
    if (t && S.pending === 0 && t.id === S.id) {
      const sig = JSON.stringify([t.title, t.data, t.items.map(i => [i.id, i.data])]);
      if (sig !== S.sig) {
        S.sig = sig; S.trip = t; rememberTrip(t);
        if (isTyping()) S.dirty = true; else render();
      }
    }
  } catch { setLive(false); }
  finally { S.refreshing = false; }
}
function setLive(on) { if (S.live === on) return; S.live = on; const el = $('#live'); if (el) { el.className = 'live' + (on ? '' : ' off'); el.lastChild.textContent = on ? ' Live' : ' Offline'; } }
function startPolling() { stopPolling(); S.timer = setInterval(() => { if (!document.hidden) refresh(); }, POLL_MS); }
function stopPolling() { if (S.timer) clearInterval(S.timer); S.timer = null; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.id) refresh(); });
document.addEventListener('focusout', () => { setTimeout(() => { if (S.dirty && !isTyping()) { S.dirty = false; render(); } }, 50); });

function rememberTrip(t) {
  if (!t || t.id === DEMO_ID) return;
  const list = LS.get('tk_trips', []).filter(x => x.id !== t.id);
  list.unshift({ id: t.id, title: t.title, emoji: (t.data && t.data.emoji) || '🧳' });
  LS.set('tk_trips', list.slice(0, 8));
}

// ---------- router ----------
function show(id) { ['landing','create','trip'].forEach(x => $('#' + x).classList.toggle('hidden', x !== id)); }
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'new') { leaveTrip(); return showCreate(); }
  if (parts[0] === 'demo') return openTrip(DEMO_ID, parts[1] || 'plan');
  if (parts[0] === 't' && parts[1]) return openTrip(parts[1], parts[2] || 'plan');
  leaveTrip(); showLanding();
}
function leaveTrip() { stopPolling(); S.ver = null; S.id = null; S.trip = null; S.sig = ''; S.open = null; S.drafts = {}; }
window.addEventListener('hashchange', route);

// ---------- landing ----------
function showLanding() {
  show('landing'); closeModal();
  $('#nav-right').innerHTML = `<a class="btn btn-dark btn-sm" href="#/new">Start a trip</a>`;
  document.title = 'Tripkit: one link for the whole group trip';
  const list = LS.get('tk_trips', []);
  $('#mytrips').innerHTML = list.length ? `<span class="muted small" style="width:100%;font-weight:700">Your trips</span>` + list.map(t => `<a class="mytrip" href="#/t/${esc(t.id)}">${esc(t.emoji)} ${esc(t.title)}</a>`).join('') : '';
  $('#yr').textContent = new Date().getFullYear();
  window.scrollTo(0, 0);
}

// ---------- create ----------
const C = { emoji: '🌴', friends: [] };
function showCreate() {
  show('create'); closeModal();
  $('#nav-right').innerHTML = `<a class="btn btn-ghost btn-sm" href="#/">Back</a>`;
  document.title = 'Start a trip · Tripkit';
  C.friends = [];
  $('#create').innerHTML = `
  <form class="create" id="create-form" autocomplete="off">
    <h1>Start a trip ✈️</h1>
    <p class="sub">30 seconds. You can change everything later.</p>
    <label class="field"><span>Trip name</span><input class="input" name="title" maxlength="80" placeholder="Lisbon Easter, Ski week, Leah's 21st…" required></label>
    <div class="field"><span>Pick an icon</span><div class="emoji-pick" id="emoji-pick">${EMOJIS.map(e => `<button type="button" data-emoji="${e}" class="${e === C.emoji ? 'on' : ''}">${e}</button>`).join('')}</div></div>
    <label class="field"><span>Where to? <span class="muted">(optional)</span></span><input class="input" name="destination" maxlength="80" placeholder="Lisbon, Portugal"></label>
    <div class="row stack">
      <label class="field"><span>From</span><input class="input" type="date" name="start"></label>
      <label class="field"><span>To</span><input class="input" type="date" name="end"></label>
    </div>
    <label class="field"><span>Currency for splitting costs</span><select class="input" name="currency">${CURRENCIES.map(c => `<option ${c === guessCurrency() ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label class="field"><span>Your name</span><input class="input" name="me" maxlength="40" placeholder="Hugo" required></label>
    <div class="field"><span>Who's coming? <span class="muted">(add names, or let them add themselves from the link)</span></span>
      <div class="row"><input class="input" id="friend-in" maxlength="40" placeholder="Type a name, press Enter"><button type="button" class="btn btn-ghost" id="friend-add">Add</button></div>
      <div class="chips" id="friend-chips" style="margin-top:10px"></div>
    </div>
    <button class="btn btn-primary btn-lg" style="width:100%;margin-top:8px" id="create-btn">Create trip & get link</button>
  </form>`;
  const form = $('#create-form');
  const drawChips = () => { $('#friend-chips').innerHTML = C.friends.map((f, i) => `<span class="chip">${esc(f)} <span class="x" data-rm="${i}">✕</span></span>`).join(''); };
  const addFriend = () => { const inp = $('#friend-in'); const v = inp.value.trim(); if (v && C.friends.length < 40 && !C.friends.includes(v)) { C.friends.push(v); drawChips(); } inp.value = ''; inp.focus(); };
  $('#friend-add').onclick = addFriend;
  $('#friend-in').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addFriend(); } });
  $('#friend-chips').onclick = e => { const i = e.target.dataset.rm; if (i != null) { C.friends.splice(+i, 1); drawChips(); } };
  $('#emoji-pick').onclick = e => { const b = e.target.closest('[data-emoji]'); if (!b) return; C.emoji = b.dataset.emoji; [...$('#emoji-pick').children].forEach(x => x.classList.toggle('on', x === b)); };
  form.start.addEventListener('change', () => { if (!form.end.value || form.end.value < form.start.value) form.end.value = form.start.value; });
  form.onsubmit = async e => {
    e.preventDefault();
    const pending = $('#friend-in').value.trim(); if (pending && !C.friends.includes(pending)) C.friends.push(pending);
    const f = Object.fromEntries(new FormData(form));
    if (f.start && f.end && f.end < f.start) { toast('The end date is before the start date'); return; }
    const btn = $('#create-btn'); btn.disabled = true; btn.textContent = 'Creating…';
    try {
      const data = { destination: f.destination.trim(), start: f.start || '', end: f.end || f.start || '', currency: f.currency, emoji: C.emoji, theme: Math.floor(Math.random() * 5) };
      const id = await rpc('create_trip', { p_title: f.title.trim(), p_data: data });
      const meId = uid('m');
      await rpc('upsert_item', { p_trip: id, p_id: meId, p_kind: 'member', p_data: { name: f.me.trim(), color: COLORS[0] } });
      await Promise.all(C.friends.map((n, i) => rpc('upsert_item', { p_trip: id, p_id: uid('m'), p_kind: 'member', p_data: { name: n, color: COLORS[(i + 1) % COLORS.length] } })));
      LS.set(meKey(id), meId);
      S.justCreated = true;
      location.hash = '#/t/' + id;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = 'Create trip & get link'; }
  };
  window.scrollTo(0, 0);
  setTimeout(() => form.title.focus(), 50);
}
function guessCurrency() {
  const l = (navigator.language || 'en-GB');
  if (/GB/.test(l)) return 'GBP';
  if (/US/.test(l)) return 'USD';
  if (/^(es|fr|de|it|pt|nl|fi|el|ga)|-(ES|FR|DE|IT|PT|NL|IE|AT|BE|FI|GR)/.test(l)) return 'EUR';
  return 'GBP';
}

// ---------- trip ----------
async function openTrip(id, tab) {
  S.tab = ['plan','polls','packing','money','people'].includes(tab) ? tab : 'plan';
  show('trip');
  $('#nav-right').innerHTML = `<a class="btn btn-ghost btn-sm" href="#/new">+ New trip</a>`;
  if (S.id === id && S.trip) { render(); window.scrollTo({ top: Math.min(window.scrollY, 260) }); return; }
  leaveTrip(); S.id = id; S.readonly = id === DEMO_ID;
  $('#trip').innerHTML = `<div class="loading"><div><div class="spinner"></div>Loading trip…</div></div>`;
  try {
    const t = await rpc('get_trip', { p_id: id });
    if (S.id !== id) return;
    if (!t) { $('#trip').innerHTML = `<div class="wrap"><div class="card empty" style="margin-top:40px"><span class="big">🧭</span><h2>Trip not found</h2><p>Check the link is complete, or start a new trip.</p><a class="btn btn-primary" href="#/new">Start a trip</a></div></div>`; return; }
    S.trip = t; S.sig = ''; rememberTrip(t);
    S.me = LS.get(meKey(id), null);
    const { members } = D();
    if (S.readonly) S.me = (members[0] || {}).id || null;
    render(); startPolling();
    if (!S.readonly && (!S.me || !members.some(m => m.id === S.me))) whoModal();
    else if (S.justCreated) { S.justCreated = false; shareModal(true); }
  } catch (e) {
    $('#trip').innerHTML = `<div class="wrap"><div class="card empty" style="margin-top:40px"><span class="big">📡</span><h2>Couldn't load the trip</h2><p>${esc(e.message)}</p><button class="btn btn-primary" onclick="location.reload()">Try again</button></div></div>`;
  }
}

function render() {
  if (!S.trip) return;
  const t = S.trip, d = tripData(), X = D();
  document.title = `${t.title} · Tripkit`;
  const me = X.mm[S.me];
  const counts = {
    plan: X.activities.length, polls: X.polls.length,
    packing: X.packs.filter(p => p.shared || p.owner === S.me).length,
    money: X.expenses.length, people: X.members.length
  };
  const tabs = [['plan','🗓️','Plan'],['polls','🗳️','Polls'],['packing','🎒','Packing'],['money','💸','Money'],['people','👥','People']];
  const base = S.readonly ? '#/demo' : '#/t/' + S.id;
  const meta = [d.destination && `📍 ${esc(d.destination)}`, d.start && `🗓️ ${esc(fmtRange(d.start, d.end))}`, d.start && `⏳ ${esc(countdown(d.start, d.end))}`].filter(Boolean);
  const scrollY = window.scrollY;
  $('#trip').innerHTML = `
  <div class="wrap">
    ${S.readonly ? `<div class="card" style="background:#FFF1C9;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:16px 0 0;padding:16px 20px"><b>👀 This is an example trip (read-only).</b><a class="btn btn-primary btn-sm" href="#/new">Start your own, free</a></div>` : ''}
    <header class="trip-head">
      <div class="cover" style="background:${GRADS[(d.theme ?? 0) % GRADS.length]}">
        <div class="cover-deco"></div>
        <div class="em">${esc(d.emoji || '🧳')}</div>
        <h1 data-act="edit-trip" title="Edit trip">${esc(t.title)}</h1>
        <div class="meta">${meta.map(m => `<span>${m}</span>`).join('')}${!d.start && !S.readonly ? `<span data-act="edit-trip" style="cursor:pointer">＋ Add dates</span>` : ''}</div>
        <div class="avs">${X.members.slice(0, 10).map(m => av(m)).join('')}${X.members.length > 10 ? `<span class="av" style="background:rgba(0,0,0,.25)">+${X.members.length - 10}</span>` : ''}</div>
        <div class="actions">
          <button class="btn btn-sm" data-act="share">🔗 Invite</button>
          ${S.readonly ? '' : `<button class="btn btn-sm" data-act="edit-trip">✏️ Edit</button>`}
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap">
        <span id="live" class="live${S.live ? '' : ' off'}"><i></i> ${S.live ? 'Live' : 'Offline'}</span>
        ${me ? `<span class="small muted">You're <b style="color:var(--ink)">${esc(me.name)}</b> · <button class="addlink small" style="padding:0" data-act="switch">not you?</button></span>` : ''}
      </div>
      <nav class="tabs">${tabs.map(([k, ic, label]) => `<a class="tab ${S.tab === k ? 'on' : ''}" href="${base}/${k}">${ic} ${label}${counts[k] ? ` <span class="cnt">${counts[k]}</span>` : ''}</a>`).join('')}</nav>
    </header>
    <section class="panel">${({ plan: planPanel, polls: pollsPanel, packing: packPanel, money: moneyPanel, people: peoplePanel })[S.tab](X)}</section>
    <p class="made">Planned with <a href="#/">Tripkit</a>: free group trip planning. <a href="#/new">Plan your own →</a></p>
  </div>`;
  document.querySelectorAll('#trip [data-draft]').forEach(el => { const v = S.drafts[el.dataset.draft]; if (v != null) el.value = v; });
  window.scrollTo(0, scrollY);
  const af = $('#trip [data-autofocus]'); if (af && !isTyping()) af.focus({ preventScroll: true });
}

// ----- plan -----
function planPanel(X) {
  const d = tripData();
  const days = daysBetween(d.start, d.end);
  const sortT = (a, b) => (a.time || '99').localeCompare(b.time || '99') || String(a._c).localeCompare(String(b._c));
  const dayCard = (day, idx) => {
    const acts = X.activities.filter(a => a.day === day).sort(sortT);
    const key = 'act:' + day;
    return `<div class="card day">
      <div class="card-head"><div class="day-label"><span class="dn">${esc(fmtDay(day, { weekday:'long', day:'numeric', month:'short' }))}</span><span class="muted small">Day ${idx + 1}</span></div></div>
      ${acts.map(a => actRow(a, X)).join('') || `<p class="muted small" style="margin:0">Nothing planned yet.</p>`}
      ${actForm(key, day)}
    </div>`;
  };
  const ideas = X.activities.filter(a => !a.day || !days.includes(a.day)).sort(sortT);
  const hasAny = X.activities.length > 0;
  return `
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">
    ${hasAny ? `<button class="btn btn-ghost btn-sm" data-act="ics">📅 Add to calendar</button><button class="btn btn-ghost btn-sm" data-act="copy-plan">📋 Copy plan for the chat</button>` : ''}
  </div>
  ${days.length ? '' : `<div class="card" style="background:var(--sky)"><b>Tip:</b> add trip dates to get a day-by-day plan. ${S.readonly ? '' : `<button class="addlink" data-act="edit-trip">Add dates →</button>`}</div>`}
  ${days.map(dayCard).join('')}
  <div class="card">
    <div class="card-head"><h3>💡 ${days.length ? 'Ideas, no day yet' : 'Plans & ideas'}</h3></div>
    ${ideas.map(a => actRow(a, X)).join('') || `<p class="muted small" style="margin:0">Dump restaurant tips, things to see and maybes here.</p>`}
    ${actForm('act:none', '')}
  </div>`;
}
function actRow(a, X) {
  const maps = a.place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.place + (tripData().destination ? ', ' + tripData().destination : ''))}` : '';
  const link = a.link && /^https?:\/\//i.test(a.link) ? a.link : '';
  return `<div class="item">
    <span class="time ${a.time ? '' : 'none'}">${esc(a.time || '—')}</span>
    <div class="grow">
      <div class="title">${esc(a.title)}</div>
      <div class="sub">${a.place ? `<a href="${esc(maps)}" target="_blank" rel="noopener">📍 ${esc(a.place)}</a> · ` : ''}${link ? `<a href="${esc(link)}" target="_blank" rel="noopener nofollow">🔗 link</a> · ` : ''}added by ${esc(nameOf(a.by, X.mm))}</div>
    </div>
    ${S.readonly ? '' : `<button class="icon-btn" data-act="del" data-id="${esc(a.id)}" title="Remove">✕</button>`}
  </div>`;
}
function actForm(key, day) {
  if (S.readonly) return '';
  if (S.open !== key) return `<button class="addlink" data-act="open" data-key="${esc(key)}">＋ Add ${day ? 'to this day' : 'an idea'}</button>`;
  return `<form class="inline-add" data-form="activity" data-day="${esc(day)}">
    <input class="input" type="time" name="time" data-draft="${key}:time" style="flex:0 0 120px">
    <input class="input" name="title" placeholder="What? e.g. Dinner at Taberna" maxlength="120" required data-draft="${key}:title" data-autofocus style="flex:2 1 200px">
    <input class="input" name="place" placeholder="Where? (optional)" maxlength="120" data-draft="${key}:place" style="flex:1 1 150px">
    <input class="input" name="link" placeholder="Link (optional)" maxlength="400" data-draft="${key}:link" style="flex:1 1 150px">
    <button class="btn btn-primary btn-sm">Add</button><button type="button" class="btn btn-ghost btn-sm" data-act="close">Cancel</button>
  </form>`;
}

// ----- polls -----
function pollsPanel(X) {
  const polls = [...X.polls].sort((a, b) => String(b._c).localeCompare(String(a._c)));
  const n = S.drafts['poll:n'] || 2;
  const form = S.readonly ? '' : (S.open === 'poll' ? `
    <form class="card" data-form="poll">
      <h3 style="margin-bottom:12px">New poll</h3>
      <label class="field"><span>Question</span><input class="input" name="q" maxlength="140" placeholder="Which weekend works?" required data-draft="poll:q" data-autofocus></label>
      ${Array.from({ length: n }, (_, i) => `<input class="input" name="o${i}" maxlength="80" placeholder="Option ${i + 1}" data-draft="poll:o${i}" style="margin-bottom:8px" ${i < 2 ? 'required' : ''}>`).join('')}
      ${n < 8 ? `<button type="button" class="addlink" data-act="poll-more">＋ Another option</button>` : ''}
      <div style="display:flex;gap:10px;margin-top:10px"><button class="btn btn-primary">Create poll</button><button type="button" class="btn btn-ghost" data-act="close">Cancel</button></div>
    </form>` : `<button class="btn btn-primary" data-act="open" data-key="poll" style="margin-bottom:18px">＋ New poll</button>`);
  if (!polls.length) return form + `<div class="card empty"><span class="big">🗳️</span><b>No polls yet</b><p>Stop the "so what are we doing?" loop. Ask the group, get a clear answer.</p></div>`;
  return form + `<div class="grid2">${polls.map(p => pollCard(p, X)).join('')}</div>`;
}
function pollCard(p, X) {
  const votes = X.votes.filter(v => v.poll === p.id && X.mm[v.member]);
  const total = votes.length;
  const mine = (votes.find(v => v.member === S.me) || {}).choice;
  const counts = Object.fromEntries((p.options || []).map(o => [o.id, votes.filter(v => v.choice === o.id)]));
  const lens = Object.values(counts).map(v => v.length); const max = Math.max(0, ...lens); const uniqueMax = lens.filter(l => l === max).length === 1;
  const waiting = X.members.filter(m => !votes.some(v => v.member === m.id));
  return `<div class="card">
    <div class="card-head" style="align-items:flex-start"><h3>${esc(p.q)}</h3>${S.readonly ? '' : `<button class="icon-btn" data-act="del-poll" data-id="${esc(p.id)}" title="Delete poll">✕</button>`}</div>
    <div class="muted small">by ${esc(nameOf(p.by, X.mm))} · ${total} vote${total === 1 ? '' : 's'}</div>
    ${(p.options || []).map(o => {
      const vs = counts[o.id] || []; const pct = total ? Math.round(vs.length / total * 100) : 0;
      return `<button class="poll-opt ${mine === o.id ? 'mine' : ''}" data-act="vote" data-poll="${esc(p.id)}" data-opt="${esc(o.id)}">
        <span class="fill" style="width:${pct}%"></span><span class="radio"></span>
        <span style="font-weight:700">${esc(o.text)}${vs.length && vs.length === max && uniqueMax && total > 1 ? ' 🏆' : ''}</span>
        <span class="avs" style="margin-top:0">${vs.slice(0, 5).map(v => av(X.mm[v.member])).join('')}</span>
        <span class="pct">${pct}%</span></button>`;
    }).join('')}
    ${waiting.length && total ? `<p class="muted small" style="margin:12px 0 0">Waiting on: ${waiting.map(m => esc(m.id === S.me ? 'you' : m.name)).join(', ')}</p>` : ''}
  </div>`;
}

// ----- packing -----
function packPanel(X) {
  const group = X.packs.filter(p => p.shared).sort((a, b) => String(a._c).localeCompare(String(b._c)));
  const mine = X.packs.filter(p => !p.shared && p.owner === S.me).sort((a, b) => String(a._c).localeCompare(String(b._c)));
  const row = (p, shared) => {
    const who = X.mm[p.who];
    return `<div class="item ${p.done ? 'done' : ''}">
      <span class="check ${p.done ? 'on' : ''}" data-act="pack-done" data-id="${esc(p.id)}">${p.done ? '✓' : ''}</span>
      <div class="grow"><div class="title">${esc(p.text)}</div></div>
      ${shared ? (who ? `<button class="claim taken" style="background:${esc(who.color)}" data-act="claim" data-id="${esc(p.id)}">${esc(p.who === S.me ? 'You' : who.name)}</button>` : `<button class="claim" data-act="claim" data-id="${esc(p.id)}">I'll bring it</button>`) : ''}
      ${S.readonly ? '' : `<button class="icon-btn" data-act="del" data-id="${esc(p.id)}" title="Remove">✕</button>`}
    </div>`;
  };
  const sugg = (list, have, shared) => {
    const left = list.filter(s => !have.some(h => h.text.toLowerCase() === s.toLowerCase())).slice(0, 6);
    return S.readonly || !left.length ? '' : `<div class="chips" style="margin-top:12px">${left.map(s => `<span class="chip" data-act="pack-sugg" data-shared="${shared ? 1 : 0}" data-text="${esc(s)}">＋ ${esc(s)}</span>`).join('')}</div>`;
  };
  const add = (shared) => S.readonly ? '' : `<form class="inline-add" data-form="pack" data-shared="${shared ? 1 : 0}"><input class="input" name="text" maxlength="80" placeholder="${shared ? 'Add a group item…' : 'Add to your list…'}" required data-draft="pack:${shared ? 'g' : 'm'}" style="flex:1"><button class="btn btn-dark btn-sm">Add</button></form>`;
  const claimed = group.filter(g => g.who).length;
  return `<div class="grid2">
    <div class="card"><div class="card-head"><h3>🤝 Group stuff</h3><span class="muted small">${claimed}/${group.length} claimed</span></div>
      <p class="muted small" style="margin:-6px 0 8px">Things only one person needs to bring.</p>
      ${group.map(p => row(p, true)).join('') || ''}${add(true)}${sugg(PACK_GROUP, group, true)}</div>
    <div class="card"><div class="card-head"><h3>🎒 My list</h3><span class="muted small">${mine.filter(m => m.done).length}/${mine.length} packed</span></div>
      <p class="muted small" style="margin:-6px 0 8px">Just for you. Others won't see it in their list.</p>
      ${mine.map(p => row(p, false)).join('')}${add(false)}${sugg(PACK_ME, mine, false)}</div>
  </div>`;
}

// ----- money -----
function splitShares(e, memberIds) {
  const ids = (e.split || []).filter(id => memberIds.has(id));
  if (!ids.length) return {};
  const base = Math.floor(e.amount / ids.length); let rem = e.amount - base * ids.length;
  const out = {}; ids.forEach(id => { out[id] = base + (rem-- > 0 ? 1 : 0); }); return out;
}
function balances(X) {
  const ids = new Set(X.members.map(m => m.id)); const bal = Object.fromEntries(X.members.map(m => [m.id, 0]));
  let spent = 0; const myShare = { v: 0 };
  X.expenses.forEach(e => {
    if (!ids.has(e.paidBy) || !(e.amount > 0)) return;
    const sh = splitShares(e, ids); if (!Object.keys(sh).length) return;
    bal[e.paidBy] += e.amount;
    for (const [id, v] of Object.entries(sh)) { bal[id] -= v; if (!e.settle && id === S.me) myShare.v += v; }
    if (!e.settle) spent += e.amount;
  });
  return { bal, spent, myShare: myShare.v };
}
function transfers(bal) {
  const deb = Object.entries(bal).filter(([, v]) => v < 0).map(([id, v]) => ({ id, v: -v })).sort((a, b) => b.v - a.v);
  const cre = Object.entries(bal).filter(([, v]) => v > 0).map(([id, v]) => ({ id, v })).sort((a, b) => b.v - a.v);
  const out = []; let i = 0, j = 0;
  while (i < deb.length && j < cre.length) {
    const amt = Math.min(deb[i].v, cre[j].v);
    if (amt > 0) out.push({ from: deb[i].id, to: cre[j].id, amount: amt });
    deb[i].v -= amt; cre[j].v -= amt;
    if (deb[i].v === 0) i++; if (cre[j].v === 0) j++;
  }
  return out;
}
function moneyPanel(X) {
  const c = cur(); const { bal, spent, myShare } = balances(X); const tr = transfers(bal);
  const myBal = bal[S.me] || 0;
  const exps = [...X.expenses].sort((a, b) => String(b._c).localeCompare(String(a._c)));
  const allIds = X.members.map(m => m.id);
  const sel = S.drafts['exp:split'] || allIds;
  const form = S.readonly ? '' : (S.open === 'exp' ? `
    <form class="card" data-form="expense">
      <h3 style="margin-bottom:12px">Add a cost</h3>
      <div class="row stack">
        <label class="field" style="flex:2"><span>What for?</span><input class="input" name="title" maxlength="80" placeholder="Airbnb, Dinner, Taxi…" required data-draft="exp:title" data-autofocus></label>
        <label class="field"><span>Amount (${esc(c)})</span><input class="input" name="amount" inputmode="decimal" placeholder="0.00" required data-draft="exp:amount"></label>
      </div>
      <label class="field"><span>Paid by</span><select class="input" name="paidBy" data-draft="exp:paidBy">${X.members.map(m => `<option value="${esc(m.id)}" ${m.id === S.me ? 'selected' : ''}>${esc(m.id === S.me ? m.name + ' (you)' : m.name)}</option>`).join('')}</select></label>
      <div class="field"><span>Split between <button type="button" class="addlink small" data-act="split-all" style="padding:0 0 0 6px">${sel.length === allIds.length ? 'none' : 'everyone'}</button></span>
        <div class="chips">${X.members.map(m => `<span class="chip ${sel.includes(m.id) ? 'on' : ''}" data-act="split-toggle" data-id="${esc(m.id)}">${esc(m.name)}</span>`).join('')}</div></div>
      <div style="display:flex;gap:10px"><button class="btn btn-primary">Add cost</button><button type="button" class="btn btn-ghost" data-act="close">Cancel</button></div>
    </form>` : `<button class="btn btn-primary" data-act="open" data-key="exp" style="margin-bottom:18px">＋ Add a cost</button>`);
  return `
  <div class="money-top">
    <div class="stat"><div class="k">Trip total</div><div class="v">${money(spent, c)}</div></div>
    <div class="stat"><div class="k">Your share</div><div class="v">${money(myShare, c)}</div></div>
    <div class="stat"><div class="k">${myBal >= 0 ? "You're owed" : 'You owe'}</div><div class="v ${myBal > 0 ? 'pos' : myBal < 0 ? 'neg' : ''}">${money(Math.abs(myBal), c)}</div></div>
  </div>
  ${form}
  <div class="grid2">
    <div>
      <div class="card"><div class="card-head"><h3>🤝 Settle up</h3></div>
        ${tr.length ? tr.map(t => `<div class="transfer">${av(X.mm[t.from], 30)}<b>${esc(nameOf(t.from, X.mm))}</b><span class="arrow">pays</span>${av(X.mm[t.to], 30)}<b>${esc(t.to === S.me ? 'you' : (X.mm[t.to] || {}).name)}</b><span class="amt" style="margin-left:auto">${money(t.amount, c)}</span>${S.readonly ? '' : `<button class="btn btn-dark btn-sm" data-act="settle" data-from="${esc(t.from)}" data-to="${esc(t.to)}" data-amt="${t.amount}">Mark paid</button>`}</div>`).join('') + `<button class="addlink small" data-act="copy-settle" style="margin-top:8px">📋 Copy for the group chat</button>`
          : `<p class="muted" style="margin:0">${X.expenses.length ? 'All square! 🎉 Nobody owes anything.' : 'Add costs as you go and Tripkit works out the fewest payments to settle up.'}</p>`}
      </div>
      <div class="card"><div class="card-head"><h3>Balances</h3></div>
        ${X.members.map(m => { const v = bal[m.id] || 0; return `<div class="item">${av(m, 30)}<div class="grow"><div class="title">${esc(m.name)}${m.id === S.me ? ' <span class="muted small">(you)</span>' : ''}</div></div><span class="amt ${v > 0 ? 'pos' : v < 0 ? 'neg' : 'muted'}">${v > 0 ? '+' : v < 0 ? '−' : ''}${money(Math.abs(v), c)}</span></div>`; }).join('')}
      </div>
    </div>
    <div class="card"><div class="card-head"><h3>🧾 All costs</h3><span class="muted small">${exps.length}</span></div>
      ${exps.map(e => e.settle
        ? `<div class="item">${av(X.mm[e.paidBy], 30)}<div class="grow"><div class="title">💸 ${esc(nameOf(e.paidBy, X.mm))} paid ${esc(nameOf((e.split || [])[0], X.mm).replace(/^You$/, 'you'))} back</div><div class="sub">Settlement</div></div><span class="amt pos">${money(e.amount, c)}</span>${S.readonly ? '' : `<button class="icon-btn" data-act="del" data-id="${esc(e.id)}" title="Undo">✕</button>`}</div>`
        : `<div class="item">${av(X.mm[e.paidBy], 30)}<div class="grow"><div class="title">${esc(e.title)}</div><div class="sub">${esc(nameOf(e.paidBy, X.mm))} paid · split ${(e.split || []).length === X.members.length ? 'between everyone' : (e.split || []).length + ' ways'}</div></div><span class="amt">${money(e.amount, c)}</span>${S.readonly ? '' : `<button class="icon-btn" data-act="del" data-id="${esc(e.id)}" title="Remove">✕</button>`}</div>`
      ).join('') || `<p class="muted small" style="margin:0">No costs yet.</p>`}
    </div>
  </div>`;
}

// ----- people -----
function peoplePanel(X) {
  const { bal } = balances(X); const c = cur();
  return `<div class="grid2"><div class="card">
    <div class="card-head"><h3>👥 Who's coming</h3><span class="muted small">${X.members.length}</span></div>
    ${X.members.map(m => `<div class="item">${av(m, 38)}<div class="grow"><div class="title">${esc(m.name)}${m.id === S.me ? ' <span class="muted small">(you)</span>' : ''}</div><div class="sub">${(bal[m.id] || 0) > 0 ? 'is owed ' + money(bal[m.id], c) : (bal[m.id] || 0) < 0 ? 'owes ' + money(-bal[m.id], c) : 'all square'}</div></div>
      ${S.readonly ? '' : `<button class="icon-btn" data-act="rename" data-id="${esc(m.id)}" title="Rename">✏️</button><button class="icon-btn" data-act="del-member" data-id="${esc(m.id)}" title="Remove">✕</button>`}</div>`).join('')}
    ${S.readonly ? '' : `<form class="inline-add" data-form="member"><input class="input" name="name" maxlength="40" placeholder="Add someone…" required data-draft="member" style="flex:1"><button class="btn btn-dark btn-sm">Add</button></form>`}
  </div>
  <div class="card" style="background:var(--ink);color:#fff">
    <h3 style="color:#fff">Get everyone in</h3>
    <p style="color:#c9ccd4">Send the trip link to your group chat. Everyone taps it, picks their name and they're in. No account needed.</p>
    <button class="btn btn-primary" data-act="share">🔗 Share invite link</button>
  </div></div>`;
}

// ---------- modals ----------
function closeModal() { $('#modal-root').innerHTML = ''; }
function modal(html, onMount) {
  $('#modal-root').innerHTML = `<div class="overlay" data-overlay><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const ov = $('#modal-root .overlay');
  ov.addEventListener('click', e => { if (e.target === ov && !ov.dataset.locked) closeModal(); });
  onMount && onMount($('#modal-root .modal'), ov);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const ov = $('#modal-root .overlay'); if (ov && !ov.dataset.locked) closeModal(); } });

function whoModal() {
  const X = D();
  modal(`<h2>Who are you? 👋</h2><p class="muted" style="margin:0">Pick your name for <b>${esc(S.trip.title)}</b>. This is remembered on this device.</p>
    <div class="who-list">${X.members.map(m => `<button class="who" data-who="${esc(m.id)}">${av(m, 36)} ${esc(m.name)}</button>`).join('')}</div>
    <form id="who-new" class="row" autocomplete="off"><input class="input" name="name" maxlength="40" placeholder="${X.members.length ? "I'm not listed: my name is…" : 'Your name'}" required><button class="btn btn-primary">Join</button></form>`,
  (m, ov) => {
    if (!S.me || !X.members.some(x => x.id === S.me)) ov.dataset.locked = '1';
    m.addEventListener('click', e => { const b = e.target.closest('[data-who]'); if (!b) return; S.me = b.dataset.who; LS.set(meKey(S.id), S.me); closeModal(); render(); toast(`Hi ${X.mm[S.me].name}!`); });
    $('#who-new', m).onsubmit = async e => {
      e.preventDefault(); const name = e.target.name.value.trim(); if (!name) return;
      const id = uid('m'); S.me = id; LS.set(meKey(S.id), id); closeModal();
      await put('member', id, { name, color: COLORS[X.members.length % COLORS.length] }); toast(`Welcome, ${name}!`);
    };
  });
}
function tripUrl() { return location.origin + location.pathname + (S.readonly ? '#/demo' : '#/t/' + S.id); }
function shareModal(fresh) {
  const url = tripUrl(); const text = `Join "${S.trip.title}" on Tripkit. The plan, polls and who owes what are all here 👉 ${url}`;
  modal(`<h2>${fresh ? 'Your trip is ready! 🎉' : 'Invite the group'}</h2>
    <p class="muted" style="margin:0">${fresh ? 'Now send this link to the group chat. Anyone with it can view and edit the trip.' : 'Anyone with this link can view and edit the trip.'}</p>
    <div class="share-link"><input class="input" readonly value="${esc(url)}" id="share-url"><button class="btn btn-dark" data-copy>Copy</button></div>
    <div style="display:grid;gap:10px">
      <a class="btn btn-primary" style="background:#25D366;box-shadow:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">Send on WhatsApp</a>
      ${navigator.share ? `<button class="btn btn-ghost" data-native>More sharing options…</button>` : ''}
    </div>
    <div class="acts"><button class="btn btn-ghost btn-sm" data-close>Done</button></div>`,
  m => {
    $('[data-copy]', m).onclick = () => copy(url);
    $('#share-url', m).onclick = e => e.target.select();
    $('[data-close]', m).onclick = closeModal;
    const n = $('[data-native]', m); if (n) n.onclick = () => navigator.share({ title: S.trip.title, text: `Join "${S.trip.title}" on Tripkit`, url }).catch(() => {});
  });
}
function editTripModal() {
  if (!guard()) return;
  const d = tripData(); let emoji = d.emoji || '🧳'; let theme = d.theme ?? 0;
  modal(`<h2>Edit trip</h2>
    <form id="edit-form" autocomplete="off" style="margin-top:14px">
      <label class="field"><span>Name</span><input class="input" name="title" maxlength="80" required value="${esc(S.trip.title)}"></label>
      <div class="field"><span>Icon</span><div class="emoji-pick" id="ep">${EMOJIS.map(e => `<button type="button" data-emoji="${e}" class="${e === emoji ? 'on' : ''}">${e}</button>`).join('')}</div></div>
      <div class="field"><span>Colour</span><div class="emoji-pick" id="tp">${GRADS.map((g, i) => `<button type="button" data-theme="${i}" class="${i === theme ? 'on' : ''}" style="background:${g}"></button>`).join('')}</div></div>
      <label class="field"><span>Where</span><input class="input" name="destination" maxlength="80" value="${esc(d.destination || '')}"></label>
      <div class="row"><label class="field"><span>From</span><input class="input" type="date" name="start" value="${esc(d.start || '')}"></label><label class="field"><span>To</span><input class="input" type="date" name="end" value="${esc(d.end || '')}"></label></div>
      <label class="field"><span>Currency</span><select class="input" name="currency">${CURRENCIES.map(c => `<option ${c === (d.currency || 'GBP') ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      <div class="acts"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Save</button></div>
    </form>`,
  m => {
    $('[data-close]', m).onclick = closeModal;
    $('#ep', m).onclick = e => { const b = e.target.closest('[data-emoji]'); if (!b) return; emoji = b.dataset.emoji; [...$('#ep', m).children].forEach(x => x.classList.toggle('on', x === b)); };
    $('#tp', m).onclick = e => { const b = e.target.closest('[data-theme]'); if (!b) return; theme = +b.dataset.theme; [...$('#tp', m).children].forEach(x => x.classList.toggle('on', x === b)); };
    const f = $('#edit-form', m);
    f.start.addEventListener('change', () => { if (!f.end.value || f.end.value < f.start.value) f.end.value = f.start.value; });
    f.onsubmit = async e => {
      e.preventDefault(); const v = Object.fromEntries(new FormData(f));
      if (v.start && v.end && v.end < v.start) { toast('The end date is before the start date'); return; }
      const data = { ...d, destination: v.destination.trim(), start: v.start, end: v.end || v.start, currency: v.currency, emoji, theme };
      S.trip.title = v.title.trim() || S.trip.title; S.trip.data = data; closeModal(); render(); S.pending++;
      try { await rpc('update_trip', { p_id: S.id, p_title: S.trip.title, p_data: data }); toast('Saved'); } catch (err) { toast(err.message); }
      finally { S.pending--; } refresh(true);
    };
  });
}
function renameModal(id) {
  const m0 = D().mm[id]; if (!m0) return;
  modal(`<h2>Rename</h2><form id="rn" class="row" style="margin-top:14px"><input class="input" name="name" maxlength="40" required value="${esc(m0.name)}"><button class="btn btn-primary">Save</button></form>`,
    m => { const f = $('#rn', m); f.name.select(); f.onsubmit = e => { e.preventDefault(); const name = f.name.value.trim(); if (name) { closeModal(); put('member', id, { ...strip(m0), name }); } }; });
}
const strip = o => { const { id, _c, ...rest } = o; return rest; };

// ---------- exports ----------
function planText() {
  const d = tripData(), X = D(); const days = daysBetween(d.start, d.end);
  const sortT = (a, b) => (a.time || '99').localeCompare(b.time || '99');
  let s = `${d.emoji || '🧳'} ${S.trip.title}${d.destination ? ' · ' + d.destination : ''}\n`;
  days.forEach(day => { const acts = X.activities.filter(a => a.day === day).sort(sortT); if (!acts.length) return; s += `\n*${fmtDay(day, { weekday:'long', day:'numeric', month:'short' })}*\n` + acts.map(a => `${a.time ? a.time + ' ' : '• '}${a.title}${a.place ? ' @ ' + a.place : ''}`).join('\n') + '\n'; });
  const ideas = X.activities.filter(a => !a.day || !days.includes(a.day)); if (ideas.length) s += `\n*Ideas*\n` + ideas.map(a => `• ${a.title}`).join('\n') + '\n';
  return s + `\nFull plan 👉 ${tripUrl()}`;
}
function settleText() {
  const X = D(); const { bal } = balances(X); const c = cur();
  return `💸 Settling up for ${S.trip.title}\n\n` + transfers(bal).map(t => `${(X.mm[t.from] || {}).name} → ${(X.mm[t.to] || {}).name}: ${money(t.amount, c)}`).join('\n') + `\n\nDetails 👉 ${tripUrl()}`;
}
function downloadIcs() {
  const X = D(); const d = tripData();
  const escI = s => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tripkit//EN','CALSCALE:GREGORIAN','X-WR-CALNAME:' + escI(S.trip.title)];
  X.activities.filter(a => parseDay(a.day)).forEach(a => {
    const ymd = a.day.replace(/-/g, '');
    lines.push('BEGIN:VEVENT', 'UID:' + a.id + '@tripkit', 'DTSTAMP:' + stamp);
    if (a.time && /^\d{2}:\d{2}$/.test(a.time)) {
      const [h, mi] = a.time.split(':').map(Number); const end = new Date(2000, 0, 1, h + 1, mi);
      lines.push('DTSTART:' + ymd + 'T' + a.time.replace(':', '') + '00', 'DTEND:' + (h + 1 >= 24 ? ymd + 'T235900' : ymd + 'T' + pad(end.getHours()) + pad(end.getMinutes()) + '00'));
    } else {
      const nx = parseDay(a.day); nx.setDate(nx.getDate() + 1);
      lines.push('DTSTART;VALUE=DATE:' + ymd, 'DTEND;VALUE=DATE:' + isoDay(nx).replace(/-/g, ''));
    }
    lines.push('SUMMARY:' + escI(a.title), 'LOCATION:' + escI([a.place, d.destination].filter(Boolean).join(', ')), 'DESCRIPTION:' + escI((a.link ? a.link + '\n' : '') + 'Trip plan: ' + tripUrl()), 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  if (lines.length < 7) { toast('Add plans to specific days first'); return; }
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (S.trip.title.replace(/[^\w\- ]+/g, '').trim() || 'trip') + '.ics';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------- events ----------
const tripEl = $('#trip');
tripEl.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.draft; if (k) S.drafts[k] = e.target.value; });
tripEl.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, X = D();
  switch (act) {
    case 'share': return shareModal(false);
    case 'edit-trip': return editTripModal();
    case 'switch': return whoModal();
    case 'open': if (!guard()) return; S.open = el.dataset.key; return render();
    case 'close': S.open = null; return render();
    case 'del': return del(el.dataset.id);
    case 'ics': return downloadIcs();
    case 'copy-plan': return copy(planText());
    case 'copy-settle': return copy(settleText());
    case 'poll-more': S.drafts['poll:n'] = Math.min(8, (S.drafts['poll:n'] || 2) + 1); return render();
    case 'del-poll': if (!guard()) return; if (confirm('Delete this poll and its votes?')) { X.votes.filter(v => v.poll === el.dataset.id).forEach(v => del(v.id)); del(el.dataset.id); } return;
    case 'vote': {
      if (!guard()) return; if (!S.me) return whoModal();
      const pid = el.dataset.poll, opt = el.dataset.opt, vid = 'v_' + pid + '_' + S.me;
      const cur = X.votes.find(v => v.id === vid);
      if (cur && cur.choice === opt) return del(vid);
      return put('vote', vid, { poll: pid, member: S.me, choice: opt });
    }
    case 'pack-done': { const p = X.packs.find(x => x.id === el.dataset.id); if (p) put('pack', p.id, { ...strip(p), done: !p.done }); return; }
    case 'claim': {
      const p = X.packs.find(x => x.id === el.dataset.id); if (!p) return;
      if (p.who && p.who !== S.me) { if (!confirm(`${(X.mm[p.who] || {}).name || 'Someone'} is bringing this. Take it over?`)) return; }
      return put('pack', p.id, { ...strip(p), who: p.who === S.me ? null : S.me });
    }
    case 'pack-sugg': { const shared = el.dataset.shared === '1'; return put('pack', uid('p'), { text: el.dataset.text, shared, owner: shared ? null : S.me, who: null, done: false }); }
    case 'split-toggle': {
      const all = X.members.map(m => m.id); const cur = S.drafts['exp:split'] || all;
      S.drafts['exp:split'] = cur.includes(el.dataset.id) ? cur.filter(i => i !== el.dataset.id) : [...cur, el.dataset.id]; return render();
    }
    case 'split-all': { const all = X.members.map(m => m.id); const cur = S.drafts['exp:split'] || all; S.drafts['exp:split'] = cur.length === all.length ? [] : all; return render(); }
    case 'settle': {
      const amt = +el.dataset.amt; const from = X.mm[el.dataset.from], to = X.mm[el.dataset.to];
      if (!confirm(`Mark that ${from.name} paid ${to.name} ${money(amt, cur())}?`)) return;
      return put('expense', uid('e'), { title: 'Settle up', amount: amt, paidBy: el.dataset.from, split: [el.dataset.to], settle: true, by: S.me });
    }
    case 'rename': return renameModal(el.dataset.id);
    case 'del-member': {
      const id = el.dataset.id;
      if (X.expenses.some(x => x.paidBy === id || (x.split || []).includes(id))) { toast('They have costs logged. Remove those first.'); return; }
      if (confirm(`Remove ${(X.mm[id] || {}).name} from the trip?`)) { del(id); if (id === S.me) { S.me = null; LS.set(meKey(S.id), null); } }
      return;
    }
  }
});
tripEl.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
  if (!guard()) return;
  const kind = f.dataset.form; const v = Object.fromEntries(new FormData(f)); const clear = pre => Object.keys(S.drafts).forEach(k => { if (k.startsWith(pre)) delete S.drafts[k]; });
  if (kind === 'activity') {
    const title = (v.title || '').trim(); if (!title) return;
    let link = (v.link || '').trim(); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
    const key = S.open; clear(key + ':');
    put('activity', uid('a'), { day: f.dataset.day || '', time: v.time || '', title, place: (v.place || '').trim(), link, by: S.me });
    setTimeout(() => { const t = $(`#trip form[data-form="activity"] [name="title"]`); t && t.focus(); }, 30);
  } else if (kind === 'poll') {
    const q = (v.q || '').trim(); const opts = Object.keys(v).filter(k => /^o\d+$/.test(k)).map(k => v[k].trim()).filter(Boolean);
    if (!q || opts.length < 2) { toast('Add a question and at least 2 options'); return; }
    clear('poll:'); S.open = null;
    put('poll', uid('q'), { q, options: opts.map((t, i) => ({ id: 'o' + i, text: t })), by: S.me });
  } else if (kind === 'pack') {
    const text = (v.text || '').trim(); if (!text) return; const shared = f.dataset.shared === '1';
    clear('pack:' + (shared ? 'g' : 'm'));
    put('pack', uid('p'), { text, shared, owner: shared ? null : S.me, who: null, done: false });
    setTimeout(() => { const t = $(`#trip form[data-form="pack"][data-shared="${shared ? 1 : 0}"] input`); t && t.focus(); }, 30);
  } else if (kind === 'expense') {
    const amount = parseAmount(v.amount); if (!amount) { toast('Enter a valid amount'); return; }
    const X = D(); const split = (S.drafts['exp:split'] || X.members.map(m => m.id)).filter(id => X.mm[id]);
    if (!split.length) { toast('Pick at least one person to split with'); return; }
    clear('exp:'); S.open = null;
    put('expense', uid('e'), { title: v.title.trim(), amount, paidBy: v.paidBy, split, by: S.me });
    toast('Cost added');
  } else if (kind === 'member') {
    const name = (v.name || '').trim(); if (!name) return; const X = D(); clear('member');
    put('member', uid('m'), { name, color: COLORS[X.members.length % COLORS.length] });
  }
});

// demo link + boot
route();
})();
