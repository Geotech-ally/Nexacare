/* ════════════════════════════════════════════════════
   NexaCare HMS — UI Utilities
════════════════════════════════════════════════════ */
'use strict';

/* ── BADGE HELPERS ───────────────────────────────── */
function stBadge(s) {
  const map = {
    Active:'bc', Critical:'br', Stable:'bg', Pending:'ba',
    'In Progress':'bs', 'In Transit':'ba', Accepted:'bg',
    Scheduled:'bs', Confirmed:'bc', Urgent:'br',
    Dispensed:'bv', STAT:'br', Processing:'bs', 'No Show':'br',
    Inactive:'bn', Operational:'bg', Closed:'br',
    Draft:'bn', Issued:'bs', Paid:'bg', 'Partially Paid':'ba',
    Overdue:'br', Cancelled:'bn', Completed:'bg', Failed:'br',
    Refunded:'bv',
  };
  return `<span class="badge ${map[s]||'bn'}"><span class="bdot"></span>${s}</span>`;
}

function priBadge(p) {
  const cls  = { routine:'bg', urgent:'ba', stat:'br', emergency:'br' };
  const text = { routine:'ROUTINE', urgent:'URGENT', stat:'STAT', emergency:'EMERG' };
  return `<span class="badge ${cls[p]||'bn'}" style="font-family:var(--font-mono)">${text[p]||p}</span>`;
}

function apptBadge(s) {
  const map = { Confirmed:'bc', 'In Progress':'bs', Urgent:'br', Scheduled:'bn' };
  return `<span class="badge ${map[s]||'bn'}">${s}</span>`;
}

function flagBadge(f) {
  const map = { high:'br', low:'ba', normal:'bg', critical:'br' };
  return `<span class="badge ${map[f]||'bn'}" style="font-family:var(--font-mono)">${f.toUpperCase()}</span>`;
}

function roleBadge(r) {
  const map = {
    Doctor:'bc', 'Health Records Officer':'bs', Patient:'bg',
    'Lab Technician':'ba', Pharmacist:'bv', 'Finance Officer':'bg',
    Cashier:'ba', Administrator:'br',
  };
  return `<span class="badge ${map[r]||'bn'}">${r}</span>`;
}

function fmtKsh(v) {
  return Number(v || 0).toLocaleString('en-KE');
}

function occBar(pct) {
  const col = pct >= 85 ? 'var(--red)' : pct >= 65 ? 'var(--amber)' : 'var(--green)';
  return `<div style="display:flex;align-items:center;gap:8px">
    <div style="flex:1;height:6px;background:var(--bg-4);border-radius:3px;overflow:hidden">
      <div style="width:${pct}%;height:100%;background:${col};border-radius:3px;transition:width .4s"></div>
    </div>
    <span style="font-size:.7rem;font-family:var(--font-mono);color:var(--text-2);width:32px;text-align:right">${pct}%</span>
  </div>`;
}

/* ── AVATAR COLOUR ───────────────────────────────── */
function gradCol(name) {
  const cols = ['var(--cyan)','var(--green)','var(--amber)','var(--red)','var(--violet)','var(--sky)'];
  let h = 0;
  for (const c of name) h = (h << 5) - h + c.charCodeAt(0) | 0;
  return cols[Math.abs(h) % cols.length];
}

