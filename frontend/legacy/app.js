/* ════════════════════════════════════════════════════
   NexaCare HMS — Application Logic
════════════════════════════════════════════════════ */
'use strict';

/* ── GLOBAL STATE ────────────────────────────────── */
const S = {
  user:    null,
  sec:     's-dashboard',
  regStep: 1,
  regData: {},
  tier:    3,
  notifs:  [],
  charts:  {},
  otp:     null, // used for registration OTP
  token:   null,
};
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:8000';

async function apiFetch(path, options = {}) {
  const headers = options.headers || {};
  if (S.token) headers.Authorization = `Bearer ${S.token}`;
  headers['Content-Type'] = 'application/json';

  const res = await fetch(API_BASE_URL + path, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'API request failed');
  }
  return res.json().catch(() => null);
}


/* ════════════════════════════════════════════════════
   INIT
════════════════════════════════════════════════════ */
function init() {
  showPage('pg-auth');
  const dashDateEl = document.getElementById('dashDate');
  if (dashDateEl) dashDateEl.textContent =
    new Date().toLocaleDateString('en-GB', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  initPwStrength();

  // clear any pending OTP if phone number is edited
  const phInput = document.getElementById('rg-ph');
  if (phInput) {
    phInput.addEventListener('input', () => {
      if (S.otpReg) {
        S.otpReg = null;
        const otpField = document.getElementById('reg-otp-field');
        if (otpField) otpField.style.display = 'none';
        const otpInput = document.getElementById('rg-otp');
        if (otpInput) otpInput.value = '';
      }
    });
  }
}

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('on'));
  document.getElementById(id)?.classList.add('on');
}

/* ════════════════════════════════════════════════════
   AUTH
════════════════════════════════════════════════════ */
function showBox(b) {
  document.getElementById('box-login').style.display = b === 'login' ? '' : 'none';
  document.getElementById('box-reg').style.display   = b === 'reg'   ? '' : 'none';
  
  // Reset forms when switching
  if (b === 'login') {
    resetLoginForm();
  }
  if (b === 'reg') {
    resetRegForm();
  }
}

function resetLoginForm() {
  // clear credential fields
  document.getElementById('li-id').disabled = false;
  document.getElementById('li-pw').disabled = false;
  document.getElementById('li-id').value = '';
  document.getElementById('li-pw').value = '';
  document.getElementById('login-btn').textContent = 'Sign In →';
}

