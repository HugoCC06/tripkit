/* Tripkit: one link for the whole group trip. Plain JS, no build step. */
(() => {
'use strict';

// ---------- config ----------
const SB = 'https://bqdjhmebjinmastmrktq.supabase.co';
const KEY = 'sb_publishable_38kBa8pLiCnQ95iI2N-D0g_eaAH9y32';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxZGpobWViamlubWFzdG1ya3RxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNDgwODksImV4cCI6MjExMTgyNDA4OX0.adUxLy4ZVbi7wuPCzTyEKFOkIwPI-VbKmBSZGFVSO0M';
const DEMO_ID = 'lisbon-demo';
const POLL_MS = 5000;
const AV_COLORS = ['#2F6F5E','#6A55C9','#C98A2E','#2E6FB7','#B9457A','#D0543A','#3E8E8A','#7A5A3E','#5866A8','#A8552B','#4A4F5C','#2B8FB0'];
const COVERS = ['#FF5A3C','#16181D','#2F5BDB','#1E7A57','#6B3FA0','#B4875A'];
const CURRENCIES = ['GBP','EUR','USD','CHF','SEK','NOK','DKK','PLN','CZK','HUF','TRY','AUD','CAD','NZD','JPY','THB','MXN','BRL','ZAR','AED','INR'];
const PACK_GROUP = ['Speaker','First aid kit','Playing cards','Sunscreen','Snacks','Adapter plugs','Umbrella','Board game'];
const PACK_ME = ['Passport','Phone charger','Toothbrush','Headphones','Medication','Sunglasses','Swimwear','Bank card'];
const TABS = [['plan','Plan','calendar'],['polls','Polls','poll'],['packing','Packing','bag'],['money','Costs','receipt'],['people','People','users']];

// ---------- icons ----------
const ICONS = {
  calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M16 3v4M8 3v4M3.5 10h17"/>',
  poll:'<path d="M5 20V12M12 20V5M19 20v-6"/>',
  bag:'<rect x="4.5" y="7.5" width="15" height="13" rx="2.5"/><path d="M9 7.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2.5M9 11.5v5M15 11.5v5"/>',
  receipt:'<path d="M6 3.5h12v17l-2.5-1.5-2 1.5-1.5-1.5-1.5 1.5-2-1.5L6 20.5z"/><path d="M9 8.5h6M9 12h6M9 15.5h3"/>',
  users:'<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.7-3.4 3.3-5.5 6.5-5.5s5.8 2.1 6.5 5.5"/><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M18 14.9c1.8.8 3 2.5 3.5 5.1"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  x:'<path d="M7 7l10 10M17 7L7 17"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
  pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  copy:'<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
  ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18h2"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  swap:'<path d="M7 16H3m0 0l3-3m-3 3l3 3M17 8h4m0 0l-3-3m3 3l-3 3M3 8h11M21 16H10"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

// ---------- helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = p => p + '_' + (crypto.randomUUID ? crypto.randomUUID().replace(/-/g,'').slice(0,12) : Math.random().toString(36).slice(2,14));
const LS = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const authKey = id => 'tk_auth_' + id;
const RO = () => S.readonly || !S.token;
const initial = n => (String(n || '?').trim()[0] || '?').toUpperCase();
const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseDay = s => { if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; const d = new Date(s + 'T00:00:00'); return isNaN(d) ? null : d; };
const fmtDay = (s, o = { weekday:'short', day:'numeric', month:'short' }) => { const d = parseDay(s); return d ? d.toLocaleDateString('en-GB', o) : ''; };
function fmtRange(a, b) {
  const da = parseDay(a), db = parseDay(b);
  if (!da) return '';
  if (!db || a === b) return da.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
  const same = da.getMonth() === db.getMonth() && da.getFullYear() === db.getFullYear();
  const left = same ? da.getDate() : da.toLocaleDateString('en-GB', { day:'numeric', month:'short' });
  return `${left}–${db.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })}`;
}
function countdown(a, b) {
  const da = parseDay(a); if (!da) return '';
  const today = parseDay(isoDay(new Date())); const db = parseDay(b) || da;
  const days = Math.round((da - today) / 864e5);
  if (days > 1) return `In ${days} days`;
  if (days === 1) return 'Tomorrow';
  if (today <= db) return 'Happening now';
  return 'Finished';
}
function daysBetween(a, b) {
  const da = parseDay(a); if (!da) return [];
  const db = parseDay(b) || da; const out = []; const d = new Date(da);
  while (d <= db && out.length < 31) { out.push(isoDay(d)); d.setDate(d.getDate() + 1); }
  return out;
}
function money(c, cur) {
  try { return new Intl.NumberFormat('en-GB', { style:'currency', currency: cur || 'GBP' }).format((c || 0) / 100); }
  catch { return ((c || 0) / 100).toFixed(2) + ' ' + (cur || ''); }
}
function parseAmount(s) {
  const n = parseFloat(String(s).replace(/[^\d.,-]/g, '').replace(',', '.'));
  if (!isFinite(n) || n <= 0 || n > 1e7) return null;
  return Math.round(n * 100);
}
function toast(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied'); }
  catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Copied'); } catch { toast('Couldn’t copy. Select the text and copy it.'); } ta.remove(); }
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
    if (/read-only/i.test(m)) m = 'This is an example trip. Start your own to edit.';
    throw new Error(m);
  }
  const t = await r.text(); return t ? JSON.parse(t) : null;
}

// ---------- state ----------
const S = { id: null, trip: null, tab: 'plan', me: null, token: null, open: null, drafts: {}, pending: 0, timer: null, sig: '', ver: null, dirty: false, readonly: false, justCreated: false, live: true, offline: false };
function D() {
  const items = (S.trip && S.trip.items) || [];
  const by = k => items.filter(i => i.kind === k).map(i => ({ id: i.id, ...i.data, _c: i.created_at }));
  const members = by('member');
  return { members, mm: Object.fromEntries(members.map(m => [m.id, m])), activities: by('activity'), polls: by('poll'), votes: by('vote'), packs: by('pack'), expenses: by('expense') };
}
const tripData = () => (S.trip && S.trip.data) || {};
const cur = () => tripData().currency || 'GBP';
const coverColor = d => COVERS[(d.theme ?? 0) % COVERS.length];
const av = (m, size) => {
  const st = size ? `;width:${size}px;height:${size}px;font-size:${Math.round(size * .42)}px` : '';
  if (!m) return `<span class="av" style="background:#B8BCC6${st}">?</span>`;
  return `<span class="av" title="${esc(m.name)}" style="background:${esc(m.color || AV_COLORS[0])}${st}">${esc(initial(m.name))}</span>`;
};
const nameOf = (id, mm) => id === S.me ? 'You' : (mm[id] ? mm[id].name : 'Someone');
const strip = o => { const { id, _c, pinSet, organiser, ...rest } = o; return rest; };
const isOwner = X => !!(S.token && X.mm[S.me] && X.mm[S.me].organiser);

// ---------- writes ----------
function guard() {
  if (S.readonly) { toast('This is an example trip. Start your own to edit.'); return false; }
  if (S.offline) { toast('You’re offline. Changes will work once you reconnect.'); return false; }
  if (!S.token) { whoModal(); return false; }
  return true;
}
function signOut() { S.token = null; S.me = null; LS.set(authKey(S.id), null); }
function authFail(e) { if (/not_allowed/.test(e.message)) { signOut(); render(); toast('Enter your PIN to keep editing'); whoModal(); return true; } return false; }
async function put(kind, id, data) {
  if (!guard()) return;
  const items = S.trip.items; const ex = items.find(i => i.id === id);
  if (ex) { ex.data = data; ex.kind = kind; } else items.push({ id, kind, data, created_at: new Date().toISOString() });
  render(); S.pending++;
  try { await rpc('upsert_item', { p_trip: S.id, p_member: S.me, p_token: S.token, p_id: id, p_kind: kind, p_data: data }); }
  catch (e) { if (!authFail(e)) toast(e.message); }
  finally { S.pending--; }
  refresh(true);
}
async function del(id) {
  if (!guard()) return;
  S.trip.items = S.trip.items.filter(i => i.id !== id); render(); S.pending++;
  try { await rpc('delete_item', { p_trip: S.id, p_member: S.me, p_token: S.token, p_id: id }); }
  catch (e) { if (!authFail(e)) toast(e.message); }
  finally { S.pending--; }
  refresh(true);
}

// ---------- sync ----------
function isTyping() { const a = document.activeElement; return a && $('#trip').contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName); }
async function refresh(force) {
  if (!S.id || S.pending > 0 || (S.refreshing && !force)) return;
  S.refreshing = true;
  try {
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
        S.sig = sig; S.trip = t; rememberTrip(t); cacheTrip(t);
        if (isTyping()) S.dirty = true; else render();
      }
    }
  } catch { setLive(false); }
  finally { S.refreshing = false; }
}
function setLive(on) {
  const wasOffline = S.offline; S.offline = !on;
  if (S.live === on) return; S.live = on;
  document.querySelectorAll('[data-live]').forEach(el => { el.className = 'live' + (on ? '' : ' off'); el.lastChild.textContent = on ? 'Live' : 'Offline'; });
  if (on && wasOffline) toast('Back online');
}
function startPolling() { stopPolling(); S.timer = setInterval(() => { if (!document.hidden) refresh(); }, POLL_MS); }
function stopPolling() { if (S.timer) clearInterval(S.timer); S.timer = null; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.id) refresh(); });
document.addEventListener('focusout', () => { setTimeout(() => { if (S.dirty && !isTyping()) { S.dirty = false; render(); } }, 50); });
function rememberTrip(t) {
  if (!t || t.id === DEMO_ID) return;
  const list = LS.get('tk_trips', []).filter(x => x.id !== t.id);
  list.unshift({ id: t.id, title: t.title, color: coverColor(t.data || {}), start: (t.data || {}).start || '' });
  LS.set('tk_trips', list.slice(0, 8));
}
function forgetTrip(id) {
  LS.set('tk_trips', LS.get('tk_trips', []).filter(x => x.id !== id));
  try { localStorage.removeItem(authKey(id)); localStorage.removeItem('tk_cache_' + id); } catch {}
}
function cacheTrip(t) { if (t && t.id !== DEMO_ID) LS.set('tk_cache_' + t.id, t); }