/* ── TOAST ───────────────────────────────────────── */
function toast(msg, type = 'inf') {
  const icons = { ok:'✓', err:'✕', inf:'i', wrn:'!' };
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span style="font-family:var(--font-mono);font-size:13px">${icons[type]||'i'}</span><span>${msg}</span>`;
  document.getElementById('toasts').appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(20px)';
    t.style.transition = '.3s';
    setTimeout(() => t.remove(), 300);
  }, 3500);
}

/* ── MODAL ───────────────────────────────────────── */
function openM(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('on'); el.style.display = 'flex'; }
}
function closeM(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('on'); el.style.display = 'none'; }
}

/* ── TABS ────────────────────────────────────────── */
function swTab(group, idx, btn) {
  for (let i = 0; i < 10; i++) {
    const p = document.getElementById(`${group}-${i}`);
    if (p) p.classList.toggle('on', i === idx);
  }
  btn.closest('.tabs').querySelectorAll('.tab').forEach(t => t.classList.remove('on'));
  btn.classList.add('on');
}

/* ── SIDEBAR (mobile) ────────────────────────────── */
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sbOverlay').classList.toggle('on');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sbOverlay').classList.remove('on');
}

/* ── NOTIFICATIONS ───────────────────────────────── */
function renderNotifs() {
  const list = document.getElementById('notifList');
  if (!list) return;
  list.innerHTML = S.notifs.map((n, i) => `
    <div class="np-item ${n.read ? '' : 'unread'}" onclick="readN(${i})">
      <div class="np-ico" style="background:${n.bg||'var(--bg-3)'}">${n.ico}</div>
      <div class="np-body">
        <h4>${n.title}</h4>
        <p>${n.body}</p>
        <div class="np-time">${n.t}</div>
      </div>
    </div>`).join('');

  const unread = S.notifs.filter(n => !n.read).length;
  const cnt = document.getElementById('notifCnt');
  const dot = document.getElementById('tbDot');
  if (cnt) { cnt.textContent = unread; cnt.style.display = unread ? 'inline-flex' : 'none'; }
  if (dot) dot.style.display = unread ? 'block' : 'none';
}

function renderNotifsPage() {
  const wrap = document.getElementById('notifPageList');
  if (!wrap) return;
  wrap.innerHTML = S.notifs.map((n, i) => `
    <div class="np-item ${n.read?'':'unread'}" onclick="readN(${i})" style="border-radius:var(--r-sm);border:1px solid var(--border);margin-bottom:8px">
      <div class="np-ico" style="background:${n.bg||'var(--bg-3)'}">${n.ico}</div>
      <div class="np-body">
        <h4>${n.title}</h4>
        <p>${n.body}</p>
        <div class="np-time">${n.t}</div>
      </div>
    </div>`).join('');
}

function readN(i)   { S.notifs[i].read = true; renderNotifs(); renderNotifsPage(); }
function markRead() { S.notifs.forEach(n => n.read = true); renderNotifs(); renderNotifsPage(); toast('All notifications marked as read', 'inf'); }
function toggleNotif() { document.getElementById('notifPanel').classList.toggle('on'); }

/* ── TOPBAR TITLE HELPER ─────────────────────────── */
function setTopTitle(text) {
  const parts = text.split(' ');
  document.getElementById('ttitle').innerHTML = parts.length > 1
    ? parts.slice(0, -1).join(' ') + ' <span>' + parts.at(-1) + '</span>'
    : `<span>${text}</span>`;
}

/* ── TOGGLE SWITCH ───────────────────────────────── */
function toggleSwitch(el) {
  el.classList.toggle('on');
}

/* ── SECTION NAVIGATION ──────────────────────────── */
function go(id) {
  document.querySelectorAll('.sec').forEach(s => s.classList.remove('on'));
  document.getElementById(id)?.classList.add('on');
  S.sec = id;

  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelector(`[data-sid="${id}"]`)?.classList.add('active');

  const titles = {
    's-dashboard'   : 'Dashboard',
    's-pat-reg'     : 'Patient Registration',
    's-patients'    : 'Patient Records',
    's-appts'       : 'Appointments',
    's-book-appt'   : 'Book Appointment',
    's-lab'         : 'Laboratory',
    's-lab-results' : 'Lab Results',
    's-record-tests': 'Record Results',
    's-pharmacy'    : 'Pharmacy',
    's-dispense'    : 'Dispense Medication',
    's-drug-inv'    : 'Drug Inventory',
    's-stock-mgmt'  : 'Stock Management',
    's-referrals'   : 'Referrals',
    's-users'       : 'User Management',
    's-role-mgmt'   : 'Role Management',
    's-hospital-mgmt':'Hospital Management',
    's-sys-logs'    : 'System Logs',
    's-reports'     : 'Reports',
    's-sys-settings': 'System Settings',
    's-med-records' : 'Medical Records',
    's-finance'     : 'Finance',
    's-revenue'     : 'Revenue Summary',
    's-new-invoice' : 'New Invoice',
    's-my-profile'  : 'My Profile',
    's-notifs'      : 'Notifications',
  };
  setTopTitle(titles[id] || '');

  if (id === 's-dashboard')    initDash();
  if (id === 's-lab')          initLab();
  if (id === 's-pharmacy')     initPharm();
  if (id === 's-referrals')    initRefs();
  if (id === 's-finance')      initFinance();
  if (id === 's-revenue')      initRevenue();
  if (id === 's-new-invoice')  initNewInvoice();
  if (id === 's-users')        initUsers();
  if (id === 's-patients')     renderPats(PATS);
  if (id === 's-appts')        initAppts();
  if (id === 's-pat-reg')      initReg();
  if (id === 's-lab-results')  initLabResults();
  if (id === 's-record-tests') initRecordTests();
  if (id === 's-med-records')  initMedRecords();
  if (id === 's-my-profile')   initMyProfile();
  if (id === 's-book-appt')    initBookAppt();
  if (id === 's-dispense')     initDispense();
  if (id === 's-drug-inv')     initDrugInv();
  if (id === 's-stock-mgmt')   initStockMgmt();
  if (id === 's-role-mgmt')    initRoleMgmt();
  if (id === 's-hospital-mgmt')initHospitalMgmt();
  if (id === 's-sys-logs')     initSysLogs();
  if (id === 's-reports')      initReports();
  if (id === 's-sys-settings') initSysSettings();
  if (id === 's-notifs')       renderNotifsPage();

  if (window.innerWidth < 768) closeSidebar();
}

/* ── PASSWORD STRENGTH ───────────────────────────── */
function initPwStrength() {
  const pw = document.getElementById('rg-pw');
  if (!pw) return;
  pw.addEventListener('input', () => {
    const l = pw.value.length;
    const s = l === 0 ? 0 : l < 5 ? 1 : l < 8 ? 2 : l < 12 ? 3 : 4;
    const bar = document.getElementById('pwbar');
    if (bar) {
      bar.style.width  = ['0%','20%','45%','72%','100%'][s];
      bar.style.background = ['var(--red)','var(--red)','var(--amber)','var(--green)','var(--cyan)'][s];
    }
  });
}

/* ── OUTSIDE CLICK CLOSE ─────────────────────────── */
document.addEventListener('click', e => {
  const np = document.getElementById('notifPanel');
  if (np?.classList.contains('on') && !np.contains(e.target) && !e.target.closest('[onclick*="toggleNotif"]'))
    np.classList.remove('on');

  document.querySelectorAll('.backdrop.on').forEach(m => {
    if (e.target === m) { m.classList.remove('on'); m.style.display = 'none'; }
  });
});