function resetRegForm() {
  ['rg-fn','rg-ln','rg-em','rg-ph','rg-otp','rg-pw','rg-pw2','rg-county','rg-hosp'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const tierEl = document.getElementById('rg-tier');
  if (tierEl) tierEl.value = 'T1';
  const otpField = document.getElementById('reg-otp-field');
  if (otpField) otpField.style.display = 'none';
  S.otpReg = null;
  document.getElementById('regRole').value = '';
  document.querySelectorAll('#regRoles .role-chip').forEach(c => c.classList.remove('sel'));
}

async function doLogin() {
  const id = document.getElementById('li-id').value.trim();
  const pw = document.getElementById('li-pw').value;
  if (!id) { toast('Enter your email or staff ID', 'err'); return; }
  if (!pw) { toast('Enter your password', 'err'); return; }

  try {
    const payload = await apiFetch('/auth/token/', {
      method: 'POST',
      body: JSON.stringify({ username: id, password: pw }),
    });
    S.token = payload.access;

    // Get user info from API if needed or fallback to local map
    let user = USERS.find(u => u.email.toLowerCase() === id.toLowerCase() || u.id.toLowerCase() === id.toLowerCase());
    if (!user) {
      const userInfo = await apiFetch('/users/');
      user = (userInfo || []).find(u => u.email.toLowerCase() === id.toLowerCase());
      if (!user) throw new Error('Not found in user list');
    }

    S.user = { role: user.role, name: user.name };
    setupApp(user.role);
    await loadInitialData();
    showPage('pg-app');
    go('s-dashboard');
    toast(`Welcome back, ${user.name}!`, 'ok');
    resetLoginForm();
  } catch (err) {
    // fallback to local mock login when backend not available
    const user = USERS.find(u => u.email.toLowerCase() === id.toLowerCase() || u.id.toLowerCase() === id.toLowerCase());
    if (!user || pw !== 'Hospital@123') {
      toast('Invalid credentials', 'err');
      return;
    }
    S.user = { role: user.role, name: user.name };
    setupApp(user.role);
    showPage('pg-app');
    go('s-dashboard');
    toast(`Welcome back, ${user.name}! (local mode)`, 'ok');
    resetLoginForm();
  }
}

function quickLogin(role) {
  const user = USERS.find(u => u.role === role && u.status === 'Active');
  if (!user) {
    toast('No active user found for role: '+role, 'err');
    return;
  }
  S.user = { role, name: user.name };
  setupApp(role);
  showPage('pg-app');
  go('s-dashboard');
  toast(`Welcome back, ${user.name}!`, 'ok');
  resetLoginForm();
}

function pickRole(btn) {
  document.querySelectorAll('#regRoles .role-chip').forEach(c => c.classList.remove('sel'));
  btn.classList.add('sel');
  document.getElementById('regRole').value = btn.dataset.r;
}

function doRegister() {
  const role = document.getElementById('regRole').value;
  const fn   = document.getElementById('rg-fn').value.trim();
  const ln   = document.getElementById('rg-ln').value.trim();
  const em   = document.getElementById('rg-em').value.trim();
  const ph   = document.getElementById('rg-ph').value.trim();
  const county = document.getElementById('rg-county').value.trim();
  const tier  = document.getElementById('rg-tier').value;
  const hosp  = document.getElementById('rg-hosp').value.trim();
  const otp  = document.getElementById('rg-otp')?.value.trim();
  const pw   = document.getElementById('rg-pw').value;
  const pw2  = document.getElementById('rg-pw2').value;

  let ok = true;
  const vld = (fieldId, cond) => {
    const f = document.getElementById(fieldId);
    const e = document.getElementById('e-' + fieldId.replace('rg-', ''));
    f.classList.toggle('err', !cond);
    e?.classList.toggle('on', !cond);
    if (!cond) ok = false;
  };

  // basic validations
  vld('rg-fn',  fn);
  vld('rg-ln',  ln);
  vld('rg-em',  em && em.includes('@'));
  vld('rg-ph',  ph && /^[\+]?[0-9\s\-\(\)]{10,}$/.test(ph));
  vld('rg-county', county);
  vld('rg-hosp', hosp);

  // OTP must be requested and entered before account creation
  if (!S.otpReg) {
    toast('Request OTP first before creating an account', 'err');
    vld('rg-otp', false);
    return;
  }

  // OTP validation
  vld('rg-otp', otp && otp === S.otpReg);
  vld('rg-pw',  pw.length >= 8);
  vld('rg-pw2', pw === pw2);

  if (!role) { toast('Select a role', 'err'); return; }
  if (!ok)   return;

  const newUser = {
    username: em || `${fn.toLowerCase()}.${ln.toLowerCase()}`,
    email: em,
    first_name: fn,
    last_name: ln,
    role,
    staff_id: role === 'Patient' ? null : `S-${Date.now()}`,
    department: role === 'Health Records Officer' ? 'Records' : 'General',
    password: pw,
  };

  try {
    const created = await apiFetch('/users/', {
      method: 'POST',
      body: JSON.stringify(newUser),
    });
    USERS.push({
      id: `U-${String(USERS.length + 1).padStart(3,'0')}`,
      name: `${fn} ${ln}`,
      role,
      email: em,
      status: 'Active',
      created: new Date().toISOString().split('T')[0],
      dept: newUser.department,
      _backendId: created.id,
    });
    toast('Account created via Django API – you can now sign in', 'ok');
  } catch (apiErr) {
    console.warn('API user creation failed', apiErr);
    USERS.push({
      id: `U-${String(USERS.length + 1).padStart(3,'0')}`,
      name: `${fn} ${ln}`,
      role,
      email: em,
      status: 'Active',
      created: new Date().toISOString().split('T')[0],
      dept: newUser.department,
    });
    toast('Account created locally – API unavailable', 'warn');
  }

  // reset otp state and hide field
  S.otpReg = null;
  document.getElementById('reg-otp-field').style.display = 'none';
  document.getElementById('rg-otp').value = '';
  showBox('login');
}

function signOut() {
  S.user = null;
  showPage('pg-auth');
  toast('Signed out', 'inf');
}

function sendOTP(phoneNumber) {
  // Mock OTP sending - in a real app, this would integrate with an SMS service
  const otp = Math.floor(100000 + Math.random() * 900000); // Generate 6-digit OTP
  S.otpReg = otp.toString();
  console.log(`OTP sent to ${phoneNumber}: ${otp}`);
  // In production, you would send this via SMS API
  // For demo purposes, we'll just log it
  toast(`OTP ${otp} sent to ${phoneNumber}`, 'inf');
}

/**
 * Handler attached to "Send OTP" button
 */
function requestOtp() {
  const ph = document.getElementById('rg-ph').value.trim();
  if (!ph || !/^[\+]?[0-9\s\-\(\)]{10,}$/.test(ph)) {
    toast('Enter a valid phone number before requesting OTP', 'err');
    document.getElementById('rg-ph').classList.add('err');
    return;
  }
  sendOTP(ph);
  document.getElementById('reg-otp-field').style.display = 'block';
  document.getElementById('rg-otp').focus();
}

async function loadInitialData() {
  if (!S.token) return;
  try {
    const [pats, appts, invs, pays, users] = await Promise.all([
      apiFetch('/patients/'),
      apiFetch('/appointments/'),
      apiFetch('/invoices/'),
      apiFetch('/payments/'),
      apiFetch('/users/'),
    ]);

    if (Array.isArray(pats) && pats.length) {
      PATS.length = 0;
      pats.forEach(p => PATS.push({
        id: p.patient_no || `P-${String(p.id).padStart(3,'0')}`,
        name: p.full_name || `${p.full_name || ''}`.trim() || 'Unknown',
        age: p.date_of_birth ? Math.max(new Date().getFullYear() - new Date(p.date_of_birth).getFullYear(), 0) : 0,
        sex: p.gender ? p.gender.charAt(0).toUpperCase() : 'U',
        cond: p.medical_history || 'Unknown',
        visit: p.date_of_birth ? new Date(p.date_of_birth).toLocaleDateString('en-GB') : '—',
        status: p.status || 'Active',
        blood: p.blood_type || 'Unknown',
        ph: p.phone || '',
        dob: p.date_of_birth || '',
        ins: p.insurance_provider || '',
        allergy: p.allergies || 'None',
        _backendId: p.id,
      }));
    }

    if (Array.isArray(appts) && appts.length) {
      APPTS.length = 0;
      appts.forEach(a => {
        const dateObj = new Date(a.scheduled_at);
        APPTS.push({
          t: dateObj.toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit' }),
          p: a.patient?.full_name || a.patient?.patient_no || 'Unknown',
          d: a.doctor?.username || 'Unassigned',
          type: a.reason || 'General Consultation',
          s: a.status || 'Scheduled',
          _backendId: a.id,
          _patientBackendId: a.patient?.id,
        });
      });
    }

    if (Array.isArray(invs) && invs.length) {
      FIN_INVOICES.length = 0;
      invs.forEach(i => {
        FIN_INVOICES.push({
          id: i.invoice_no,
          patient: i.patient?.full_name || i.patient?.patient_no || 'Unknown',
          service: i.notes || 'General Service',
          total: i.total_amount || 0,
          balance: i.balance || 0,
          status: i.status || 'Draft',
          due: i.due_date || 'N/A',
          preferred_payment_method: i.preferred_payment_method || '',
          _backendId: i.id,
        });
      });
    }

    if (Array.isArray(pays) && pays.length) {
      FIN_PAYMENTS.length = 0;
      pays.forEach(p => FIN_PAYMENTS.push({
        id: p.payment_no,
        patient: p.patient?.full_name || p.patient?.patient_no || 'Unknown',
        invoice: p.invoice?.invoice_no || '',
        amount: p.amount || 0,
        method: p.payment_method || 'Unknown',
        status: p.status || 'Pending',
        date: p.transaction_ref || '',
        _backendId: p.id,
      }));
    }

    if (Array.isArray(users) && users.length) {
      USERS.length = 0;
      users.forEach(u => USERS.push({
        id: `U-${String(u.id).padStart(3,'0')}`,
        name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username,
        role: u.role || 'Patient',
        email: u.email || '',
        status: 'Active',
        created: '',
        dept: u.department || 'General',
        _backendId: u.id,
      }));
    }

    console.log('Loaded initial data from Django API');
  } catch (err) {
    console.warn('Could not load data from Django API, using local mocks.', err);
  }
}


/* ════════════════════════════════════════════════════
   APP SETUP
════════════════════════════════════════════════════ */
function setupApp(role) {
  const cfg   = ROLE_CFG[role] || ROLE_CFG.Doctor;
  const inits = S.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  document.getElementById('sbAv').textContent      = cfg.av || inits;
  document.getElementById('sbAv').style.background = cfg.col;
  document.getElementById('sbName').textContent    = (cfg.pfx ? cfg.pfx + ' ' : '') + S.user.name;
  document.getElementById('sbRole').textContent    = role.toUpperCase();
  document.getElementById('tbAv').textContent      = inits;
  document.getElementById('tbAv').style.background = cfg.col;

  const h  = new Date().getHours();
  const gw = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  const fn = S.user.name.split(' ')[0];
  document.getElementById('dashGreet').innerHTML =
    `Good ${gw}, <span>${cfg.pfx ? cfg.pfx + ' ' : ''}${fn}</span>`;

  const ctaMap = {
    Doctor:'New Prescription', Pharmacist:'Dispense Rx',
    'Lab Technician':'New Request', Administrator:'Add Staff',
    'Health Records Officer':'Register Patient',
  };
  document.getElementById('ctaLbl').textContent = ctaMap[role] || 'New Patient';

  const nav = document.getElementById('sbNav');
  nav.innerHTML = '<div class="nav-section">Navigation</div>' +
    cfg.nav.map(n => `
      <div class="nav-item${n.id === 's-dashboard' ? ' active' : ''}" data-sid="${n.id}" onclick="go('${n.id}')">
        <span class="ni">${n.i}</span>
        <span>${n.l}</span>
        ${n.badge ? `<span class="nbadge">${n.badge}</span>` : ''}
      </div>`).join('') +
    `<div class="nav-section" style="margin-top:8px">Account</div>
     <div class="nav-item" data-sid="s-my-profile" onclick="go('s-my-profile')">
       <span class="ni">👤</span><span>My Profile</span>
     </div>`;

  ['apptPat','labPat','rxPat','refPat','dispPat'].forEach(sid => {
    const el = document.getElementById(sid);
    if (!el) return;
    el.innerHTML = '<option value="">Select patient…</option>' +
      PATS.map(p => `<option value="${p.id}">${p.name} (${p.id})</option>`).join('');
  });

  buildStats(cfg.stats);
  S.notifs = [...NOTIFS_BASE];
  renderNotifs();
}

/* ════════════════════════════════════════════════════
   DASHBOARD
════════════════════════════════════════════════════ */
function buildStats(stats) {
  document.getElementById('statsGrid').innerHTML = stats.map(s => `
    <div class="stat-card ${s.c}">
      <div class="s-ico ${s.si}">${s.i}</div>
      <div class="s-val">${s.v}</div>
      <div class="s-lbl">${s.l}</div>
      <div class="s-chg ${s.d === 'up' ? 'up' : s.d === 'dn' ? 'dn' : 'neu'}">
        ${s.d === 'up' ? '↑' : s.d === 'dn' ? '↓' : '·'} ${s.ch}
      </div>
    </div>`).join('');
}

function initDash() {
  renderDashTbl();
  renderApptMini();
  setTimeout(buildCharts, 80);
}

function renderDashTbl() {
  const role  = S.user?.role;
  const thead = document.getElementById('dTblHead');
  const tbody = document.getElementById('dTblBody');
  const lbl   = document.getElementById('dTblLbl');

  if (!thead || !tbody || !lbl) return;

  if (role === 'Lab Technician') {
    lbl.textContent = 'Pending Lab Requests';
    thead.innerHTML = '<tr><th>Patient</th><th>Tests</th><th>Priority</th><th>Status</th></tr>';
    tbody.innerHTML = LABQ.map(r => `
      <tr>
        <td>${r.p}</td><td>${r.t}</td>
        <td>${priBadge(r.pri)}</td><td>${stBadge(r.s)}</td>
      </tr>`).join('');
  } else if (role === 'Pharmacist') {
    lbl.textContent = 'Pending Prescriptions';
    thead.innerHTML = '<tr><th>Patient</th><th>Drug(s)</th><th>Doctor</th><th>Status</th></tr>';
    tbody.innerHTML = RXS.map(r => `
      <tr>
        <td>${r.p}</td>
        <td style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.d}</td>
        <td>${r.doc}</td><td>${stBadge(r.s)}</td>
      </tr>`).join('');
  } else if (role === 'Patient') {
    lbl.textContent = 'My Upcoming Appointments';
    thead.innerHTML = '<tr><th>Time</th><th>Doctor</th><th>Type</th><th>Status</th></tr>';
    tbody.innerHTML = APPTS.slice(0, 3).map(a => `
      <tr>
        <td style="font-family:var(--font-mono)">${a.t}</td>
        <td>${a.d}</td><td>${a.type}</td><td>${apptBadge(a.s)}</td>
      </tr>`).join('');
  } else if (role === 'Finance Officer' || role === 'Cashier') {
    lbl.textContent = 'Billing Queue';
    thead.innerHTML = '<tr><th>Invoice</th><th>Patient</th><th>Balance</th><th>Due</th><th>Status</th></tr>';
    tbody.innerHTML = FIN_INVOICES.map(inv => `
      <tr>
        <td style="font-family:var(--font-mono)">${inv.id}</td>
        <td>${inv.patient}</td>
        <td>KSh ${fmtKsh(inv.balance)}</td>
        <td>${inv.due}</td>
        <td>${stBadge(inv.status)}</td>
      </tr>`).join('');
  } else {
    lbl.textContent = 'Recent Patients';
    thead.innerHTML = '<tr><th>Patient</th><th>ID</th><th>Condition</th><th>Status</th><th></th></tr>';
    tbody.innerHTML = PATS.slice(0, 5).map(p => `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:9px">
            <div class="tav" style="background:${gradCol(p.name)}">${p.name.split(' ').map(n=>n[0]).join('')}</div>
            ${p.name}
          </div>
        </td>
        <td><code>${p.id}</code></td>
        <td>${p.cond}</td>
        <td>${stBadge(p.status)}</td>
        <td><button class="btn btn-ghost btn-xs" onclick="openPat('${p.id}')">↗</button></td>
      </tr>`).join('');
  }
}

function renderApptMini() {
  const tb = document.getElementById('apptTbl');
  if (!tb) return;
  tb.innerHTML = APPTS.slice(0, 5).map(a => `
    <tr>
      <td style="font-family:var(--font-mono)">${a.t}</td>
      <td>${a.p}</td>
      <td style="font-size:.75rem;color:var(--text-3)">${a.type}</td>
      <td>${apptBadge(a.s)}</td>
    </tr>`).join('');
}

function buildCharts() {
  const role = S.user?.role;
  Object.values(S.charts).forEach(c => c?.destroy());
  S.charts = {};
  const ctx1 = document.getElementById('cLine');
  const ctx2 = document.getElementById('cDough');
  if (!ctx1 || !ctx2 || typeof Chart === 'undefined') return;

  const labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const ds = role === 'Lab Technician'
    ? [{ label:'Tests Processed', data:[12,18,15,22,19,8,5], borderColor:'#ffb347', backgroundColor:'rgba(255,179,71,.08)', fill:true, tension:.4, pointRadius:3, pointBackgroundColor:'#ffb347' }]
    : role === 'Pharmacist'
    ? [{ label:'Prescriptions Dispensed', data:[9,14,11,16,13,5,3], borderColor:'#a78bfa', backgroundColor:'rgba(167,139,250,.08)', fill:true, tension:.4, pointRadius:3, pointBackgroundColor:'#a78bfa' }]
    : [
        { label:'Patients',     data:[18,22,20,28,24,15,10], borderColor:'#00d4ff', backgroundColor:'rgba(0,212,255,.06)', fill:true, tension:.4, pointRadius:3, pointBackgroundColor:'#00d4ff' },
        { label:'Appointments', data:[12,15,14,20,18,9,6],   borderColor:'#1adb8a', backgroundColor:'transparent',        tension:.4, pointRadius:3, pointBackgroundColor:'#1adb8a', borderDash:[4,3] },
      ];

  const baseOpts = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ display:true, position:'top', labels:{ color:'#8b949e', boxWidth:10, font:{ size:10 } } } },
    scales:{
      y:{ grid:{ color:'rgba(255,255,255,.04)' }, ticks:{ color:'#4a5568', font:{ size:10 } } },
      x:{ grid:{ display:false },                 ticks:{ color:'#4a5568', font:{ size:10 } } },
    },
  };
  S.charts.line  = new Chart(ctx1, { type:'line', data:{ labels, datasets:ds }, options:baseOpts });
  S.charts.dough = new Chart(ctx2, {
    type:'doughnut',
    data:{
      labels:['General','Cardiology','Paediatrics','Obs/Gyn','Surgery','Other'],
      datasets:[{ data:[28,22,16,14,12,8], backgroundColor:['#00d4ff','#1adb8a','#ffb347','#ff4d6d','#a78bfa','#38bdf8'], borderWidth:0, hoverOffset:6 }],
    },
    options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'right', labels:{ color:'#8b949e', boxWidth:10, font:{ size:10 } } } }, cutout:'62%' },
  });
}

function dashAction() {
  const map = {
    Doctor:'s-pharmacy', Pharmacist:'s-dispense',
    'Lab Technician':'s-lab', Administrator:'s-pat-reg', 'Health Records Officer':'s-pat-reg',
    'Finance Officer':'s-finance', Cashier:'s-finance',
    Patient:'s-book-appt',
  };
  go(map[S.user?.role] || 's-pat-reg');
}