// ---------- install (home screen) ----------
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (S.trip) render(); });
window.addEventListener('appinstalled', () => { installEvt = null; toast('Tripkit installed'); if (S.trip) render(); });
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
async function install() {
  if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice.catch(() => null); installEvt = null; if (r && r.outcome === 'accepted') toast('Installing…'); render(); return; }
  modal(`<h2>Add Tripkit to your home screen</h2>
    <p class="lead">${isIOS() ? 'In Safari, tap the Share button at the bottom of the screen, then <b>Add to Home Screen</b>.' : 'Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.'} It opens full-screen, like an app.</p>
    <div class="acts"><button class="btn btn-primary" data-close>Got it</button></div>`, m => { $('[data-close]', m).onclick = closeModal; });
}
if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

// ---------- router ----------
function show(id) { ['landing','create','trip'].forEach(x => $('#' + x).classList.toggle('hidden', x !== id)); }
function setNav(html) { $('#nav-right').innerHTML = html; }
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'new') { leaveTrip(); return showCreate(); }
  if (parts[0] === 'demo') return openTrip(DEMO_ID, parts[1] || 'plan');
  if (parts[0] === 't' && parts[1]) return openTrip(parts[1], parts[2] || 'plan');
  leaveTrip(); showLanding();
}
function leaveTrip() { stopPolling(); S.token = null; S.me = null; S.id = null; S.trip = null; S.sig = ''; S.ver = null; S.open = null; S.drafts = {}; }
window.addEventListener('hashchange', route);