/* ════════════════════════════════════════════════════
   FINANCE
════════════════════════════════════════════════════ */
function initFinance() {
  const wrap = document.getElementById('financeWrap');
  if (!wrap) return;

  const openInvoices = FIN_INVOICES.filter(inv => inv.balance > 0);
  const priorityInvoices = [...openInvoices]
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 3);

  wrap.innerHTML = `
    <div class="g2">
      <div class="card">
        <div class="card-hd">
          <h3>Invoice Register</h3>
          <span class="badge ba">${openInvoices.length} open</span>
        </div>
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>Invoice</th><th>Patient</th><th>Service</th><th>Total</th><th>Balance</th><th>Status</th></tr></thead>
            <tbody>
              ${FIN_INVOICES.map(inv => `
              <tr>
                <td style="font-family:var(--font-mono)">${inv.id}</td>
                <td>${inv.patient}</td>
                <td>${inv.service}</td>
                <td>KSh ${fmtKsh(inv.total)}</td>
                <td>KSh ${fmtKsh(inv.balance)}</td>
                <td>${stBadge(inv.status)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <div class="card mb-1">
          <div class="card-hd"><h3>Collection Queue</h3></div>
          <div class="tbl-wrap">
            <table>
              <thead><tr><th>Receipt</th><th>Patient</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                ${FIN_PAYMENTS.map(pay => `
                <tr>
                  <td style="font-family:var(--font-mono)">${pay.id}</td>
                  <td>${pay.patient}</td>
                  <td>${pay.method}</td>
                  <td>KSh ${fmtKsh(pay.amount)}</td>
                  <td>${stBadge(pay.status)}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="card">
          <div class="card-hd"><h3>Follow-up Priorities</h3></div>
          <div class="card-bd">
            ${priorityInvoices.map(inv => `
              <div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)">
                <div>
                  <div style="font-weight:700">${inv.patient}</div>
                  <div style="font-size:.75rem;color:var(--text-2)">${inv.service} • due ${inv.due}</div>
                </div>
                <div style="text-align:right">
                  <div style="font-family:var(--font-mono);color:var(--amber)">KSh ${fmtKsh(inv.balance)}</div>
                  <div>${stBadge(inv.status)}</div>
                </div>
              </div>`).join('')}
            ${priorityInvoices.length === 0 ? '<p style="color:var(--text-2);font-size:.84rem">No invoices need follow-up right now.</p>' : ''}
          </div>
        </div>
      </div>
    </div>`;
}

function initRevenue() {
  const wrap = document.getElementById('revenueWrap');
  if (!wrap) return;

  const completedPayments = FIN_PAYMENTS.filter(payment => payment.status === 'Completed');
  const totalRevenue = completedPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const outstanding = FIN_INVOICES.reduce((sum, inv) => sum + inv.balance, 0);
  const byMethod = completedPayments.reduce((acc, payment) => {
    acc[payment.method] = (acc[payment.method] || 0) + payment.amount;
    return acc;
  }, {});

  wrap.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card sc-green"><div class="s-ico si-green">💰</div><div class="s-val">KSh ${fmtKsh(totalRevenue)}</div><div class="s-lbl">Collected Revenue</div><div class="s-chg up">↑ Completed payments</div></div>
      <div class="stat-card sc-amber"><div class="s-ico si-amber">🧾</div><div class="s-val">KSh ${fmtKsh(outstanding)}</div><div class="s-lbl">Outstanding Balance</div><div class="s-chg dn">↓ Requires follow-up</div></div>
      <div class="stat-card sc-sky"><div class="s-ico si-sky">💳</div><div class="s-val">${FIN_PAYMENTS.length}</div><div class="s-lbl">Payments Logged</div><div class="s-chg neu">· All channels</div></div>
      <div class="stat-card sc-red"><div class="s-ico si-red">⚠</div><div class="s-val">${FIN_INVOICES.filter(inv => inv.status === 'Overdue').length}</div><div class="s-lbl">Overdue Invoices</div><div class="s-chg dn">↓ Escalate collection</div></div>
    </div>
    <div class="g2">
      <div class="card">
        <div class="card-hd"><h3>Collections by Method</h3></div>
        <div class="card-bd">
          ${Object.entries(byMethod).map(([method, amount]) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border)">
              <span>${method}</span>
              <strong style="font-family:var(--font-mono)">KSh ${fmtKsh(amount)}</strong>
            </div>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><h3>Invoice Mix</h3></div>
        <div class="card-bd">
          ${['Paid', 'Partially Paid', 'Issued', 'Overdue'].map(status => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border)">
              <span>${stBadge(status)}</span>
              <strong>${FIN_INVOICES.filter(inv => inv.status === status).length}</strong>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

function initNewInvoice() {
  // Populate patient select
  const patSel = document.getElementById('invPat');
  if (patSel) {
    patSel.innerHTML = '<option value="">Select patient...</option>' +
      PATS.map(p => `<option value="${p.id}">${p.name} (${p.id})</option>`).join('');
  }

  // Populate appointment select (for selected patient)
  const apptSel = document.getElementById('invAppt');
  if (apptSel) {
    apptSel.innerHTML = '<option value="">Select appointment...</option>';
  }

  // On patient change, update appointments
  patSel?.addEventListener('change', () => {
    const patId = patSel.value;
    if (patId) {
      const patAppts = APPTS.filter(a => a.patient_id == patId && a.status === 'Scheduled');
      apptSel.innerHTML = '<option value="">Select appointment...</option>' +
        patAppts.map(a => `<option value="${a.id}">${a.service} - ${a.date} ${a.time}</option>`).join('');
    } else {
      apptSel.innerHTML = '<option value="">Select appointment...</option>';
    }
  });
}

async function submitInvoice() {
  const patId = document.getElementById('invPat').value;
  const amt = document.getElementById('invAmt').value;
  const due = document.getElementById('invDue').value;
  const apptId = document.getElementById('invAppt').value;
  const payMeth = document.getElementById('invPayMeth').value;
  const notes = document.getElementById('invNotes').value;

  if (!patId || !amt) {
    toast('Patient and amount are required', 'err');
    return;
  }

  const patient = PATS.find(p => p.id === patId);
  const data = {
    patient: patient?._backendId || patient?.id || null,
    total_amount: parseFloat(amt),
    due_date: due || null,
    notes: notes || null,
    preferred_payment_method: payMeth || null,
  };

  try {
    const invoice = await apiFetch('/invoices/', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    FIN_INVOICES.unshift({
      id: invoice.invoice_no || `INV-${Math.random().toString(36).substring(2,10).toUpperCase()}`,
      patient: patient?.name || 'Unknown',
      service: notes || 'Service',
      total: parseFloat(amt),
      balance: parseFloat(amt),
      status: 'Issued',
      due: due || 'N/A',
      preferred_payment_method: payMeth,
      _backendId: invoice.id,
    });

    toast('Invoice created successfully via Django API!', 'ok');
  } catch (err) {
    FIN_INVOICES.unshift({
      id: `INV-${Math.random().toString(36).substring(2,10).toUpperCase()}`,
      patient: patient?.name || 'Unknown',
      service: notes || 'Service',
      total: parseFloat(amt),
      balance: parseFloat(amt),
      status: 'Issued',
      due: due || 'N/A',
      preferred_payment_method: payMeth,
    });
    toast('Invoice saved locally; API unavailable', 'warn');
  }

  go('s-finance');
}

/* ════════════════════════════════════════════════════
   MY PROFILE
════════════════════════════════════════════════════ */
function initMyProfile() {
  const role = S.user?.role;
  const cfg  = ROLE_CFG[role] || ROLE_CFG.Doctor;
  const pat  = PATS.find(p => p.name === S.user.name);
  const wrap = document.getElementById('profileWrap');
  if (!wrap) return;

  wrap.innerHTML = `
    <div class="profile-header">
      <div class="profile-av" style="background:${cfg.col}">${cfg.av}</div>
      <div class="profile-info">
        <h2>${(cfg.pfx ? cfg.pfx + ' ' : '') + S.user.name}</h2>
        <p>${role}</p>
        <div class="info-row">
          ${stBadge('Active')}
          <code style="font-size:.72rem">${pat ? pat.id : 'U-001'}</code>
          ${pat ? `<span style="font-size:.76rem;color:var(--text-2)">${pat.ph}</span>` : ''}
        </div>
      </div>
      <button class="btn btn-ghost btn-sm" style="margin-left:auto" onclick="toast('Edit mode — coming soon','inf')">✏ Edit Profile</button>
    </div>

    <div class="g2">
      <div class="card">
        <div class="card-hd"><h3>Personal Information</h3></div>
        <div class="card-bd">
          ${pat ? `
          <div class="pt-info-grid">
            ${[['Full Name', pat.name],['Date of Birth', pat.dob],['Gender', pat.sex === 'F' ? 'Female' : 'Male'],['Phone', pat.ph],['Blood Group', pat.blood],['Insurance', pat.ins],['Known Allergies', pat.allergy],['Status', pat.status]].map(([l,v]) => `
            <div class="pif"><div class="pif-lbl">${l}</div><div class="pif-val">${v||'—'}</div></div>`).join('')}
          </div>` : `<p style="color:var(--text-2);font-size:.84rem">Staff member profile — edit to update personal information.</p>`}
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><h3>Account Security</h3></div>
        <div class="card-bd">
          <div class="fld"><label>Current Password</label><input type="password" class="inp" placeholder="••••••••"></div>
          <div class="fld"><label>New Password</label><input type="password" class="inp" placeholder="Min 8 characters"></div>
          <div class="fld"><label>Confirm New Password</label><input type="password" class="inp" placeholder="Repeat password"></div>
          <button class="btn btn-primary btn-full" onclick="toast('Password updated!','ok')">🔒 Update Password</button>
        </div>
      </div>
    </div>`;
}

/* ════════════════════════════════════════════════════
   PATIENT REGISTRATION WIZARD
════════════════════════════════════════════════════ */
const WIZ_FORMS = {
  1: () => `
    <h3 style="margin-bottom:18px;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--text-3);font-family:var(--font-mono)">// Personal Information</h3>
    <div class="fld-row">
      <div class="fld"><label>First Name *</label><input id="pr-fn"  type="text"  class="inp" placeholder="Jane"    value="${S.regData.fn||''}"></div>
      <div class="fld"><label>Last Name *</label> <input id="pr-ln"  type="text"  class="inp" placeholder="Doe"     value="${S.regData.ln||''}"></div>
    </div>
    <div class="fld-row">
      <div class="fld"><label>Date of Birth *</label><input id="pr-dob" type="date" class="inp" value="${S.regData.dob||''}"></div>
      <div class="fld"><label>Gender *</label>
        <select id="pr-sex" class="inp">
          <option value="">Select…</option>
          <option ${S.regData.sex==='Male'?'selected':''}>Male</option>
          <option ${S.regData.sex==='Female'?'selected':''}>Female</option>
          <option ${S.regData.sex==='Other'?'selected':''}>Other</option>
        </select>
      </div>
    </div>
    <div class="fld-row">
      <div class="fld"><label>National ID</label><input id="pr-nid" type="text" class="inp" placeholder="12345678" value="${S.regData.nid||''}"></div>
      <div class="fld"><label>Phone *</label>   <input id="pr-ph"  type="tel"  class="inp" placeholder="+254 7XX XXXX" value="${S.regData.ph||''}"></div>
    </div>
    <div class="fld-row">
      <div class="fld"><label>Email</label>          <input id="pr-em"  type="email" class="inp" placeholder="patient@email.com" value="${S.regData.em||''}"></div>
      <div class="fld"><label>Marital Status</label>
        <select id="pr-mar" class="inp"><option>Single</option><option>Married</option><option>Divorced</option><option>Widowed</option></select>
      </div>
    </div>
    <div class="fld"><label>Home Address</label><textarea id="pr-addr" class="inp" rows="2" placeholder="Street, City, County…">${S.regData.addr||''}</textarea></div>`,

  2: () => `
    <h3 style="margin-bottom:18px;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--text-3);font-family:var(--font-mono)">// Medical Information</h3>
    <div class="fld-row">
      <div class="fld"><label>Blood Group</label>
        <select id="pr-bg" class="inp"><option>Unknown</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option><option>O+</option><option>O-</option></select>
      </div>
      <div class="fld"><label>Insurance Provider</label><input id="pr-ins" type="text" class="inp" placeholder="NHIF, AAR…" value="${S.regData.ins||''}"></div>
    </div>
    <div class="fld"><label>Insurance / Member Number</label><input id="pr-insn" type="text" class="inp" placeholder="Policy number" value="${S.regData.insn||''}"></div>
    <div class="fld"><label>Known Allergies</label><textarea id="pr-allg"  class="inp" rows="2" placeholder="e.g. Penicillin, NSAIDs — or 'None'">${S.regData.allg||''}</textarea></div>
    <div class="fld"><label>Chronic Conditions</label><textarea id="pr-chron" class="inp" rows="2" placeholder="e.g. Hypertension, Diabetes">${S.regData.chron||''}</textarea></div>
    <div class="fld-row">
      <div class="fld"><label>Referring Doctor</label><input id="pr-rd"   type="text" class="inp" placeholder="If referred" value="${S.regData.rd||''}"></div>
      <div class="fld"><label>Department</label>
        <select id="pr-dept" class="inp"><option>General Practice</option><option>Cardiology</option><option>Paediatrics</option><option>Obs &amp; Gyn</option><option>Surgery</option><option>Orthopaedics</option></select>
      </div>
    </div>`,

  3: () => `
    <h3 style="margin-bottom:18px;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--text-3);font-family:var(--font-mono)">// Emergency Contact</h3>
    <div class="fld-row">
      <div class="fld"><label>Contact Name *</label><input id="pr-ecn" type="text" class="inp" placeholder="Full name" value="${S.regData.ecn||''}"></div>
      <div class="fld"><label>Relationship</label>
        <select id="pr-ecr" class="inp"><option>Spouse</option><option>Parent</option><option>Child</option><option>Sibling</option><option>Friend</option><option>Other</option></select>
      </div>
    </div>
    <div class="fld-row">
      <div class="fld"><label>Phone *</label>   <input id="pr-ecp"  type="tel" class="inp" placeholder="+254 7XX" value="${S.regData.ecp||''}"></div>
      <div class="fld"><label>Alt Phone</label> <input id="pr-ecp2" type="tel" class="inp" placeholder="Optional"  value="${S.regData.ecp2||''}"></div>
    </div>
    <div class="fld"><label>Address</label><textarea id="pr-ecaddr" class="inp" rows="2" placeholder="Contact's address">${S.regData.ecaddr||''}</textarea></div>`,

  4: () => {
    const d = S.regData;
    const row = (l, v) => `<div class="pif"><div class="pif-lbl">${l}</div><div class="pif-val">${v||'—'}</div></div>`;
    return `
      <h3 style="margin-bottom:18px;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--text-3);font-family:var(--font-mono)">// Review &amp; Confirm</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        <div style="border:1px solid var(--border);border-radius:var(--r-sm);padding:14px">
          <div style="font-size:.62rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--cyan);font-family:var(--font-mono);margin-bottom:10px">Personal</div>
          ${row('Name',`${d.fn||''} ${d.ln||''}`)}${row('DOB',d.dob)}${row('Gender',d.sex)}${row('Phone',d.ph)}${row('Email',d.em)}
        </div>
        <div style="border:1px solid var(--border);border-radius:var(--r-sm);padding:14px">
          <div style="font-size:.62rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--cyan);font-family:var(--font-mono);margin-bottom:10px">Medical</div>
          ${row('Blood Group',d.bg||'Unknown')}${row('Insurance',d.ins)}${row('Allergies',d.allg||'None')}${row('Chronic',d.chron||'None')}
        </div>
        <div style="border:1px solid var(--border);border-radius:var(--r-sm);padding:14px">
          <div style="font-size:.62rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--cyan);font-family:var(--font-mono);margin-bottom:10px">Emergency Contact</div>
          ${row('Name',d.ecn)}${row('Phone',d.ecp)}${row('Relation',d.ecr)}
        </div>
      </div>
      <div style="background:var(--cyan-dim);border:1px solid var(--cyan-border);border-radius:var(--r-sm);padding:13px;margin-top:14px;display:flex;gap:10px;align-items:flex-start">
        <span style="color:var(--cyan);flex-shrink:0">ℹ</span>
        <p style="font-size:.79rem;color:var(--text-2);line-height:1.55">Confirm all information is accurate. A unique Patient ID will be auto-generated on submission.</p>
      </div>`;
  },
};

function initReg() {
  S.regStep = 1; S.regData = {};
  renderWiz();
}

function renderWiz() {
  document.getElementById('wizBody').innerHTML = WIZ_FORMS[S.regStep]();
  for (let i = 1; i <= 4; i++) {
    const ws = document.getElementById(`ws${i}`);
    if (!ws) continue;
    ws.classList.remove('act','done');
    if (i < S.regStep)      ws.classList.add('done');
    else if (i === S.regStep) ws.classList.add('act');
  }
  document.getElementById('wizBack').style.display = S.regStep > 1 ? '' : 'none';
  document.getElementById('wizNext').textContent   = S.regStep === 4 ? '✓ Register Patient' : 'Continue →';
}

function regNext() {
  if (S.regStep === 1) {
    const fn = document.getElementById('pr-fn')?.value.trim();
    const ln = document.getElementById('pr-ln')?.value.trim();
    const ph = document.getElementById('pr-ph')?.value.trim();
    if (!fn || !ln || !ph) { toast('Fill in required fields', 'err'); return; }
    S.regData = { ...S.regData, fn, ln,
      dob:document.getElementById('pr-dob')?.value,
      sex:document.getElementById('pr-sex')?.value,
      nid:document.getElementById('pr-nid')?.value,
      ph, em:document.getElementById('pr-em')?.value,
      addr:document.getElementById('pr-addr')?.value,
    };
  } else if (S.regStep === 2) {
    S.regData = { ...S.regData,
      bg:document.getElementById('pr-bg')?.value,
      ins:document.getElementById('pr-ins')?.value,
      insn:document.getElementById('pr-insn')?.value,
      allg:document.getElementById('pr-allg')?.value,
      chron:document.getElementById('pr-chron')?.value,
      rd:document.getElementById('pr-rd')?.value,
    };
  } else if (S.regStep === 3) {
    const ecn = document.getElementById('pr-ecn')?.value.trim();
    const ecp = document.getElementById('pr-ecp')?.value.trim();
    if (!ecn || !ecp) { toast('Enter emergency contact details', 'err'); return; }
    S.regData = { ...S.regData, ecn, ecp,
      ecp2:document.getElementById('pr-ecp2')?.value,
      ecr:document.getElementById('pr-ecr')?.value,
      ecaddr:document.getElementById('pr-ecaddr')?.value,
    };
  } else if (S.regStep === 4) {
    const newId = `P-${String(PATS.length + 1).padStart(3,'0')}`;
    const patientPayload = {
      patient_no: newId,
      full_name: `${S.regData.fn} ${S.regData.ln}`,
      date_of_birth: S.regData.dob || null,
      gender: S.regData.sex || 'Unknown',
      national_id: S.regData.nid || '',
      phone: S.regData.ph || '',
      email: S.regData.em || '',
      address: S.regData.addr || '',
      emergency_contact_name: S.regData.ecn || '',
      emergency_contact_phone: S.regData.ecp || '',
      allergies: S.regData.allg || '',
      insurance_provider: S.regData.ins || '',
      insurance_number: S.regData.insn || '',
      medical_history: S.regData.chron || '',
      status: 'Active',
    };

    try {
      const newPatient = await apiFetch('/patients/', {
        method: 'POST',
        body: JSON.stringify(patientPayload),
      });
      PATS.push({
        id: newPatient.patient_no || newId,
        name: newPatient.full_name || `${S.regData.fn} ${S.regData.ln}`,
        age: newPatient.date_of_birth ? Math.max(new Date().getFullYear() - new Date(newPatient.date_of_birth).getFullYear(),0) : 0,
        sex: newPatient.gender?.charAt(0).toUpperCase() || 'U',
        cond: newPatient.medical_history || 'New Patient',
        visit: 'Today',
        status: newPatient.status || 'Active',
        blood: newPatient.blood_type || 'Unknown',
        ph: newPatient.phone || S.regData.ph,
        dob: newPatient.date_of_birth || S.regData.dob,
        ins: newPatient.insurance_provider || S.regData.ins,
        allergy: newPatient.allergies || S.regData.allg,
        _backendId: newPatient.id,
      });
      toast(`Patient ${newId} registered successfully via Django API! 🎉`, 'ok');
    } catch (err) {
      PATS.push({
        id: newId, name:`${S.regData.fn} ${S.regData.ln}`, age:0, sex:S.regData.sex?.[0]||'?',
        cond:'New Patient', visit:'Today', status:'Active',
        blood:S.regData.bg||'Unknown', ph:S.regData.ph, dob:S.regData.dob,
        ins:S.regData.ins||'—', allergy:S.regData.allg||'None',
      });
      toast(`Patient ${newId} registered locally; API unavailable`, 'warn');
    }

    S.regStep = 1; S.regData = {};
    setTimeout(() => go('s-patients'), 800);
    return;
  }
  S.regStep++;
  renderWiz();
}

function regPrev() {
  if (S.regStep > 1) { S.regStep--; renderWiz(); }
}

/* ════════════════════════════════════════════════════
   PATIENT RECORDS
════════════════════════════════════════════════════ */
function renderPats(list) {
  const tbody = document.getElementById('patTbl');
  const cnt   = document.getElementById('patCnt');
  if (!tbody) return;
  tbody.innerHTML = list.map(p => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:9px">
          <div class="tav" style="background:${gradCol(p.name)}">${p.name.split(' ').map(n=>n[0]).join('')}</div>
          <div>
            <div style="font-weight:600;color:var(--text);font-size:.83rem">${p.name}</div>
            <div style="font-size:.72rem;color:var(--text-3);font-family:var(--font-mono)">${p.ph}</div>
          </div>
        </div>
      </td>
      <td><code>${p.id}</code></td>
      <td style="font-family:var(--font-mono)">${p.age}y / ${p.sex}</td>
      <td>${p.cond}</td>
      <td style="font-family:var(--font-mono);font-size:.75rem;color:var(--text-3)">${p.visit}</td>
      <td>${stBadge(p.status)}</td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn btn-ghost btn-xs" onclick="openPat('${p.id}')">↗ View</button>
          ${S.user?.role !== 'Patient' ? `<button class="btn btn-ghost btn-xs" onclick="toast('Edit — coming soon','inf')">✏</button>` : ''}
          ${S.user?.role === 'Administrator' ? `<button class="btn btn-ghost btn-xs" onclick="markPatientDeceased('${p.id}')">☠ Mark Deceased</button>` : ''}
        </div>
      </td>
    </tr>`).join('');
  if (cnt) cnt.textContent = `${list.length} / ${PATS.length} patients`;
}

function filterPat(q) {
  renderPats(!q ? PATS : PATS.filter(p =>
    p.name.toLowerCase().includes(q.toLowerCase()) ||
    p.id.includes(q) ||
    p.cond.toLowerCase().includes(q.toLowerCase())
  ));
}

async function markPatientDeceased(patId) {
  const p = PATS.find(x => x.id === patId);
  if (!p) return;
  if (!confirm(`Mark patient ${p.name} as deceased? This cannot be undone.`)) return;

  try {
    await apiFetch(`/patients/${p._backendId || p.id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Deceased' }),
    });
    p.status = 'Deceased';
    renderPats(PATS);
    toast(`Patient ${p.name} marked as deceased via Django API`, 'ok');
  } catch (err) {
    p.status = 'Deceased';
    renderPats(PATS);
    toast(`Patient ${p.name} marked as deceased locally; API unavailable`, 'warn');
  }
}

function openPat(id) {
  const p = PATS.find(x => x.id === id);
  if (!p) return;
  document.getElementById('pmName').textContent = p.name;
  document.getElementById('pmOver').innerHTML = [
    ['Date of Birth',p.dob],['Blood Group',p.blood],['Phone',p.ph],
    ['Insurance',p.ins],['Allergies',p.allergy],['Status',p.status],
  ].map(([l,v]) => `<div class="pif"><div class="pif-lbl">${l}</div><div class="pif-val">${v||'—'}</div></div>`).join('');

  document.getElementById('pmVit').innerHTML = [
    {l:'Blood Pressure',v:'124/82',u:'mmHg',s:'ok'},{l:'Heart Rate',v:'76',u:'bpm',s:'ok'},
    {l:'Temperature',v:'36.8',u:'°C',s:'ok'},{l:'SpO₂',v:'98',u:'%',s:'ok'},
    {l:'Weight',v:'72',u:'kg',s:'ok'},{l:'Height',v:'168',u:'cm',s:'ok'},
  ].map(v => `
    <div class="vital">
      <div class="v-val">${v.v}</div><div class="v-unit">${v.u}</div>
      <div class="v-lbl">${v.l}</div><div class="v-s vs-ok">NORMAL</div>
    </div>`).join('');

  document.getElementById('pmHist').innerHTML = `
    <div class="tl-item"><div class="tl-dot td-c"></div><div><div class="tl-hd">General Consultation</div><div class="tl-bd">Dr. Kimani — BP stable, medications reviewed</div><time class="tl-t">Jan 30, 2025 · 10:30 AM</time></div></div>
    <div class="tl-item"><div class="tl-dot td-g"></div><div><div class="tl-hd">Lab Results Reviewed</div><div class="tl-bd">CBC normal, lipid panel slightly elevated</div><time class="tl-t">Jan 20, 2025</time></div></div>
    <div class="tl-item"><div class="tl-dot td-a"></div><div><div class="tl-hd">Prescription Updated</div><div class="tl-bd">Amlodipine dose adjusted to 10mg</div><time class="tl-t">Jan 10, 2025</time></div></div>
    <div class="tl-item"><div class="tl-dot td-n"></div><div><div class="tl-hd">Initial Registration</div><div class="tl-bd">Patient enrolled in NexaCare</div><time class="tl-t">Dec 1, 2024</time></div></div>`;

  const labs = LABR.filter(r => r.p === p.name);
  document.getElementById('pmLab').innerHTML = labs.length
    ? labs.map(r => `<tr><td style="padding:8px;font-size:.82rem">${r.t}</td><td style="padding:8px;font-size:.82rem">${r.r}</td><td style="padding:8px;font-size:.74rem;font-family:var(--font-mono);color:var(--text-3)">Jan 2025</td><td style="padding:8px">${flagBadge(r.flag)}</td></tr>`).join('')
    : `<tr><td colspan="4" style="padding:20px;text-align:center;color:var(--text-3);font-size:.82rem">No lab results on file</td></tr>`;

  openM('patModal');
}

/* ════════════════════════════════════════════════════
   APPOINTMENTS
════════════════════════════════════════════════════ */
function initAppts() {
  const tb = document.getElementById('fullApptTbl');
  if (!tb) return;
  tb.innerHTML = APPTS.map(a => `
    <tr>
      <td style="font-family:var(--font-mono)">${a.t}</td>
      <td>${a.p}</td><td>${a.d}</td>
      <td style="font-size:.75rem;color:var(--text-3)">${a.type}</td>
      <td>${apptBadge(a.s)}</td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn btn-ghost btn-xs" onclick="toast('Appointment details — coming soon','inf')">↗</button>
          <button class="btn btn-red btn-xs" onclick="cancelAppt(this)">✕</button>
        </div>
      </td>
    </tr>`).join('');
  const b = document.getElementById('apptCntBadge');
  if (b) b.textContent = APPTS.length;
}

function cancelAppt(btn) {
  btn.closest('tr').remove();
  toast('Appointment cancelled', 'inf');
}

async function bookAppt() {
  const pat  = document.getElementById('apptPat')?.value;
  const date = document.getElementById('apptDate')?.value;
  const time = document.getElementById('apptTime')?.value;
  const type = document.getElementById('apptType')?.value || 'Consultation';
  if (!pat || !date || !time) { toast('Fill in all required fields', 'err'); return; }

  const patient = PATS.find(p => p.id === pat);
  if (!patient) { toast('Selected patient not found', 'err'); return; }

  const data = {
    patient: patient._backendId || patient.id,
    doctor: null,
    scheduled_at: `${date}T${time}:00Z`,
    reason: type,
    department: 'General',
    status: 'Scheduled',
  };

  try {
    const appt = await apiFetch('/appointments/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const dateObj = new Date(appt.scheduled_at);
    APPTS.unshift({
      t: dateObj.toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit' }),
      p: patient.name,
      d: appt.doctor?.username || 'TBD',
      type: appt.reason || type,
      s: appt.status || 'Scheduled',
      _backendId: appt.id,
    });
    toast('Appointment booked via Django API! 📅', 'ok');
  } catch (err) {
    APPTS.unshift({ t:time, p:patient.name, d:'Dr. Sarah Kimani', type:type, s:'Scheduled' });
    toast('Appointment booked locally; API unavailable', 'warn');
  }

  initAppts();
}

/* ── BOOK APPOINTMENT (Patient portal) ──────────── */
function initBookAppt() {
  const wrap = document.getElementById('bookApptWrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="g2">
      <div class="card">
        <div class="card-hd"><h3>Book an Appointment</h3></div>
        <div class="card-bd">
          <div class="fld">
            <label>Select Hospital</label>
            <select class="inp" id="ba-hospital">
              ${HOSPITALS.map(h=>`<option>${h.name} — ${h.loc}</option>`).join('')}
            </select>
          </div>
          <div class="fld">
            <label>Select Doctor</label>
            <select class="inp" id="ba-doctor">
              <option>Dr. Sarah Kimani — General Practice</option>
              <option>Dr. James Waweru — Surgery</option>
              <option>Dr. Ann Muthoni — Paediatrics</option>
              <option>Dr. Grace Waweru — Obs &amp; Gyn</option>
            </select>
          </div>
          <div class="fld-row">
            <div class="fld"><label>Date</label><input type="date" class="inp" id="ba-date"></div>
          </div>
          <div class="fld">
            <label>Available Time Slots</label>
            <div class="time-slots">
              ${['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30'].map((t,i) =>
                `<div class="time-slot${i===2||i===5?' taken':''}" onclick="pickSlot(this)">${t}</div>`
              ).join('')}
            </div>
            <p style="font-size:.72rem;color:var(--text-3);margin-top:8px;font-family:var(--font-mono)">Grey slots are unavailable</p>
          </div>
          <div class="fld">
            <label>Appointment Type</label>
            <select class="inp" id="ba-type">
              <option>General Consultation</option><option>Follow-up</option><option>Specialist Review</option>
            </select>
          </div>
          <div class="fld"><label>Notes / Reason</label><textarea class="inp" rows="2" placeholder="Brief reason for visit…"></textarea></div>
          <button class="btn btn-primary btn-full" onclick="submitBookAppt()">📅 Confirm Booking</button>
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><h3>My Upcoming Appointments</h3></div>
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>Time</th><th>Doctor</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>${APPTS.slice(0,4).map(a=>`
              <tr>
                <td style="font-family:var(--font-mono)">${a.t}</td>
                <td>${a.d}</td><td style="font-size:.75rem;color:var(--text-3)">${a.type}</td>
                <td>${apptBadge(a.s)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

function pickSlot(el) {
  if (el.classList.contains('taken')) return;
  document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('sel'));
  el.classList.add('sel');
}

function submitBookAppt() {
  const date = document.getElementById('ba-date')?.value;
  const slot = document.querySelector('.time-slot.sel');
  if (!date || !slot) { toast('Select a date and time slot', 'err'); return; }
  toast('Appointment booked! 📅 You will receive a confirmation.', 'ok');
}

/* ════════════════════════════════════════════════════
   MEDICAL RECORDS (Doctor view)
════════════════════════════════════════════════════ */
function initMedRecords() {
  const wrap = document.getElementById('medRecordsWrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="g2">
      <div class="card">
        <div class="card-hd"><h3>Add Diagnosis / Notes</h3></div>
        <div class="card-bd">
          <div class="fld">
            <label>Patient</label>
            <select class="inp" id="mr-pat">
              <option value="">Select patient…</option>
              ${PATS.map(p=>`<option value="${p.id}">${p.name} (${p.id})</option>`).join('')}
            </select>
          </div>
          <div class="fld"><label>Diagnosis</label><input type="text" class="inp" id="mr-dx" placeholder="Primary diagnosis…"></div>
          <div class="fld"><label>Clinical Notes</label><textarea class="inp" rows="4" id="mr-notes" placeholder="Detailed clinical notes, findings, and observations…"></textarea></div>
          <div class="fld"><label>Treatment Plan</label><textarea class="inp" rows="3" id="mr-plan" placeholder="Proposed treatment and follow-up plan…"></textarea></div>
          <div class="fld-row">
            <div class="fld">
              <label>Visit Type</label>
              <select class="inp" id="mr-type">
                <option>Outpatient</option><option>Inpatient</option><option>Emergency</option><option>Follow-up</option>
              </select>
            </div>
            <div class="fld"><label>Date</label><input type="date" class="inp" id="mr-date"></div>
          </div>
          <button class="btn btn-primary btn-full" onclick="saveMedRecord()">💾 Save Record</button>
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><h3>Recent Diagnoses</h3></div>
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>Patient</th><th>Diagnosis</th><th>Date</th><th>Type</th></tr></thead>
            <tbody>
              ${PATS.map(p=>`
              <tr>
                <td>${p.name}</td>
                <td style="font-size:.8rem">${p.cond}</td>
                <td style="font-family:var(--font-mono);font-size:.74rem;color:var(--text-3)">${p.visit}</td>
                <td><span class="badge bn" style="font-family:var(--font-mono)">Outpatient</span></td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
  document.getElementById('mr-date').valueAsDate = new Date();
}

function saveMedRecord() {
  const pat = document.getElementById('mr-pat')?.value;
  const dx  = document.getElementById('mr-dx')?.value;
  if (!pat || !dx) { toast('Select patient and enter diagnosis', 'err'); return; }
  toast('Medical record saved! 💾', 'ok');
}

/* ════════════════════════════════════════════════════
   LABORATORY
════════════════════════════════════════════════════ */
function initLab() {
  const sel = document.getElementById('labTestSel');
  if (!sel) return;
  sel.innerHTML = Object.entries(LAB_GROUPS).map(([grp,tests]) => `
    <div class="test-grp-lbl">// ${grp}</div>
    <div class="test-list">
      ${tests.map(t=>`
        <label class="test-item">
          <input type="checkbox" onchange="this.closest('.test-item').classList.toggle('on',this.checked)">
          <span>${t}</span>
        </label>`).join('')}
    </div>`).join('');
  renderLabQ();
  renderLabR();
}

function renderLabQ() {
  const tb = document.getElementById('labPTbl');
  if (!tb) return;
  tb.innerHTML = LABQ.map((r,i) => `
    <tr>
      <td>${r.p}</td><td style="font-size:.76rem">${r.t}</td>
      <td>${priBadge(r.pri)}</td><td>${stBadge(r.s)}</td>
      <td>
        <button class="btn btn-ghost btn-xs" onclick="markLabDone(${i})">✓ Done</button>
      </td>
    </tr>`).join('');
  const b = document.getElementById('labPBadge');
  if (b) b.textContent = LABQ.length;
}

function markLabDone(i) {
  LABQ[i].s = 'Processing';
  renderLabQ();
  toast('Lab request marked as processing', 'inf');
}

function renderLabR() {
  const tb = document.getElementById('labRTbl');
  if (!tb) return;
  tb.innerHTML = LABR.map(r => `
    <tr>
      <td>${r.p}</td><td>${r.t}</td>
      <td style="font-size:.78rem;font-family:var(--font-mono)">${r.r}</td>
      <td>${flagBadge(r.flag)}</td>
    </tr>`).join('');
}

function submitLab() {
  const pat = document.getElementById('labPat')?.value;
  if (!pat) { toast('Select a patient', 'err'); return; }
  const checked = [...document.querySelectorAll('#labTestSel input:checked')];
  if (!checked.length) { toast('Select at least one test', 'err'); return; }
  const tests = checked.map(c => c.closest('.test-item').querySelector('span').textContent).join(', ');
  LABQ.unshift({ p:PATS.find(p=>p.id===pat)?.name||pat, t:tests, pri:document.getElementById('labPri')?.value||'routine', s:'Pending' });
  renderLabQ();
  checked.forEach(c => { c.checked=false; c.closest('.test-item').classList.remove('on'); });
  toast('Lab request submitted! 🧪', 'ok');
}

/* ── LAB RESULTS (standalone page) ──────────────── */
function initLabResults() {
  const wrap = document.getElementById('labResultsWrap');
  if (!wrap) return;
  const role = S.user?.role;
  wrap.innerHTML = `
    <div class="card mb-1">
      <div class="card-hd">
        <h3>${role === 'Patient' ? 'My Lab Results' : 'All Lab Results'}</h3>
        <span class="badge ba">${LABR.length} results</span>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>Patient</th><th>Test</th><th>Result</th><th>Date</th><th>Flag</th><th>Reviewed</th></tr></thead>
          <tbody>
            ${LABR.map(r=>`
            <tr>
              <td>${r.p}</td><td>${r.t}</td>
              <td style="font-family:var(--font-mono);font-size:.8rem">${r.r}</td>
              <td style="font-family:var(--font-mono);font-size:.74rem;color:var(--text-3)">Jan 2025</td>
              <td>${flagBadge(r.flag)}</td>
              <td>${r.flag==='normal'?stBadge('Active'):stBadge('Pending')}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ── RECORD TEST RESULTS (Lab Tech) ─────────────── */
function initRecordTests() {
  const wrap = document.getElementById('recordTestsWrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="g2">
      <div class="card">
        <div class="card-hd"><h3>Upload Test Results</h3></div>
        <div class="card-bd">
          <div class="fld">
            <label>Patient</label>
            <select class="inp" id="rt-pat">
              <option value="">Select patient…</option>
              ${PATS.map(p=>`<option value="${p.id}">${p.name} (${p.id})</option>`).join('')}
            </select>
          </div>
          <div class="fld">
            <label>Test Name</label>
            <select class="inp" id="rt-test">
              ${Object.values(LAB_GROUPS).flat().map(t=>`<option>${t}</option>`).join('')}
            </select>
          </div>
          <div class="fld"><label>Result Value</label><input type="text" class="inp" id="rt-val" placeholder="e.g. WBC 11.2×10⁹/L"></div>
          <div class="fld">
            <label>Flag</label>
            <select class="inp" id="rt-flag">
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="low">Low</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div class="fld"><label>Comments</label><textarea class="inp" rows="2" placeholder="Additional comments…"></textarea></div>
          <div class="fld">
            <label>Attach Report (PDF/Image)</label>
            <div style="border:1px dashed var(--border-2);border-radius:var(--r-sm);padding:22px;text-align:center;cursor:pointer;background:var(--bg-3)" onclick="toast('File upload — coming soon','inf')">
              <div style="font-size:22px;margin-bottom:6px">📎</div>
              <p style="font-size:.77rem;color:var(--text-2)">Drag &amp; drop or click to attach</p>
            </div>
          </div>
          <button class="btn btn-primary btn-full" onclick="uploadResult()">↑ Upload Result</button>
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><h3>Completed Tests Today</h3><span class="badge bg">14</span></div>
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>Patient</th><th>Test</th><th>Result</th><th>Flag</th></tr></thead>
            <tbody>${LABR.map(r=>`
              <tr>
                <td>${r.p}</td><td>${r.t}</td>
                <td style="font-family:var(--font-mono);font-size:.78rem">${r.r}</td>
                <td>${flagBadge(r.flag)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

function uploadResult() {
  const pat = document.getElementById('rt-pat')?.value;
  const val = document.getElementById('rt-val')?.value;
  if (!pat || !val) { toast('Select patient and enter result', 'err'); return; }
  const pn   = PATS.find(p=>p.id===pat)?.name||pat;
  const test = document.getElementById('rt-test')?.value;
  const flag = document.getElementById('rt-flag')?.value;
  LABR.unshift({ p:pn, t:test, r:val, flag });
  toast('Result uploaded successfully! 📊', 'ok');
}

/* ════════════════════════════════════════════════════
   PHARMACY
════════════════════════════════════════════════════ */
function initPharm() {
  const tb = document.getElementById('rxTbl');
  if (!tb) return;
  tb.innerHTML = RXS.map(r => `
    <tr>
      <td>${r.p}</td>
      <td style="font-size:.75rem;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.d}</td>
      <td style="font-size:.75rem;color:var(--text-3)">${r.doc}</td>
      <td>${stBadge(r.s)}</td>
    </tr>`).join('');
  const b = document.getElementById('rxBadge');
  if (b) b.textContent = RXS.length;

  const inv = document.getElementById('drugInv');
  if (!inv) return;
  inv.innerHTML = DRUGS.map(d => `
    <div class="drug-item">
      <div class="d-ico">💊</div>
      <div style="flex:1">
        <div class="d-name">${d.n}</div>
        <div class="d-cat">${d.cat}</div>
      </div>
      <div class="d-qty">
        <span style="color:${d.low?'var(--red)':'var(--text)'}">${d.q}</span>
        <small>${d.u}${d.low?' ⚠':''}</small>
      </div>
    </div>`).join('');
}

function addDrug() {
  const list = document.getElementById('rxRows');
  if (!list) return;
  const row = document.createElement('div');
  row.className = 'rx-row';
  row.style.cssText = 'border:1px solid var(--border);border-radius:var(--r-sm);padding:12px;background:var(--bg-3);position:relative;margin-top:10px';
  row.innerHTML = `
    <button style="position:absolute;top:8px;right:8px;background:none;border:none;color:var(--text-3);cursor:pointer;font-size:13px" onclick="this.parentElement.remove()">✕</button>
    <div class="fld-row" style="margin-bottom:8px">
      <div class="fld" style="margin:0"><label>Drug</label>   <input type="text" class="inp" placeholder="Drug name"></div>
      <div class="fld" style="margin:0"><label>Dosage</label> <input type="text" class="inp" placeholder="Dosage"></div>
    </div>
    <div class="fld-row">
      <div class="fld" style="margin:0"><label>Frequency</label>
        <select class="inp"><option>Once daily</option><option>Twice daily</option><option>Three times daily</option><option>As needed</option></select>
      </div>
      <div class="fld" style="margin:0"><label>Duration</label><input type="text" class="inp" placeholder="e.g. 30 days"></div>
    </div>`;
  list.appendChild(row);
}

function submitRx() {
  const pat = document.getElementById('rxPat')?.value;
  const dx  = document.getElementById('rxDx')?.value;
  if (!pat || !dx) { toast('Select patient and enter diagnosis', 'err'); return; }
  toast('Prescription issued! 💊', 'ok');
}

/* ── DISPENSE MEDICATION ─────────────────────────── */
function initDispense() {
  const wrap = document.getElementById('dispenseWrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="g2">
      <div class="card">
        <div class="card-hd"><h3>Dispense Medication</h3></div>
        <div class="card-bd">
          <div class="fld">
            <label>Patient</label>
            <select class="inp" id="dispPat">
              <option value="">Select patient…</option>
              ${PATS.map(p=>`<option value="${p.id}">${p.name} (${p.id})</option>`).join('')}
            </select>
          </div>
          <div class="fld">
            <label>Prescription</label>
            <select class="inp" id="disp-rx">
              ${RXS.filter(r=>r.s!=='Dispensed').map((r,i)=>`<option value="${i}">${r.p} — ${r.d.substring(0,30)}…</option>`).join('')}
            </select>
          </div>
          <div class="fld">
            <label>Drug to Dispense</label>
            <select class="inp" id="disp-drug">
              ${DRUGS.map(d=>`<option>${d.n} (Stock: ${d.q} ${d.u})</option>`).join('')}
            </select>
          </div>
          <div class="fld-row">
            <div class="fld"><label>Quantity</label><input type="number" class="inp" placeholder="Units" min="1"></div>
            <div class="fld"><label>Batch No.</label><input type="text" class="inp" placeholder="e.g. BTH-2024-01"></div>
          </div>
          <div class="fld"><label>Dispensing Notes</label><textarea class="inp" rows="2" placeholder="Any special instructions for patient…"></textarea></div>
          <button class="btn btn-primary btn-full" onclick="doDispense()">✓ Dispense to Patient</button>
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><h3>Dispensed Today</h3><span class="badge bg">9</span></div>
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>Patient</th><th>Drug(s)</th><th>Doctor</th><th>Status</th></tr></thead>
            <tbody>${RXS.map(r=>`
              <tr>
                <td>${r.p}</td>
                <td style="font-size:.75rem">${r.d}</td>
                <td style="font-size:.75rem;color:var(--text-3)">${r.doc}</td>
                <td>${stBadge(r.s)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

function doDispense() {
  const pat = document.getElementById('dispPat')?.value;
  if (!pat) { toast('Select a patient', 'err'); return; }
  toast('Medication dispensed! Patient notified.', 'ok');
}

/* ── DRUG INVENTORY ──────────────────────────────── */
function initDrugInv() {
  const wrap = document.getElementById('drugInvWrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="card">
      <div class="card-hd">
        <h3>Drug Inventory</h3>
        <div style="display:flex;gap:8px">
          <span class="badge br">⚠ ${DRUGS.filter(d=>d.low).length} low stock</span>
          <button class="btn btn-primary btn-sm" onclick="toast('Add drug — coming soon','inf')">＋ Add Drug</button>
        </div>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>Drug Name</th><th>Category</th><th>Quantity</th><th>Unit</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${DRUGS.map((d,i)=>`
            <tr>
              <td><div style="font-weight:600;color:var(--text)">${d.n}</div></td>
              <td><span class="badge bn" style="font-family:var(--font-mono)">${d.cat}</span></td>
              <td style="font-family:var(--font-mono);color:${d.low?'var(--red)':'var(--text)'};font-weight:600">${d.q}</td>
              <td style="font-family:var(--font-mono);font-size:.76rem;color:var(--text-3)">${d.u}</td>
              <td>${d.low?'<span class="badge br"><span class="bdot"></span>Low Stock</span>':'<span class="badge bg"><span class="bdot"></span>In Stock</span>'}</td>
              <td>
                <div style="display:flex;gap:4px">
                  <button class="btn btn-ghost btn-xs" onclick="toast('Edit drug — coming soon','inf')">✏</button>
                  <button class="btn btn-green btn-xs" onclick="reorderDrug(${i})">↻ Reorder</button>
                </div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function reorderDrug(i) {
  DRUGS[i].low = false;
  DRUGS[i].q += 200;
  toast(`Reorder placed for ${DRUGS[i].n}`, 'ok');
  initDrugInv();
}

/* ── STOCK MANAGEMENT ────────────────────────────── */
function initStockMgmt() {
  const wrap = document.getElementById('stockMgmtWrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="g2">
      <div class="card">
        <div class="card-hd"><h3>Update Stock Levels</h3></div>
        <div class="card-bd">
          <div class="fld">
            <label>Select Drug</label>
            <select class="inp" id="sm-drug">
              ${DRUGS.map(d=>`<option>${d.n}</option>`).join('')}
            </select>
          </div>
          <div class="fld">
            <label>Action</label>
            <select class="inp" id="sm-action">
              <option value="add">Add Stock</option>
              <option value="remove">Remove Stock</option>
              <option value="set">Set Exact Quantity</option>
            </select>
          </div>
          <div class="fld"><label>Quantity</label><input type="number" class="inp" id="sm-qty" placeholder="e.g. 200" min="1"></div>
          <div class="fld"><label>Batch / Supplier Ref</label><input type="text" class="inp" placeholder="e.g. KEBS-2025-001"></div>
          <div class="fld"><label>Expiry Date</label><input type="date" class="inp"></div>
          <div class="fld"><label>Notes</label><textarea class="inp" rows="2" placeholder="Supply notes…"></textarea></div>
          <button class="btn btn-primary btn-full" onclick="updateStock()">💾 Update Stock</button>
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><h3>Low Stock Alerts</h3></div>
        <div class="card-bd">
          ${DRUGS.filter(d=>d.low).map(d=>`
          <div style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--red-dim);border:1px solid rgba(255,77,109,.2);border-radius:var(--r-sm);margin-bottom:8px">
            <span style="font-size:20px">⚠</span>
            <div style="flex:1">
              <div style="font-weight:600;font-size:.84rem;color:var(--text)">${d.n}</div>
              <div style="font-size:.74rem;color:var(--red);font-family:var(--font-mono)">${d.q} ${d.u} remaining</div>
            </div>
            <button class="btn btn-ghost btn-xs" onclick="toast('Reorder placed!','ok')">Reorder</button>
          </div>`).join('')}
          ${DRUGS.filter(d=>d.low).length===0?'<p style="color:var(--text-3);font-size:.84rem;text-align:center;padding:20px">All stock levels are healthy ✓</p>':''}
        </div>
      </div>
    </div>`;
}

function updateStock() {
  const qty = document.getElementById('sm-qty')?.value;
  if (!qty) { toast('Enter quantity', 'err'); return; }
  toast('Stock levels updated! 📦', 'ok');
}

/* ════════════════════════════════════════════════════
   REFERRALS
════════════════════════════════════════════════════ */
function initRefs() {
  renderRefTbl();
  renderRefTL();
}

function pickTier(n, el) {
  S.tier = n;
  document.querySelectorAll('.tier-card').forEach(c => {
    c.classList.remove('on');
    const tn = c.querySelector('.tn');
    tn.style.background = ''; tn.style.color = '';
  });
  el.classList.add('on');
  const tn = el.querySelector('.tn');
  tn.style.background = 'var(--cyan)'; tn.style.color = 'var(--bg)';
}

function renderRefTbl() {
  const tb = document.getElementById('refTbl');
  if (!tb) return;
  tb.innerHTML = REFS.map(r => `
    <tr>
      <td>${r.p}</td>
      <td style="font-size:.78rem">${r.dest}</td>
      <td><span class="badge bc" style="font-family:var(--font-mono)">T${r.tier}</span></td>
      <td>${priBadge(r.urg)}</td>
      <td>${stBadge(r.s)}</td>
    </tr>`).join('');
  const b = document.getElementById('refBadge');
  if (b) b.textContent = REFS.length;
}

function renderRefTL() {
  const tl = document.getElementById('refTL');
  if (!tl) return;
  tl.innerHTML = `
    <div class="tl-item"><div class="tl-dot td-c"></div><div><div class="tl-hd">Referral Created</div><div class="tl-bd">Dr. Kimani initiated referral for Mary Njeri</div><time class="tl-t">Jan 30, 2025 · 10:42</time></div></div>
    <div class="tl-item"><div class="tl-dot td-g"></div><div><div class="tl-hd">Referral Accepted</div><div class="tl-bd">KNH Cardiology confirmed acceptance</div><time class="tl-t">Jan 30, 2025 · 11:15</time></div></div>
    <div class="tl-item"><div class="tl-dot td-a"></div><div><div class="tl-hd">Patient In Transit</div><div class="tl-bd">Ambulance dispatched — ETA 20 min</div><time class="tl-t">Jan 30, 2025 · 12:00</time></div></div>
    <div class="tl-item"><div class="tl-dot td-n"></div><div><div class="tl-hd">Awaiting Arrival Confirmation</div><div class="tl-bd">Pending update from receiving facility</div><time class="tl-t">Expected today</time></div></div>`;
}

function submitRef() {
  const pat    = document.getElementById('refPat')?.value;
  const reason = document.getElementById('refReason')?.value;
  if (!pat || !reason) { toast('Select patient and provide a reason', 'err'); return; }
  const pn  = PATS.find(p=>p.id===pat)?.name||'Unknown';
  const dest = document.getElementById('refFac')?.value;
  REFS.unshift({ p:pn, dest, tier:S.tier, urg:document.getElementById('refUrg')?.value||'routine', s:'Pending' });
  S.notifs.unshift({ ico:'→', bg:'var(--cyan-dim)', title:'Referral Submitted', body:`${pn} referred to ${dest}`, t:'Just now', read:false });
  renderRefTbl();
  renderNotifs();
  toast('Referral submitted! →', 'ok');
}

/* ════════════════════════════════════════════════════
   USER MANAGEMENT
════════════════════════════════════════════════════ */
function initUsers() {
  renderUsers(USERS);
}

function renderUsers(list) {
  const tbody = document.getElementById('userTblBody');
  if (!tbody) return;
  tbody.innerHTML = list.map(u => `
    <tr>
      <td style="font-family:var(--font-mono)">${u.id}</td>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="tav" style="background:${gradCol(u.name)}">${u.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
          <div>
            <div style="font-weight:600;font-size:.83rem;color:var(--text)">${u.name}</div>
            <div style="font-size:.72rem;color:var(--text-3)">${u.email}</div>
          </div>
        </div>
      </td>
      <td>${roleBadge(u.role)}</td>
      <td style="font-size:.75rem;color:var(--text-3);font-family:var(--font-mono)">${u.dept||'—'}</td>
      <td>${stBadge(u.status)}</td>
      <td style="font-family:var(--font-mono);font-size:.74rem;color:var(--text-3)">${u.created}</td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn btn-ghost btn-xs" onclick="editUser('${u.id}')">✏ Edit</button>
          <button class="btn btn-red btn-xs" onclick="deleteUser('${u.id}')">✕</button>
        </div>
      </td>
    </tr>`).join('');
}

function openAddUserModal() {
  document.getElementById('umTitle').textContent = 'Add User';
  ['umName','umEmail','umDept'].forEach(id => { const el = document.getElementById(id); if(el) el.value=''; });
  document.getElementById('umRole').value   = '';
  document.getElementById('umStatus').value = 'Active';
  window.editingUserId = null;
  openM('userModal');
}

function editUser(id) {
  const user = USERS.find(u=>u.id===id);
  if (!user) return;
  document.getElementById('umTitle').textContent = 'Edit User';
  document.getElementById('umName').value   = user.name;
  document.getElementById('umEmail').value  = user.email;
  document.getElementById('umRole').value   = user.role;
  document.getElementById('umStatus').value = user.status;
  const deptEl = document.getElementById('umDept');
  if (deptEl) deptEl.value = user.dept || '';
  window.editingUserId = id;
  openM('userModal');
}

function saveUser() {
  const name   = document.getElementById('umName').value.trim();
  const email  = document.getElementById('umEmail').value.trim();
  const role   = document.getElementById('umRole').value;
  const status = document.getElementById('umStatus').value;
  const dept   = document.getElementById('umDept')?.value || '—';
  if (!name || !email || !role) { toast('Please fill all required fields', 'err'); return; }

  if (window.editingUserId) {
    const user = USERS.find(u=>u.id===window.editingUserId);
    if (user) Object.assign(user, { name, email, role, status, dept });
    window.editingUserId = null;
    toast('User updated!', 'ok');
  } else {
    const newId = 'U-' + String(USERS.length + 1).padStart(3,'0');
    USERS.push({ id:newId, name, role, email, status, dept, created:new Date().toISOString().split('T')[0] });
    toast('User added!', 'ok');
  }
  renderUsers(USERS);
  closeM('userModal');
}

function deleteUser(id) {
  if (!confirm('Delete this user?')) return;
  const idx = USERS.findIndex(u=>u.id===id);
  if (idx > -1) { USERS.splice(idx, 1); renderUsers(USERS); toast('User deleted', 'inf'); }
}

function filterUsers(q) {
  renderUsers(!q ? USERS : USERS.filter(u =>
    u.name.toLowerCase().includes(q.toLowerCase()) ||
    u.email.toLowerCase().includes(q.toLowerCase()) ||
    u.role.toLowerCase().includes(q.toLowerCase())
  ));
}

/* ── ROLE MANAGEMENT ─────────────────────────────── */
function initRoleMgmt() {
  const wrap = document.getElementById('roleMgmtWrap');
  if (!wrap) return;
  const roles = [
    { name:'Doctor',                 perms:['Dashboard','Patients','Appointments','Medical Records','Lab Requests','Lab Results','Prescriptions','Referrals','Reports'], editable:true, color:'var(--cyan)'   },
    { name:'Health Records Officer', perms:['Dashboard','Register Patient','All Patients','Book Appointment','Appointments','Referrals','Reports'],              editable:true, color:'var(--sky)'    },
    { name:'Patient',                perms:['Dashboard','My Profile','Book Appointment','My Appointments','Medical Records','Lab Results','Prescriptions','My Referrals'], editable:false, color:'var(--sky)'    },
    { name:'Lab Technician',         perms:['Dashboard','Lab Requests','Record Results','Completed Tests','Reports'],                                    editable:true, color:'var(--amber)'  },
    { name:'Pharmacist',             perms:['Dashboard','Prescriptions','Dispense Medication','Drug Inventory','Stock Management','Reports'],             editable:true, color:'var(--violet)' },
    { name:'Administrator',          perms:['Full System Access — All Modules'],                                                                        editable:false, color:'var(--red)'    },
  ];
  wrap.innerHTML = `
    <div class="g3">
      ${roles.map(r=>`
      <div class="card">
        <div class="card-hd" style="border-left:3px solid ${r.color}">
          <h3 style="color:${r.color}">${r.name}</h3>
          <span class="badge bn">${r.perms.length} permissions</span>
        </div>
        <div class="card-bd" id="role-${r.name.replace(/ /g, '_')}">
          ${r.perms.map(p=>`
          <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)">
            <span style="font-size:.8rem;color:var(--text-2)">✓ ${p}</span>
            ${r.editable ? `<button class="btn btn-ghost btn-xs" onclick="removeRolePerm('${r.name}', '${p}')">✕</button>` : ''}
          </div>`).join('')}
          ${r.editable ? `
          <div style="margin-top:12px">
            <input type="text" class="inp" id="newperm-${r.name.replace(/ /g, '_')}" placeholder="Add new permission" style="font-size:.75rem">
            <button class="btn btn-ghost btn-xs btn-full" style="margin-top:6px" onclick="addRolePerm('${r.name}')">＋ Add Permission</button>
          </div>` : ''}
          ${r.editable ? `
          <div style="margin-top:8px">
            <label style="font-size:.7rem;color:var(--text-3);text-transform:uppercase;font-weight:700">Department</label>
            <input type="text" class="inp" id="dept-${r.name.replace(/ /g, '_')}" placeholder="e.g. Cardiology, Finance" style="font-size:.75rem;margin-top:4px">
            <button class="btn btn-ghost btn-xs btn-full" style="margin-top:6px" onclick="setRoleDept('${r.name}')">💾 Update Department</button>
          </div>` : ''}
        </div>
      </div>`).join('')}
    </div>`;
}

function removeRolePerm(roleName, perm) {
  toast(`Permission "${perm}" removed from ${roleName}`, 'ok');
}

function addRolePerm(roleName) {
  const inp = document.getElementById(`newperm-${roleName.replace(/ /g, '_')}`);
  if (!inp || !inp.value.trim()) {
    toast('Enter a permission name', 'err');
    return;
  }
  toast(`Permission "${inp.value.trim()}" added to ${roleName}`, 'ok');
  inp.value = '';
}

function setRoleDept(roleName) {
  const inp = document.getElementById(`dept-${roleName.replace(/ /g, '_')}`);
  if (!inp || !inp.value.trim()) {
    toast('Enter a department name', 'err');
    return;
  }
  toast(`Department set to "${inp.value.trim()}" for ${roleName}`, 'ok');
}


/* ── HOSPITAL MANAGEMENT ─────────────────────────── */
function initHospitalMgmt() {
  const wrap = document.getElementById('hospitalMgmtWrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="card mb-1">
      <div class="card-hd">
        <h3>Departments</h3>
        <button class="btn btn-primary btn-sm" onclick="toast('Add department — coming soon','inf')">＋ Add Department</button>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>Department</th><th>Head</th><th>Beds</th><th>Occupancy</th><th>Staff</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${DEPTS.map(d=>`
            <tr>
              <td style="font-weight:600;color:var(--text)">${d.name}</td>
              <td>${d.head}</td>
              <td style="font-family:var(--font-mono)">${d.beds||'—'}</td>
              <td style="min-width:140px">${d.beds?occBar(d.occ):'<span style="color:var(--text-3);font-size:.78rem">N/A</span>'}</td>
              <td style="font-family:var(--font-mono)">${d.staff}</td>
              <td>${stBadge(d.status)}</td>
              <td>
                <button class="btn btn-ghost btn-xs" onclick="toast('Edit dept — coming soon','inf')">✏</button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ── SYSTEM LOGS ─────────────────────────────────── */
function initSysLogs() {
  const wrap = document.getElementById('sysLogsWrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="card">
      <div class="card-hd">
        <h3>System Activity Log</h3>
        <div style="display:flex;gap:8px">
          <span class="badge bc" style="font-family:var(--font-mono)">${SYS_LOGS.length} entries</span>
          <button class="btn btn-ghost btn-sm" onclick="toast('Log export — coming soon','inf')">↓ Export</button>
        </div>
      </div>
      <div class="card-bd" style="padding:8px 18px">
        ${SYS_LOGS.map(l=>`
        <div class="log-item">
          <div class="log-icon" style="background:${l.bg}">${l.ico}</div>
          <div class="log-body">
            <div class="log-action">${l.action}</div>
            <div class="log-meta">
              <span>👤 ${l.user}</span>
              <span style="margin:0 8px">·</span>
              <span>🕐 ${l.t}</span>
              <span style="margin:0 8px">·</span>
              <span class="badge bn" style="font-family:var(--font-mono)">${l.cat}</span>
            </div>
          </div>
        </div>`).join('')}
      </div>
    </div>`;
}

/* ── REPORTS ─────────────────────────────────────── */
function initReports() {
  const wrap = document.getElementById('reportsWrap');
  if (!wrap) return;
  const role = S.user?.role;
  const reportTypes = {
    Doctor: ['Patient Summary Report','Prescription Report','Referral Report','Lab Results Summary'],
    'Health Records Officer': ['Patient Registration Report','Daily Visit Report','Referral Tracking Report'],
    'Lab Technician': ['Test Volume Report','Result Turnaround Time','STAT Request Report'],
    Pharmacist: ['Dispensing Report','Low Stock Report','Drug Usage Report'],
    Administrator: ['System Usage Report','Staff Activity Report','Department Performance','Bed Occupancy Report','Financial Summary'],
    Patient: ['My Medical History','My Lab Results','My Prescription History'],
  };
  const types = reportTypes[role] || reportTypes.Administrator;
  wrap.innerHTML = `
    <div class="g2">
      <div class="card">
        <div class="card-hd"><h3>Generate Report</h3></div>
        <div class="card-bd">
          <div class="fld">
            <label>Report Type</label>
            <select class="inp" id="rpt-type">
              ${types.map(t=>`<option>${t}</option>`).join('')}
            </select>
          </div>
          <div class="fld-row">
            <div class="fld"><label>From Date</label><input type="date" class="inp" id="rpt-from"></div>
            <div class="fld"><label>To Date</label><input type="date" class="inp" id="rpt-to"></div>
          </div>
          <div class="fld">
            <label>Format</label>
            <select class="inp">
              <option>PDF</option><option>Excel (XLSX)</option><option>CSV</option>
            </select>
          </div>
          <button class="btn btn-primary btn-full" onclick="generateReport()">📊 Generate Report</button>
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><h3>Recent Reports</h3></div>
        <div class="card-bd">
          ${['Patient Summary — Jan 2025','Lab Results — Jan 30','Prescription Report — Jan 28','Referral Tracking — Jan 2025'].map(r=>`
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
            <div>
              <div style="font-size:.83rem;font-weight:500;color:var(--text)">📊 ${r}</div>
              <div style="font-size:.72rem;color:var(--text-3);font-family:var(--font-mono)">Generated today</div>
            </div>
            <button class="btn btn-ghost btn-xs" onclick="toast('Downloading report…','inf')">↓ Download</button>
          </div>`).join('')}
        </div>
      </div>
    </div>`;
  const today = new Date().toISOString().split('T')[0];
  const monthStart = today.slice(0,7) + '-01';
  document.getElementById('rpt-from').value = monthStart;
  document.getElementById('rpt-to').value   = today;
}

function generateReport() {
  toast('Generating report… this may take a moment', 'inf');
  setTimeout(() => toast('Report ready! Click to download 📊', 'ok'), 1800);
}

/* ── SYSTEM SETTINGS ─────────────────────────────── */
function initSysSettings() {
  const wrap = document.getElementById('sysSettingsWrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="g2">
      <div class="card">
        <div class="card-hd"><h3>General Settings</h3></div>
        <div class="card-bd">
          <div class="setting-row">
            <div class="setting-info"><h4>Email Notifications</h4><p>Send email alerts for appointments and results</p></div>
            <div class="toggle on" onclick="toggleSwitch(this)"></div>
          </div>
          <div class="setting-row">
            <div class="setting-info"><h4>SMS Alerts</h4><p>Send SMS reminders to patients</p></div>
            <div class="toggle on" onclick="toggleSwitch(this)"></div>
          </div>
          <div class="setting-row">
            <div class="setting-info"><h4>Two-Factor Authentication</h4><p>Require 2FA for staff logins</p></div>
            <div class="toggle" onclick="toggleSwitch(this)"></div>
          </div>
          <div class="setting-row">
            <div class="setting-info"><h4>Auto Log-out</h4><p>Log out inactive sessions after 30 minutes</p></div>
            <div class="toggle on" onclick="toggleSwitch(this)"></div>
          </div>
          <div class="setting-row">
            <div class="setting-info"><h4>Maintenance Mode</h4><p>Restrict access during maintenance</p></div>
            <div class="toggle" onclick="toggleSwitch(this)"></div>
          </div>
          <button class="btn btn-primary" style="margin-top:14px" onclick="toast('Settings saved!','ok')">💾 Save Settings</button>
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><h3>Hospital Information</h3></div>
        <div class="card-bd">
          <div class="fld"><label>Hospital Name</label><input type="text" class="inp" value="NexaCare General Hospital"></div>
          <div class="fld"><label>Registration Number</label><input type="text" class="inp" value="KE-MOH-2024-001"></div>
          <div class="fld"><label>County</label><input type="text" class="inp" value="Nairobi"></div>
          <div class="fld"><label>Phone</label><input type="tel" class="inp" value="+254 20 123 4567"></div>
          <div class="fld"><label>Email</label><input type="email" class="inp" value="info@nexacare.ke"></div>
          <div class="fld"><label>Address</label><textarea class="inp" rows="2">Hospital Road, Nairobi, Kenya</textarea></div>
          <button class="btn btn-primary" onclick="toast('Hospital info updated!','ok')">💾 Update Info</button>
        </div>
      </div>
    </div>`;
}

/* ════════════════════════════════════════════════════
   GLOBAL SEARCH
════════════════════════════════════════════════════ */
function globalSearch(q) {
  if (q.length > 1 && S.sec === 's-patients') filterPat(q);
  if (q.length > 1 && S.sec === 's-users')    filterUsers(q);
}

/* ── BOOT ────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', init);