// ---------- landing ----------
function showLanding() {
  show('landing'); closeModal();
  setNav(`<a class="btn btn-quiet hide-sm" href="#/demo">Example trip</a><a class="btn btn-primary" href="#/new">Start a trip</a>`);
  document.title = 'Tripkit: plan the trip, not the group chat';
  const list = LS.get('tk_trips', []);
  const el = $('#mytrips');
  el.classList.toggle('hidden', !list.length);
  el.innerHTML = list.length ? `<h4>Your trips</h4>` + list.map(t => `<a href="#/t/${esc(t.id)}"><span><span class="dot" style="background:${esc(t.color || COVERS[0])}"></span>${esc(t.title)}</span><span style="display:flex;align-items:center;gap:6px"><span class="faint">${t.start ? esc(fmtDay(t.start, { day:'numeric', month:'short' })) : ''}</span><button class="icon-btn" data-forget="${esc(t.id)}" title="Remove from my trips" aria-label="Remove ${esc(t.title)} from my trips">${ic('x', 'sm')}</button></span></a>`).join('') : '';
  el.onclick = e => {
    const b = e.target.closest('[data-forget]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const t = list.find(x => x.id === b.dataset.forget);
    if (!confirm(`Remove “${t ? t.title : 'this trip'}” from your trips? It stays for everyone else, and you can rejoin with the link and your PIN.`)) return;
    forgetTrip(b.dataset.forget); showLanding(); toast('Removed from your trips');
  };
  $('#yr').textContent = new Date().getFullYear();
  window.scrollTo(0, 0);
}

// ---------- create ----------
const C = { theme: 0, friends: [] };
function guessCurrency() {
  const l = navigator.language || 'en-GB';
  if (/GB/.test(l)) return 'GBP'; if (/US/.test(l)) return 'USD';
  if (/^(es|fr|de|it|pt|nl|fi|el|ga)|-(ES|FR|DE|IT|PT|NL|IE|AT|BE|FI|GR)/.test(l)) return 'EUR';
  return 'GBP';
}
function showCreate() {
  show('create'); closeModal();
  setNav(`<a class="btn btn-quiet" href="#/">Cancel</a>`);
  document.title = 'New trip · Tripkit';
  C.friends = []; C.theme = 0;
  $('#create').innerHTML = `
  <form class="create" id="create-form" autocomplete="off">
    <h1>New trip</h1>
    <p class="sub">You can change all of this later.</p>
    <div class="card">
      <h3>The trip</h3>
      <label class="field"><span>Name</span><input class="input" name="title" maxlength="80" placeholder="Lisbon at Easter" required></label>
      <label class="field"><span>Destination (optional)</span><input class="input" name="destination" maxlength="80" placeholder="Lisbon, Portugal"></label>
      <div class="row stack">
        <label class="field"><span>From</span><input class="input" type="date" name="start"></label>
        <label class="field"><span>To</span><input class="input" type="date" name="end"></label>
      </div>
      <div class="row stack">
        <label class="field"><span>Currency for costs</span><select class="input" name="currency">${CURRENCIES.map(c => `<option ${c === guessCurrency() ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        <div class="field"><span>Colour</span><div class="swatches" id="cover-pick">${COVERS.map((c, i) => `<button type="button" data-theme="${i}" class="${i === 0 ? 'on' : ''}" style="background:${c}" aria-label="Colour ${i + 1}"></button>`).join('')}</div></div>
      </div>
    </div>
    <div class="card">
      <h3>Who's going</h3>
      <div class="row stack">
        <label class="field" style="flex:2"><span>Your name</span><input class="input" name="me" maxlength="40" placeholder="Hugo" required></label>
        <label class="field"><span>Your 4-digit PIN</span><input class="input mono" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="••••" required autocomplete="new-password"></label>
      </div>
      <p class="faint" style="font-size:13px;margin:-4px 0 14px">Your PIN keeps your name yours. You’ll need it on other devices, and you can reset friends’ PINs.</p>
      <div class="field" style="margin-bottom:0"><span>Friends (optional, they can also add themselves)</span>
        <div class="row"><input class="input" id="friend-in" maxlength="40" placeholder="Type a name and press Enter"><button type="button" class="btn btn-ghost" id="friend-add" style="flex:none">Add</button></div>
        <div class="chips" id="friend-chips" style="margin-top:10px"></div>
      </div>
    </div>
    <button class="btn btn-accent btn-lg btn-block" style="margin-top:16px" id="create-btn">Create trip</button>
  </form>`;
  const form = $('#create-form');
  const drawChips = () => { $('#friend-chips').innerHTML = C.friends.map((f, i) => `<span class="chip">${esc(f)}<span class="x" data-rm="${i}" aria-label="Remove">${ic('x', 'sm')}</span></span>`).join(''); };
  const addFriend = () => { const inp = $('#friend-in'); const v = inp.value.trim(); if (v && C.friends.length < 40 && !C.friends.includes(v)) { C.friends.push(v); drawChips(); } inp.value = ''; inp.focus(); };
  $('#friend-add').onclick = addFriend;
  $('#friend-in').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addFriend(); } });
  $('#friend-chips').onclick = e => { const x = e.target.closest('[data-rm]'); if (x) { C.friends.splice(+x.dataset.rm, 1); drawChips(); } };
  $('#cover-pick').onclick = e => { const b = e.target.closest('[data-theme]'); if (!b) return; C.theme = +b.dataset.theme; [...$('#cover-pick').children].forEach(x => x.classList.toggle('on', x === b)); };
  form.start.addEventListener('change', () => { if (!form.end.value || form.end.value < form.start.value) form.end.value = form.start.value; });
  form.onsubmit = async e => {
    e.preventDefault();
    const pend = $('#friend-in').value.trim(); if (pend && !C.friends.includes(pend)) C.friends.push(pend);
    const f = Object.fromEntries(new FormData(form));
    if (f.start && f.end && f.end < f.start) { toast('The end date is before the start date'); return; }
    if (!/^\d{4}$/.test(f.pin)) { toast('Your PIN must be 4 digits'); return; }
    const btn = $('#create-btn'); btn.disabled = true; btn.textContent = 'Creating…';
    try {
      const data = { destination: f.destination.trim(), start: f.start || '', end: f.end || f.start || '', currency: f.currency, theme: C.theme };
      const r = await rpc('create_trip', { p_title: f.title.trim(), p_data: data, p_name: f.me.trim(), p_pin: f.pin, p_color: AV_COLORS[0] });
      const id = r.id;
      await Promise.all(C.friends.map((n, i) => rpc('upsert_item', { p_trip: id, p_member: r.member, p_token: r.token, p_id: uid('m'), p_kind: 'member', p_data: { name: n, color: AV_COLORS[(i + 1) % AV_COLORS.length] } })));
      LS.set(authKey(id), { member: r.member, token: r.token }); S.justCreated = true;
      location.hash = '#/t/' + id;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = 'Create trip'; }
  };
  window.scrollTo(0, 0); setTimeout(() => form.title.focus(), 50);
}

// ---------- trip ----------
async function openTrip(id, tab) {
  S.tab = TABS.some(t => t[0] === tab) ? tab : 'plan';
  show('trip');
  setNav(`<a class="btn btn-quiet hide-sm" href="#/">My trips</a><a class="btn btn-ghost" href="#/new">${ic('plus', 'sm')} New trip</a>`);
  if (S.id === id && S.trip) { S.open = null; render(); window.scrollTo(0, 0); return; }
  leaveTrip(); S.id = id; S.readonly = id === DEMO_ID;
  $('#trip').innerHTML = `<div class="loading"><div><div class="spinner"></div>Loading trip</div></div>`;
  let t = null;
  try { t = await rpc('get_trip', { p_id: id }); S.offline = false; S.live = true; }
  catch (e) {
    t = LS.get('tk_cache_' + id, null);
    if (!t) { $('#trip').innerHTML = `<div class="notice"><h2>Couldn’t load this trip</h2><p>${esc(e.message === 'Failed to fetch' ? 'Check your connection and try again.' : e.message)}</p><button class="btn btn-primary" onclick="location.reload()">Try again</button></div>`; return; }
    S.offline = true; S.live = false;
  }
  if (S.id !== id) return;
  if (!t) { $('#trip').innerHTML = `<div class="notice"><h2>Trip not found</h2><p>Check that the link is complete, or start a new trip.</p><a class="btn btn-accent" href="#/new">Start a trip</a></div>`; return; }
  S.trip = t; S.sig = ''; rememberTrip(t); if (!S.offline) cacheTrip(t);
  const auth = LS.get(authKey(id), null);
  S.me = auth && auth.member || null; S.token = auth && auth.token || null;
  const { members } = D();
  if (S.readonly) { S.me = (members[0] || {}).id || null; S.token = null; }
  render(); startPolling();
  if (!S.readonly && !S.offline && !S.token) whoModal();
  else if (S.justCreated) { S.justCreated = false; shareModal(true); }
}

function render() {
  if (!S.trip) return;
  const t = S.trip, d = tripData(), X = D();
  if (S.token && (!X.mm[S.me] || X.mm[S.me].pinSet === false)) signOut();
  const me = S.token ? X.mm[S.me] : null;
  document.title = `${t.title} · Tripkit`;
  const base = S.readonly ? '#/demo' : '#/t/' + S.id;
  const counts = { plan: X.activities.length, polls: X.polls.length, packing: X.packs.filter(p => p.shared || p.owner === S.me).length, money: X.expenses.filter(e => !e.settle).length, people: X.members.length };
  const when = d.start ? countdown(d.start, d.end) : '';
  const live = `<span class="live${S.live ? '' : ' off'}" data-live><i></i>${S.live ? 'Live' : 'Offline'}</span>`;
  const showInstall = !isStandalone() && !S.readonly;
  const scrollY = window.scrollY;
  $('#trip').innerHTML = `
  ${S.readonly ? `<div class="banner"><span>You’re viewing an example trip. It’s read-only.</span><a class="btn btn-accent btn-sm" href="#/new">Start your own trip</a></div>`
    : !S.token ? `<div class="banner"><span>You’re viewing this trip. Pick your name and enter your PIN to edit.</span><button class="btn btn-primary btn-sm" data-act="switch">Pick your name</button></div>` : ''}
  <div class="trip" style="--trip:${coverColor(d)}">
    <aside class="side">
      <div class="trip-card">
        ${RO() ? '' : `<button class="icon-btn edit" data-act="edit-trip" title="Edit trip" aria-label="Edit trip">${ic('edit', 'sm')}</button>`}
        <h1>${esc(t.title)}</h1>
        <div class="meta">
          ${d.destination ? `<div>${ic('pin')}${esc(d.destination)}</div>` : ''}
          ${d.start ? `<div>${ic('calendar')}${esc(fmtRange(d.start, d.end))}</div>` : (RO() ? '' : `<div><button class="link-btn" style="color:inherit" data-act="edit-trip">Add dates</button></div>`)}
        </div>
        ${when ? `<span class="when">${esc(when)}</span>` : ''}
        <div class="avs">${X.members.slice(0, 8).map(m => av(m)).join('')}${X.members.length > 8 ? `<span class="av" style="background:rgba(0,0,0,.3)">+${X.members.length - 8}</span>` : ''}</div>
      </div>
      <div class="mobile-bar">
        ${me ? `<span class="whoami small">${av(me, 22)}<span>${esc(me.name)}</span><button class="link-btn" data-act="switch">Switch</button></span>` : S.readonly ? live : `<button class="link-btn" data-act="switch">Pick your name</button>`}
        <span style="display:flex;gap:6px">${showInstall ? `<button class="btn btn-ghost btn-sm" data-act="install">${ic('phone', 'sm')}Install</button>` : ''}<button class="btn btn-primary btn-sm" data-act="share">${ic('link', 'sm')}Invite</button></span>
      </div>
      <nav class="side-nav">${TABS.map(([k, label, icon]) => `<a class="nav-item ${S.tab === k ? 'on' : ''}" href="${base}/${k}">${ic(icon)}${label}<span class="cnt">${counts[k] || ''}</span></a>`).join('')}</nav>
      <div class="side-foot">
        <button class="btn btn-primary btn-block" data-act="share">${ic('link', 'sm')}Invite people</button>
        ${showInstall ? `<button class="btn btn-ghost btn-block" data-act="install">${ic('phone', 'sm')}Install on your phone</button>` : ''}
        ${me ? `<div class="whoami">${av(me, 22)}<span>You’re ${esc(me.name)}</span><button class="link-btn" data-act="switch">Switch</button></div>` : S.readonly ? '' : `<div class="whoami">Viewing only · <button class="link-btn" data-act="switch">Pick your name</button></div>`}
        ${S.readonly ? '' : `<button class="link-btn" style="justify-self:start" data-act="forget">Remove from my trips</button>`}
        ${live}
      </div>
    </aside>
    <main class="main">${({ plan: planPanel, polls: pollsPanel, packing: packPanel, money: moneyPanel, people: peoplePanel })[S.tab](X)}
      <p class="made">Planned with <a href="#/">Tripkit</a>. <a href="#/new">Plan your own trip</a>.</p>
    </main>
  </div>
  <nav class="tabbar">${TABS.map(([k, label, icon]) => `<a class="${S.tab === k ? 'on' : ''}" href="${base}/${k}">${ic(icon)}${label}</a>`).join('')}</nav>`;
  document.querySelectorAll('#trip [data-draft]').forEach(el => { const v = S.drafts[el.dataset.draft]; if (v != null) el.value = v; });
  window.scrollTo(0, scrollY);
  const af = $('#trip [data-autofocus]'); if (af && !isTyping()) af.focus({ preventScroll: true });
}
const head = (title, sub, acts = '') => `<header class="main-head"><div><h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${acts ? `<div class="acts">${acts}</div>` : ''}</header>`;

// ----- plan -----
function planPanel(X) {
  const d = tripData(); const days = daysBetween(d.start, d.end);
  const sortT = (a, b) => (a.time || '99').localeCompare(b.time || '99') || String(a._c).localeCompare(String(b._c));
  const ideas = X.activities.filter(a => !a.day || !days.includes(a.day)).sort(sortT);
  const has = X.activities.length > 0;
  const acts = (has ? `<button class="btn btn-ghost btn-sm" data-act="ics">${ic('download', 'sm')}Calendar</button><button class="btn btn-ghost btn-sm" data-act="copy-plan">${ic('copy', 'sm')}Copy</button>` : '') +
    (RO() ? '' : `<button class="btn btn-primary btn-sm" data-act="add-act" data-day="${esc(days.find(x => x >= isoDay(new Date())) || days[0] || '')}">${ic('plus', 'sm')}Add plan</button>`);
  const sub = days.length ? `${days.length} day${days.length > 1 ? 's' : ''} · ${X.activities.length} plan${X.activities.length === 1 ? '' : 's'}` : 'Add dates to get a day-by-day plan.';
  const dayPanel = (day, i) => {
    const list = X.activities.filter(a => a.day === day).sort(sortT);
    return `<section class="panel">
      <div class="panel-head"><div class="day-head"><h3>${esc(fmtDay(day, { weekday:'long', day:'numeric', month:'long' }))}</h3><span class="d">Day ${i + 1}</span></div></div>
      ${list.map(a => actRow(a, X)).join('') || `<p class="empty-row">Nothing planned yet.</p>`}
      ${RO() ? '' : `<button class="add-row" data-act="add-act" data-day="${esc(day)}">${ic('plus', 'sm')}Add to ${esc(fmtDay(day, { weekday:'long' }))}</button>`}
    </section>`;
  };
  return head('Plan', sub, acts) + actForm(days) + days.map(dayPanel).join('') + `
    <section class="panel">
      <div class="panel-head"><h3>${days.length ? 'Ideas' : 'Plans and ideas'}</h3><span class="aside">${days.length ? 'Not on a day yet' : ''}</span></div>
      ${ideas.map(a => actRow(a, X)).join('') || `<p class="empty-row">Restaurant tips, things to see, maybes.</p>`}
      ${RO() ? '' : `<button class="add-row" data-act="add-act" data-day="">${ic('plus', 'sm')}Add an idea</button>`}
    </section>`;
}
function actRow(a, X) {
  const dest = tripData().destination;
  const maps = a.place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.place + (dest ? ', ' + dest : ''))}` : '';
  const link = a.link && /^https?:\/\//i.test(a.link) ? a.link : '';
  let host = ''; try { host = link ? new URL(link).hostname.replace(/^www\./, '') : ''; } catch {}
  return `<div class="rowi">
    <span class="time ${a.time ? '' : 'none'}">${esc(a.time || '—')}</span>
    <div class="grow"><div class="t">${esc(a.title)}</div>
      ${(a.place || link) ? `<div class="s">${a.place ? `<a href="${esc(maps)}" target="_blank" rel="noopener">${ic('pin', 'sm')}${esc(a.place)}</a>` : ''}${link ? `<a href="${esc(link)}" target="_blank" rel="noopener nofollow">${ic('ext', 'sm')}${esc(host || 'Link')}</a>` : ''}</div>` : ''}
    </div>
    <span class="faint" style="font-size:12px" title="Added by ${esc(nameOf(a.by, X.mm))}">${av(X.mm[a.by], 20)}</span>
    ${RO() ? '' : `<button class="icon-btn rm" data-act="del" data-id="${esc(a.id)}" aria-label="Remove">${ic('x', 'sm')}</button>`}
  </div>`;
}
function actForm(days) {
  if (S.readonly || S.open !== 'act') return '';
  const day = S.drafts['act:day'] ?? '';
  return `<form class="form-panel" data-form="activity">
    <h3>Add a plan</h3>
    <label class="field"><span>What</span><input class="input" name="title" maxlength="120" placeholder="Dinner at Taberna da Rua" required data-draft="act:title" data-autofocus></label>
    <div class="row">
      <label class="field" style="flex:2"><span>Day</span><select class="input" name="day" data-draft="act:day">${days.map(x => `<option value="${x}" ${x === day ? 'selected' : ''}>${esc(fmtDay(x, { weekday:'short', day:'numeric', month:'short' }))}</option>`).join('')}<option value="" ${day === '' ? 'selected' : ''}>No day yet (idea)</option></select></label>
      <label class="field" style="flex:1;min-width:110px"><span>Time</span><input class="input" type="time" name="time" data-draft="act:time"></label>
    </div>
    <div class="row">
      <label class="field"><span>Where (optional)</span><input class="input" name="place" maxlength="120" placeholder="Bairro Alto" data-draft="act:place"></label>
      <label class="field"><span>Link (optional)</span><input class="input" name="link" maxlength="400" placeholder="Booking or menu link" data-draft="act:link"></label>
    </div>
    <div class="acts"><button type="button" class="btn btn-quiet" data-act="close">Cancel</button><button class="btn btn-primary">Add plan</button></div>
  </form>`;
}

// ----- polls -----
function pollsPanel(X) {
  const polls = [...X.polls].sort((a, b) => String(b._c).localeCompare(String(a._c)));
  const n = S.drafts['poll:n'] || 2;
  const form = S.readonly || S.open !== 'poll' ? '' : `
    <form class="form-panel" data-form="poll">
      <h3>New poll</h3>
      <label class="field"><span>Question</span><input class="input" name="q" maxlength="140" placeholder="Which weekend works?" required data-draft="poll:q" data-autofocus></label>
      <div class="field"><span>Options</span>${Array.from({ length: n }, (_, i) => `<input class="input" name="o${i}" maxlength="80" placeholder="Option ${i + 1}" data-draft="poll:o${i}" style="margin-bottom:8px" ${i < 2 ? 'required' : ''}>`).join('')}
      ${n < 8 ? `<button type="button" class="link-btn" data-act="poll-more">Add another option</button>` : ''}</div>
      <div class="acts"><button type="button" class="btn btn-quiet" data-act="close">Cancel</button><button class="btn btn-primary">Create poll</button></div>
    </form>`;
  const acts = RO() ? '' : `<button class="btn btn-primary btn-sm" data-act="open" data-key="poll">${ic('plus', 'sm')}New poll</button>`;
  const body = polls.length ? polls.map(p => pollCard(p, X)).join('') : `<section class="panel"><p class="empty-row">No polls yet. Ask the group something: dates, where to stay, what to do on Saturday.</p></section>`;
  return head('Polls', polls.length ? `${polls.length} poll${polls.length > 1 ? 's' : ''}` : '', acts) + form + body;
}
function pollCard(p, X) {
  const votes = X.votes.filter(v => v.poll === p.id && X.mm[v.member]); const total = votes.length;
  const mine = (votes.find(v => v.member === S.me) || {}).choice;
  const counts = Object.fromEntries((p.options || []).map(o => [o.id, votes.filter(v => v.choice === o.id)]));
  const lens = Object.values(counts).map(v => v.length); const max = Math.max(0, ...lens); const uniq = lens.filter(l => l === max).length === 1;
  const waiting = X.members.filter(m => !votes.some(v => v.member === m.id));
  return `<section class="panel">
    <div class="panel-head" style="align-items:flex-start"><div><div class="poll-q">${esc(p.q)}</div><div class="faint" style="font-size:13px">Asked by ${esc(nameOf(p.by, X.mm))} · ${total} vote${total === 1 ? '' : 's'}</div></div>
      ${RO() ? '' : `<button class="icon-btn" data-act="del-poll" data-id="${esc(p.id)}" aria-label="Delete poll">${ic('x', 'sm')}</button>`}</div>
    ${(p.options || []).map(o => {
      const vs = counts[o.id] || []; const pct = total ? Math.round(vs.length / total * 100) : 0;
      return `<button class="opt ${mine === o.id ? 'mine' : ''}" data-act="vote" data-poll="${esc(p.id)}" data-opt="${esc(o.id)}">
        <span class="bar" style="width:${pct}%"></span><span class="radio"></span>
        <span class="lbl">${esc(o.text)}${vs.length === max && uniq && total > 1 ? '<span class="lead">Leading</span>' : ''}</span>
        <span class="avs">${vs.slice(0, 4).map(v => av(X.mm[v.member])).join('')}</span><span class="pct">${pct}%</span></button>`;
    }).join('')}
    ${waiting.length && total ? `<div class="poll-foot">Waiting for ${waiting.map(m => esc(m.id === S.me ? 'you' : m.name)).join(', ')}</div>` : ''}
  </section>`;
}

// ----- packing -----
function packPanel(X) {
  const byC = (a, b) => String(a._c).localeCompare(String(b._c));
  const group = X.packs.filter(p => p.shared).sort(byC);
  const mine = X.packs.filter(p => !p.shared && p.owner === S.me).sort(byC);
  const row = (p, shared) => {
    const who = X.mm[p.who];
    return `<div class="rowi ${p.done ? 'done' : ''}">
      <button class="check ${p.done ? 'on' : ''}" data-act="pack-done" data-id="${esc(p.id)}" aria-label="${p.done ? 'Mark not packed' : 'Mark packed'}">${p.done ? ic('check') : ''}</button>
      <div class="grow"><div class="t">${esc(p.text)}</div></div>
      ${shared ? (who ? `<button class="claim taken" data-act="claim" data-id="${esc(p.id)}">${av(who, 18)}${esc(p.who === S.me ? 'You' : who.name)}</button>` : `<button class="claim" data-act="claim" data-id="${esc(p.id)}">I’ll bring it</button>`) : ''}
      ${RO() ? '' : `<button class="icon-btn rm" data-act="del" data-id="${esc(p.id)}" aria-label="Remove">${ic('x', 'sm')}</button>`}
    </div>`;
  };
  const sugg = (list, have, shared) => {
    const left = list.filter(s => !have.some(h => h.text.toLowerCase() === s.toLowerCase())).slice(0, 6);
    return S.readonly || !left.length ? '' : `<div class="suggest"><p>Suggestions</p><div class="chips">${left.map(s => `<span class="chip" data-act="pack-sugg" data-shared="${shared ? 1 : 0}" data-text="${esc(s)}">${ic('plus', 'sm')}${esc(s)}</span>`).join('')}</div></div>`;
  };
  const add = shared => RO() ? '' : `<form class="inline-add" data-form="pack" data-shared="${shared ? 1 : 0}"><input class="input" name="text" maxlength="80" placeholder="${shared ? 'Add a shared item' : 'Add to your list'}" required data-draft="pack:${shared ? 'g' : 'm'}" style="flex:1"><button class="btn btn-ghost btn-sm" style="height:36px">Add</button></form>`;
  const claimed = group.filter(g => g.who).length;
  return head('Packing', 'Shared items get claimed once. Your own list is just for you.') + `<div class="grid2">
    <section class="panel"><div class="panel-head"><h3>Shared</h3><span class="aside">${claimed} of ${group.length} claimed</span></div>
      ${group.map(p => row(p, true)).join('') || `<p class="empty-row">Things only one person needs to bring.</p>`}${add(true)}${sugg(PACK_GROUP, group, true)}</section>
    <section class="panel"><div class="panel-head"><h3>Your list</h3><span class="aside">${mine.filter(m => m.done).length} of ${mine.length} packed</span></div>
      ${mine.map(p => row(p, false)).join('') || `<p class="empty-row">Nothing yet.</p>`}${add(false)}${sugg(PACK_ME, mine, false)}</section>
  </div>`;
}

// ----- money -----
function splitShares(e, ids) {
  const s = (e.split || []).filter(id => ids.has(id)); if (!s.length) return {};
  const base = Math.floor(e.amount / s.length); let rem = e.amount - base * s.length; const out = {};
  s.forEach(id => { out[id] = base + (rem-- > 0 ? 1 : 0); }); return out;
}
function balances(X) {
  const ids = new Set(X.members.map(m => m.id)); const bal = Object.fromEntries(X.members.map(m => [m.id, 0]));
  let spent = 0, myShare = 0;
  X.expenses.forEach(e => {
    if (!ids.has(e.paidBy) || !(e.amount > 0)) return;
    const sh = splitShares(e, ids); if (!Object.keys(sh).length) return;
    bal[e.paidBy] += e.amount;
    for (const [id, v] of Object.entries(sh)) { bal[id] -= v; if (!e.settle && id === S.me) myShare += v; }
    if (!e.settle) spent += e.amount;
  });
  return { bal, spent, myShare };
}
function transfers(bal) {
  const deb = Object.entries(bal).filter(([, v]) => v < 0).map(([id, v]) => ({ id, v: -v })).sort((a, b) => b.v - a.v);
  const cre = Object.entries(bal).filter(([, v]) => v > 0).map(([id, v]) => ({ id, v })).sort((a, b) => b.v - a.v);
  const out = []; let i = 0, j = 0;
  while (i < deb.length && j < cre.length) {
    const amt = Math.min(deb[i].v, cre[j].v); if (amt > 0) out.push({ from: deb[i].id, to: cre[j].id, amount: amt });
    deb[i].v -= amt; cre[j].v -= amt; if (deb[i].v === 0) i++; if (cre[j].v === 0) j++;
  }
  return out;
}
function moneyPanel(X) {
  const c = cur(); const { bal, spent, myShare } = balances(X); const tr = transfers(bal); const myBal = bal[S.me] || 0;
  const exps = [...X.expenses].sort((a, b) => String(b._c).localeCompare(String(a._c)));
  const allIds = X.members.map(m => m.id); const sel = S.drafts['exp:split'] || allIds;
  const form = S.readonly || S.open !== 'exp' ? '' : `
    <form class="form-panel" data-form="expense">
      <h3>Add a cost</h3>
      <div class="row stack">
        <label class="field" style="flex:2"><span>What for</span><input class="input" name="title" maxlength="80" placeholder="Airbnb, dinner, taxi" required data-draft="exp:title" data-autofocus></label>
        <label class="field"><span>Amount (${esc(c)})</span><input class="input" name="amount" inputmode="decimal" placeholder="0.00" required data-draft="exp:amount"></label>
      </div>
      <label class="field"><span>Paid by</span><select class="input" name="paidBy" data-draft="exp:paidBy">${X.members.map(m => `<option value="${esc(m.id)}" ${m.id === (S.drafts['exp:paidBy'] || S.me) ? 'selected' : ''}>${esc(m.id === S.me ? m.name + ' (you)' : m.name)}</option>`).join('')}</select></label>
      <div class="field"><span>Split between · <button type="button" class="link-btn" data-act="split-all">${sel.length === allIds.length ? 'Clear' : 'Everyone'}</button></span>
        <div class="chips">${X.members.map(m => `<span class="chip ${sel.includes(m.id) ? 'on' : ''}" data-act="split-toggle" data-id="${esc(m.id)}">${esc(m.name)}</span>`).join('')}</div></div>
      <div class="acts"><button type="button" class="btn btn-quiet" data-act="close">Cancel</button><button class="btn btn-primary">Add cost</button></div>
    </form>`;
  const acts = RO() ? '' : `<button class="btn btn-primary btn-sm" data-act="open" data-key="exp">${ic('plus', 'sm')}Add cost</button>`;
  const who = id => esc(id === S.me ? 'You' : (X.mm[id] || {}).name || 'Someone');
  return head('Costs', `All amounts in ${esc(c)}`, acts) + form + `
  <div class="stats">
    <div><div class="k">Trip total</div><div class="v">${money(spent, c)}</div></div>
    <div><div class="k">Your share</div><div class="v">${money(myShare, c)}</div></div>
    <div><div class="k">${myBal >= 0 ? 'You’re owed' : 'You owe'}</div><div class="v ${myBal > 0 ? 'pos' : myBal < 0 ? 'neg' : ''}">${money(Math.abs(myBal), c)}</div></div>
  </div>
  <div class="grid2">
    <div style="display:grid;gap:16px">
      <section class="panel"><div class="panel-head"><h3>Settle up</h3>${tr.length ? `<button class="btn btn-quiet btn-sm" data-act="copy-settle">${ic('copy', 'sm')}Copy</button>` : ''}</div>
        ${tr.length ? tr.map(t => `<div class="rowi">${av(X.mm[t.from], 26)}<div class="grow"><div class="t">${who(t.from)} → ${who(t.to)}</div><div class="s">${money(t.amount, c)}</div></div>${RO() ? '' : `<button class="btn btn-ghost btn-sm" data-act="settle" data-from="${esc(t.from)}" data-to="${esc(t.to)}" data-amt="${t.amount}">Mark paid</button>`}</div>`).join('')
          : `<p class="empty-row">${X.expenses.length ? 'All settled. Nobody owes anything.' : 'Add costs as you go. Tripkit works out the fewest payments to settle up.'}</p>`}
      </section>
      <section class="panel"><div class="panel-head"><h3>Balances</h3></div>
        ${X.members.map(m => { const v = bal[m.id] || 0; return `<div class="rowi">${av(m, 26)}<div class="grow"><div class="t">${esc(m.name)}${m.id === S.me ? ' <span class="faint">(you)</span>' : ''}</div></div><span class="amt ${v > 0 ? 'pos' : v < 0 ? 'neg' : 'faint'}">${v > 0 ? '+' : v < 0 ? '−' : ''}${money(Math.abs(v), c)}</span></div>`; }).join('')}
      </section>
    </div>
    <section class="panel"><div class="panel-head"><h3>All costs</h3><span class="aside">${exps.length}</span></div>
      ${exps.map(e => e.settle
        ? `<div class="rowi">${av(X.mm[e.paidBy], 26)}<div class="grow"><div class="t">${who(e.paidBy)} paid ${who((e.split || [])[0]).replace(/^You$/, 'you')}</div><div class="s">Settlement</div></div><span class="amt faint">${money(e.amount, c)}</span>${RO() ? '' : `<button class="icon-btn rm" data-act="del" data-id="${esc(e.id)}" aria-label="Undo">${ic('x', 'sm')}</button>`}</div>`
        : `<div class="rowi">${av(X.mm[e.paidBy], 26)}<div class="grow"><div class="t">${esc(e.title)}</div><div class="s">${who(e.paidBy)} paid · ${(e.split || []).length === X.members.length ? 'split with everyone' : `split ${(e.split || []).length} ways`}</div></div><span class="amt">${money(e.amount, c)}</span>${RO() ? '' : `<button class="icon-btn rm" data-act="del" data-id="${esc(e.id)}" aria-label="Remove">${ic('x', 'sm')}</button>`}</div>`
      ).join('') || `<p class="empty-row">No costs yet.</p>`}
    </section>
  </div>`;
}

// ----- people -----
function peoplePanel(X) {
  const { bal } = balances(X); const c = cur();
  const acts = `<button class="btn btn-primary btn-sm" data-act="share">${ic('link', 'sm')}Invite</button>`;
  return head('People', `${X.members.length} going`, acts) + `<section class="panel">
    ${X.members.map(m => { const v = bal[m.id] || 0; return `<div class="rowi">${av(m, 32)}<div class="grow"><div class="t">${esc(m.name)}${m.id === S.me ? ' <span class="faint">(you)</span>' : ''}</div><div class="s"><span>${v > 0 ? 'Is owed ' + money(v, c) : v < 0 ? 'Owes ' + money(-v, c) : 'All square'}</span><span class="faint">${m.organiser ? 'Organiser' : m.pinSet ? 'PIN set' : 'Hasn’t joined yet'}</span></div></div>
      ${!RO() && m.pinSet && (m.id === S.me || (isOwner(X) && !m.organiser)) ? `<button class="btn btn-quiet btn-sm" data-act="reset-pin" data-id="${esc(m.id)}">${m.id === S.me ? 'Change PIN' : 'Reset PIN'}</button>` : ''}
      ${RO() ? '' : `<button class="icon-btn rm" data-act="rename" data-id="${esc(m.id)}" aria-label="Rename">${ic('edit', 'sm')}</button><button class="icon-btn rm" data-act="del-member" data-id="${esc(m.id)}" aria-label="Remove">${ic('x', 'sm')}</button>`}</div>`; }).join('')}
    ${RO() ? '' : `<form class="inline-add" data-form="member"><input class="input" name="name" maxlength="40" placeholder="Add someone by name" required data-draft="member" style="flex:1"><button class="btn btn-ghost btn-sm" style="height:36px">Add</button></form>`}
  </section>
  <p class="faint" style="font-size:13px">Anyone with the trip link can see it. To edit, people pick their name and set a PIN.</p>
  ${S.readonly ? '' : `<section class="panel" style="margin-top:24px"><div class="rowi"><div class="grow"><div class="t">Remove from my trips</div><div class="s">Hides this trip on this device only. It stays for everyone else, and you can rejoin with the link and your PIN.</div></div><button class="btn btn-ghost btn-sm" data-act="forget">Remove</button></div></section>`}`;
}

// ---------- modals ----------
function closeModal() { $('#modal-root').innerHTML = ''; }
function modal(html, onMount) {
  $('#modal-root').innerHTML = `<div class="overlay"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const ov = $('#modal-root .overlay');
  ov.addEventListener('click', e => { if (e.target === ov && !ov.dataset.locked) closeModal(); });
  onMount && onMount($('#modal-root .modal'), ov);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const ov = $('#modal-root .overlay'); if (ov && !ov.dataset.locked) closeModal(); } });
function whoModal() {
  const X = D();
  const list = X.members.map(m => `<button class="who" data-who="${esc(m.id)}">${av(m, 30)}<span style="flex:1">${esc(m.name)}${m.organiser ? ' <span class="faint" style="font-weight:400">· organiser</span>' : ''}</span><span class="faint" style="font-size:12px;font-weight:400;display:inline-flex;align-items:center;gap:5px">${m.pinSet ? `${ic('lock', 'sm')}PIN set` : 'Set a PIN'}</span></button>`).join('');
  modal(`<h2>Who are you?</h2><p class="lead">Pick your name for ${esc(S.trip.title)}. A PIN keeps your name yours.</p>
    ${X.members.length ? `<div class="who-list">${list}</div>` : ''}
    <p class="hint" style="margin-top:0">Not on the list? Ask someone on the trip to add you under People.</p>
    <div class="acts">${S.token ? `<button class="btn btn-quiet" data-signout>Sign out on this device</button>` : ''}<button class="btn btn-ghost" data-close>${S.token ? 'Cancel' : 'Just looking'}</button></div>`,
  m => {
    $('[data-close]', m).onclick = closeModal;
    const so = $('[data-signout]', m); if (so) so.onclick = () => { signOut(); closeModal(); render(); toast('Signed out. You can still view the trip.'); };
    m.addEventListener('click', e => { const b = e.target.closest('[data-who]'); if (b) pinModal(X.mm[b.dataset.who]); });
  });
}
function pinModal(mem) {
  if (!mem) return;
  const isNew = !mem.pinSet;
  modal(`<h2>${isNew ? `Set a PIN for ${esc(mem.name)}` : `Hi ${esc(mem.name)}`}</h2>
    <p class="lead">${isNew ? 'Choose 4 digits. You’ll need them to edit from another phone or laptop.' : 'Enter your 4-digit PIN.'}</p>
    <form id="pin-form" autocomplete="off" style="margin-top:16px">
      <input class="input mono" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="••••" required autocomplete="${isNew ? 'new-password' : 'current-password'}" style="font-size:22px;letter-spacing:.4em;text-align:center;height:52px">
      ${isNew ? `<input class="input mono" name="pin2" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="Repeat PIN" required autocomplete="new-password" style="font-size:16px;text-align:center;margin-top:8px">` : ''}
      <p class="hint" id="pin-err" style="color:var(--neg);min-height:20px"></p>
      ${isNew ? '' : `<p class="hint" style="margin-top:0">Forgot it? The organiser can reset your PIN under People.</p>`}
      <div class="acts"><button type="button" class="btn btn-quiet" data-back>Back</button><button class="btn btn-primary" id="pin-btn">${isNew ? 'Set PIN' : 'Continue'}</button></div>
    </form>`,
  m => {
    const f = $('#pin-form', m); f.pin.focus();
    $('[data-back]', m).onclick = whoModal;
    f.onsubmit = async e => {
      e.preventDefault(); const err = $('#pin-err', m);
      if (!/^\d{4}$/.test(f.pin.value)) { err.textContent = 'The PIN must be 4 digits.'; return; }
      if (isNew && f.pin.value !== f.pin2.value) { err.textContent = 'The two PINs don’t match.'; return; }
      const btn = $('#pin-btn', m); btn.disabled = true;
      try {
        const r = await rpc('claim_member', { p_trip: S.id, p_member: mem.id, p_pin: f.pin.value });
        if (!r || r.error) { err.textContent = (r && r.error || 'Something went wrong.').replace('1 tries', '1 try'); btn.disabled = false; f.pin.value = ''; f.pin.focus(); return; }
        S.me = mem.id; S.token = r.token; LS.set(authKey(S.id), { member: mem.id, token: r.token });
        closeModal(); await refresh(true); render(); toast(r.created ? `PIN set. You’re ${mem.name}.` : `Welcome back, ${mem.name}`);
      } catch (e2) { err.textContent = e2.message; btn.disabled = false; }
    };
  });
}
function tripUrl() { return location.origin + location.pathname + (S.readonly ? '#/demo' : '#/t/' + S.id); }
function shareModal(fresh) {
  const url = tripUrl(); const text = `${S.trip.title}: the plan, polls and costs are all here ${url}`;
  modal(`<h2>${fresh ? 'Your trip is ready' : 'Invite people'}</h2>
    <p class="lead">${fresh ? 'Send this link to the group chat. ' : ''}Anyone with the link can view and edit the trip.</p>
    <div class="share-link"><input class="input" readonly value="${esc(url)}" id="share-url"><button class="btn btn-primary" data-copy style="flex:none">${ic('copy', 'sm')}Copy</button></div>
    <div class="row"><a class="btn btn-ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">WhatsApp</a>${navigator.share ? `<button class="btn btn-ghost" data-native>More options</button>` : ''}</div>
    <div class="acts"><button class="btn btn-quiet" data-close>Done</button></div>`,
  m => {
    $('[data-copy]', m).onclick = () => copy(url);
    $('#share-url', m).onclick = e => e.target.select();
    $('[data-close]', m).onclick = closeModal;
    const n = $('[data-native]', m); if (n) n.onclick = () => navigator.share({ title: S.trip.title, url }).catch(() => {});
  });
}
function editTripModal() {
  if (!guard()) return;
  const d = tripData(); let theme = d.theme ?? 0;
  modal(`<h2>Edit trip</h2>
    <form id="edit-form" autocomplete="off" style="margin-top:16px">
      <label class="field"><span>Name</span><input class="input" name="title" maxlength="80" required value="${esc(S.trip.title)}"></label>
      <label class="field"><span>Destination</span><input class="input" name="destination" maxlength="80" value="${esc(d.destination || '')}"></label>
      <div class="row"><label class="field"><span>From</span><input class="input" type="date" name="start" value="${esc(d.start || '')}"></label><label class="field"><span>To</span><input class="input" type="date" name="end" value="${esc(d.end || '')}"></label></div>
      <div class="row">
        <label class="field"><span>Currency</span><select class="input" name="currency">${CURRENCIES.map(c => `<option ${c === (d.currency || 'GBP') ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        <div class="field"><span>Colour</span><div class="swatches" id="tp">${COVERS.map((c, i) => `<button type="button" data-theme="${i}" class="${i === theme ? 'on' : ''}" style="background:${c}" aria-label="Colour ${i + 1}"></button>`).join('')}</div></div>
      </div>
      <div class="acts"><button type="button" class="btn btn-quiet" data-close>Cancel</button><button class="btn btn-primary">Save</button></div>
    </form>`,
  m => {
    $('[data-close]', m).onclick = closeModal;
    $('#tp', m).onclick = e => { const b = e.target.closest('[data-theme]'); if (!b) return; theme = +b.dataset.theme; [...$('#tp', m).children].forEach(x => x.classList.toggle('on', x === b)); };
    const f = $('#edit-form', m);
    f.start.addEventListener('change', () => { if (!f.end.value || f.end.value < f.start.value) f.end.value = f.start.value; });
    f.onsubmit = async e => {
      e.preventDefault(); const v = Object.fromEntries(new FormData(f));
      if (v.start && v.end && v.end < v.start) { toast('The end date is before the start date'); return; }
      const data = { ...d, destination: v.destination.trim(), start: v.start, end: v.end || v.start, currency: v.currency, theme };
      S.trip.title = v.title.trim() || S.trip.title; S.trip.data = data; closeModal(); render(); S.pending++;
      try { await rpc('update_trip', { p_id: S.id, p_member: S.me, p_token: S.token, p_title: S.trip.title, p_data: data }); toast('Saved'); } catch (err) { if (!authFail(err)) toast(err.message); }
      finally { S.pending--; } refresh(true);
    };
  });
}
function renameModal(id) {
  const m0 = D().mm[id]; if (!m0) return;
  modal(`<h2>Rename</h2><form id="rn" class="row" style="margin-top:16px"><input class="input" name="name" maxlength="40" required value="${esc(m0.name)}"><button class="btn btn-primary" style="flex:none">Save</button></form>`,
    m => { const f = $('#rn', m); f.name.select(); f.onsubmit = e => { e.preventDefault(); const name = f.name.value.trim(); if (name) { closeModal(); put('member', id, { ...strip(m0), name }); } }; });
}

// ---------- exports ----------
function planText() {
  const d = tripData(), X = D(); const days = daysBetween(d.start, d.end);
  const sortT = (a, b) => (a.time || '99').localeCompare(b.time || '99');
  let s = `${S.trip.title}${d.destination ? ' · ' + d.destination : ''}\n`;
  days.forEach(day => { const acts = X.activities.filter(a => a.day === day).sort(sortT); if (!acts.length) return; s += `\n*${fmtDay(day, { weekday:'long', day:'numeric', month:'short' })}*\n` + acts.map(a => `${a.time ? a.time + '  ' : '- '}${a.title}${a.place ? ' (' + a.place + ')' : ''}`).join('\n') + '\n'; });
  const ideas = X.activities.filter(a => !a.day || !days.includes(a.day)); if (ideas.length) s += `\n*Ideas*\n` + ideas.map(a => `- ${a.title}`).join('\n') + '\n';
  return s + `\nFull plan: ${tripUrl()}`;
}
function settleText() {
  const X = D(); const { bal } = balances(X); const c = cur();
  return `Settling up for ${S.trip.title}\n\n` + transfers(bal).map(t => `${(X.mm[t.from] || {}).name} pays ${(X.mm[t.to] || {}).name} ${money(t.amount, c)}`).join('\n') + `\n\nDetails: ${tripUrl()}`;
}
function downloadIcs() {
  const X = D(); const d = tripData();
  const escI = s => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tripkit//EN','CALSCALE:GREGORIAN','X-WR-CALNAME:' + escI(S.trip.title)];
  let n = 0;
  X.activities.filter(a => parseDay(a.day)).forEach(a => {
    n++; const ymd = a.day.replace(/-/g, '');
    lines.push('BEGIN:VEVENT', 'UID:' + a.id + '@tripkit', 'DTSTAMP:' + stamp);
    if (a.time && /^\d{2}:\d{2}$/.test(a.time)) {
      const [h, mi] = a.time.split(':').map(Number);
      lines.push('DTSTART:' + ymd + 'T' + a.time.replace(':', '') + '00', 'DTEND:' + (h + 1 >= 24 ? ymd + 'T235900' : ymd + 'T' + pad(h + 1) + pad(mi) + '00'));
    } else { const nx = parseDay(a.day); nx.setDate(nx.getDate() + 1); lines.push('DTSTART;VALUE=DATE:' + ymd, 'DTEND;VALUE=DATE:' + isoDay(nx).replace(/-/g, '')); }
    lines.push('SUMMARY:' + escI(a.title), 'LOCATION:' + escI([a.place, d.destination].filter(Boolean).join(', ')), 'DESCRIPTION:' + escI((a.link ? a.link + '\n' : '') + 'Trip plan: ' + tripUrl()), 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  if (!n) { toast('Add plans to specific days first'); return; }
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (S.trip.title.replace(/[^\w\- ]+/g, '').trim() || 'trip') + '.ics';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------- events ----------
const tripEl = $('#trip');
tripEl.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.draft; if (k) S.drafts[k] = e.target.value; });
tripEl.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.draft; if (k) S.drafts[k] = e.target.value; });
tripEl.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, X = D();
  switch (act) {
    case 'share': return shareModal(false);
    case 'install': return install();
    case 'edit-trip': return editTripModal();
    case 'switch': return whoModal();
    case 'open': if (!guard()) return; S.open = el.dataset.key; render(); return window.scrollTo({ top: 0, behavior: 'smooth' });
    case 'add-act': if (!guard()) return; S.open = 'act'; S.drafts['act:day'] = el.dataset.day || ''; render(); return window.scrollTo({ top: 0, behavior: 'smooth' });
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
      const prev = X.votes.find(v => v.id === vid);
      if (prev && prev.choice === opt) return del(vid);
      return put('vote', vid, { poll: pid, member: S.me, choice: opt });
    }
    case 'pack-done': { const p = X.packs.find(x => x.id === el.dataset.id); if (p) put('pack', p.id, { ...strip(p), done: !p.done }); return; }
    case 'claim': {
      const p = X.packs.find(x => x.id === el.dataset.id); if (!p) return;
      if (p.who && p.who !== S.me && !confirm(`${(X.mm[p.who] || {}).name || 'Someone'} is bringing this. Take it over?`)) return;
      return put('pack', p.id, { ...strip(p), who: p.who === S.me ? null : S.me });
    }
    case 'pack-sugg': { const shared = el.dataset.shared === '1'; return put('pack', uid('p'), { text: el.dataset.text, shared, owner: shared ? null : S.me, who: null, done: false }); }
    case 'split-toggle': { const all = X.members.map(m => m.id); const c0 = S.drafts['exp:split'] || all; S.drafts['exp:split'] = c0.includes(el.dataset.id) ? c0.filter(i => i !== el.dataset.id) : [...c0, el.dataset.id]; return render(); }
    case 'split-all': { const all = X.members.map(m => m.id); const c0 = S.drafts['exp:split'] || all; S.drafts['exp:split'] = c0.length === all.length ? [] : all; return render(); }
    case 'settle': {
      const amt = +el.dataset.amt; const from = X.mm[el.dataset.from], to = X.mm[el.dataset.to];
      if (!confirm(`Mark that ${from.name} paid ${to.name} ${money(amt, cur())}?`)) return;
      return put('expense', uid('e'), { title: 'Settle up', amount: amt, paidBy: el.dataset.from, split: [el.dataset.to], settle: true, by: S.me });
    }
    case 'forget': {
      if (!confirm(`Remove “${S.trip.title}” from your trips? It stays for everyone else, and you can rejoin with the link and your PIN.`)) return;
      const id = S.id; forgetTrip(id); leaveTrip(); location.hash = '#/'; toast('Removed from your trips'); return;
    }
    case 'rename': return renameModal(el.dataset.id);
    case 'reset-pin': {
      const id = el.dataset.id, self = id === S.me, nm = (X.mm[id] || {}).name;
      if (!confirm(self ? 'Change your PIN? You’ll pick a new one straight away.' : `Reset ${nm}’s PIN? They’ll set a new one next time they open the trip.`)) return;
      rpc('reset_pin', { p_trip: S.id, p_member: S.me, p_token: S.token, p_target: id })
        .then(async () => { if (self) { const mem = X.mm[id]; signOut(); await refresh(true); pinModal({ ...mem, pinSet: false }); } else { toast(`${nm} can now set a new PIN`); refresh(true); } })
        .catch(e => { if (!authFail(e)) toast(e.message); });
      return;
    }
    case 'del-member': {
      const id = el.dataset.id;
      if (X.expenses.some(x => x.paidBy === id || (x.split || []).includes(id))) { toast('They have costs logged. Remove those first.'); return; }
      if (confirm(`Remove ${(X.mm[id] || {}).name} from the trip?`)) { del(id); if (id === S.me) signOut(); }
      return;
    }
  }
});
tripEl.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
  if (!guard()) return;
  const kind = f.dataset.form; const v = Object.fromEntries(new FormData(f));
  const clear = pre => Object.keys(S.drafts).forEach(k => { if (k.startsWith(pre)) delete S.drafts[k]; });
  if (kind === 'activity') {
    const title = (v.title || '').trim(); if (!title) return;
    let link = (v.link || '').trim(); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
    const day = v.day || '';
    clear('act:'); S.drafts['act:day'] = day; S.open = null;
    put('activity', uid('a'), { day, time: v.time || '', title, place: (v.place || '').trim(), link, by: S.me });
    toast('Added to the plan');
  } else if (kind === 'poll') {
    const q = (v.q || '').trim(); const opts = Object.keys(v).filter(k => /^o\d+$/.test(k)).map(k => v[k].trim()).filter(Boolean);
    if (!q || opts.length < 2) { toast('Add a question and at least two options'); return; }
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
    put('member', uid('m'), { name, color: AV_COLORS[X.members.length % AV_COLORS.length] });
  }
});

route();
})();
