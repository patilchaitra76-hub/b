/* ══════════════════════════════════════════════════════════
   DriveElite — JavaScript
   Main Application Logic
══════════════════════════════════════════════════════════ */

// ── State ──
let history_stack = ['home'];
let isLoggedIn = false;
let currentUser = null;

// ══════════════════════════════════════════════════════════
//  Page Routing
// ══════════════════════════════════════════════════════════

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) {
    target.classList.add('active');
  } else {
    document.getElementById('error-page').classList.add('active');
  }
  history_stack.push(id);
  window.scrollTo(0, 0);

  // Update nav active state
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('data-page') === id);
  });
}

function goBack() {
  if (history_stack.length > 1) {
    history_stack.pop();
    const prev = history_stack[history_stack.length - 1];
    showPage(prev);
    history_stack.pop(); // showPage re-pushes, balance it
  } else {
    showPage('home');
  }
}

// ══════════════════════════════════════════════════════════
//  Authentication
// ══════════════════════════════════════════════════════════

function logOut() {
  isLoggedIn = false;
  currentUser = null;
  document.getElementById('nav-login-btn').style.display = '';
  document.getElementById('nav-signup-btn').style.display = '';
  document.getElementById('nav-logout-btn').style.display = 'none';
  showToast('You have been logged out.', '');
  showPage('login-page');
}

function setLoggedIn(name) {
  isLoggedIn = true;
  currentUser = name;
  document.getElementById('nav-login-btn').style.display = 'none';
  document.getElementById('nav-signup-btn').style.display = 'none';
  document.getElementById('nav-logout-btn').style.display = '';
}

// ══════════════════════════════════════════════════════════
//  Validation Helpers
// ══════════════════════════════════════════════════════════

function showErr(errId, msg) {
  const el = document.getElementById(errId);
  if (el) {
    el.textContent = msg;
    el.classList.add('show');
  }
}

function clearErr(errId) {
  const el = document.getElementById(errId);
  if (el) {
    el.textContent = '';
    el.classList.remove('show');
  }
}

function setFieldState(input, valid) {
  input.classList.toggle('error', !valid);
  input.classList.toggle('valid', valid);
}

function validateAlpha(input, errId, emptyMsg) {
  const v = input.value.trim();
  if (!v) {
    setFieldState(input, false);
    showErr(errId, emptyMsg);
    return false;
  }
  if (!/^[a-zA-Z\s]+$/.test(v)) {
    setFieldState(input, false);
    showErr(errId, 'Name must contain alphabets only.');
    return false;
  }
  setFieldState(input, true);
  clearErr(errId);
  return true;
}

function validateEmail(input, errId) {
  const v = input.value.trim();
  if (!v) {
    setFieldState(input, false);
    showErr(errId, 'Please enter your email address.');
    return false;
  }
  const re = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9\-]+(\.[a-zA-Z0-9\-]+)*\.[a-zA-Z]{2,}$/;
  if (!re.test(v)) {
    setFieldState(input, false);
    showErr(errId, 'Please enter a valid email address.');
    return false;
  }
  setFieldState(input, true);
  clearErr(errId);
  return true;
}

function validatePhone(input, errId, required = false) {
  let v = input.value.replace(/\D/g, '');
  if (v.length > 10) {
    v = v.slice(0, 10);
  }
  input.value = v;

  if (!v) {
    if (required) {
      setFieldState(input, false);
      showErr(errId, 'Please enter your phone number.');
      return false;
    } else {
      setFieldState(input, true);
      input.classList.remove('valid', 'error');
      clearErr(errId);
      return true;
    }
  }
  if (v.length !== 10) {
    setFieldState(input, false);
    showErr(errId, 'Phone number must be exactly 10 digits.');
    return false;
  }
  setFieldState(input, true);
  clearErr(errId);
  return true;
}

function validatePassword(input) {
  const v = input.value;
  const len = v.length >= 8;
  const upper = /[A-Z]/.test(v);
  const lower = /[a-z]/.test(v);
  const num = /[0-9]/.test(v);
  const special = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(v);

  const setCheck = (id, ok) => {
    const el = document.getElementById(id);
    if (el) {
      el.className = ok ? 'ok' : 'fail';
      el.textContent = (ok ? '✓ ' : '✗ ') + el.textContent.slice(2);
    }
  };

  setCheck('pw-len', len);
  setCheck('pw-upper', upper);
  setCheck('pw-lower', lower);
  setCheck('pw-num', num);
  setCheck('pw-special', special);

  const valid = len && upper && lower && num && special;
  setFieldState(input, valid);

  if (!v) {
    clearErr('s-pw-err');
  } else if (!valid) {
    showErr('s-pw-err', 'Password does not meet all requirements.');
  } else {
    clearErr('s-pw-err');
  }
  return valid;
}

// ══════════════════════════════════════════════════════════
//  Form Submissions
// ══════════════════════════════════════════════════════════

function submitLogin(e) {
  e.preventDefault();
  const emailEl = document.getElementById('l-email');
  const pwEl = document.getElementById('l-password');
  let ok = true;

  if (!validateEmail(emailEl, 'l-email-err')) ok = false;
  if (!pwEl.value) {
    setFieldState(pwEl, false);
    showErr('l-pw-err', 'Please enter your password.');
    ok = false;
  } else {
    setFieldState(pwEl, true);
    clearErr('l-pw-err');
  }
  if (!ok) return;

  window.location.href = 'Error.html';
}

function submitSignup(e) {
  e.preventDefault();
  const nameEl = document.getElementById('s-name');
  const phoneEl = document.getElementById('s-phone');
  const emailEl = document.getElementById('s-email');
  const pwEl = document.getElementById('s-password');
  const confirmEl = document.getElementById('s-confirm');
  let ok = true;

  if (!validateAlpha(nameEl, 's-name-err', 'Please enter your name.')) ok = false;
  if (!validatePhone(phoneEl, 's-phone-err', true)) ok = false;
  if (!validateEmail(emailEl, 's-email-err')) ok = false;
  if (!validatePassword(pwEl)) ok = false;

  if (!confirmEl.value) {
    setFieldState(confirmEl, false);
    showErr('s-confirm-err', 'Please confirm your password.');
    ok = false;
  } else if (confirmEl.value !== pwEl.value) {
    setFieldState(confirmEl, false);
    showErr('s-confirm-err', 'Passwords do not match.');
    ok = false;
  } else {
    setFieldState(confirmEl, true);
    clearErr('s-confirm-err');
  }
  if (!ok) return;

  window.location.href = 'Error.html';
}

function submitContact(e) {
  e.preventDefault();
  const nameEl = document.getElementById('c-name');
  const emailEl = document.getElementById('c-email');
  const phoneEl = document.getElementById('c-phone');
  const subEl = document.getElementById('c-subject');
  const msgEl = document.getElementById('c-message');
  let ok = true;

  if (!validateAlpha(nameEl, 'c-name-err', 'Please enter your name.')) ok = false;
  if (!validateEmail(emailEl, 'c-email-err')) ok = false;
  if (!validatePhone(phoneEl, 'c-phone-err', false)) ok = false;
  if (!subEl.value.trim()) {
    setFieldState(subEl, false);
    showErr('c-subject-err', 'Please enter a subject.');
    ok = false;
  } else {
    setFieldState(subEl, true);
    clearErr('c-subject-err');
  }
  if (!msgEl.value.trim()) {
    setFieldState(msgEl, false);
    showErr('c-message-err', 'Please enter your message.');
    ok = false;
  } else {
    setFieldState(msgEl, true);
    clearErr('c-message-err');
  }
  if (!ok) return;

  window.location.href = 'Error.html';
}

function submitBooking(e) {
  e.preventDefault();
  const nameEl = document.getElementById('b-name');
  const phoneEl = document.getElementById('b-phone');
  const emailEl = document.getElementById('b-email');
  const carEl = document.getElementById('b-car');
  const locEl = document.getElementById('b-location');
  const pickEl = document.getElementById('b-pickup');
  const retEl = document.getElementById('b-return');
  let ok = true;

  if (!validateAlpha(nameEl, 'b-name-err', 'Please enter your name.')) ok = false;
  if (!validatePhone(phoneEl, 'b-phone-err')) ok = false;
  if (!validateEmail(emailEl, 'b-email-err')) ok = false;

  if (!carEl.value) {
    setFieldState(carEl, false);
    showErr('b-car-err', 'Please select a vehicle.');
    ok = false;
  } else {
    setFieldState(carEl, true);
    clearErr('b-car-err');
  }

  if (!locEl.value) {
    setFieldState(locEl, false);
    showErr('b-location-err', 'Please select a pickup location.');
    ok = false;
  } else {
    setFieldState(locEl, true);
    clearErr('b-location-err');
  }

  if (!pickEl.value) {
    setFieldState(pickEl, false);
    showErr('b-pickup-err', 'Please select a pickup date.');
    ok = false;
  } else {
    setFieldState(pickEl, true);
    clearErr('b-pickup-err');
  }

  if (!retEl.value) {
    setFieldState(retEl, false);
    showErr('b-return-err', 'Please select a return date.');
    ok = false;
  } else if (retEl.value <= pickEl.value) {
    setFieldState(retEl, false);
    showErr('b-return-err', 'Return date must be after pickup date.');
    ok = false;
  } else {
    setFieldState(retEl, true);
    clearErr('b-return-err');
  }
  if (!ok) return;

  showToast('Booking confirmed! Check your email for details.', 'success');
  document.getElementById('booking-form').reset();
  document.querySelectorAll('#booking-form .form-control').forEach(el => {
    el.classList.remove('valid', 'error');
  });
  document.getElementById('sum-car').textContent = '—';
  document.getElementById('sum-days').textContent = '—';
  document.getElementById('sum-rate').textContent = '—';
  document.getElementById('sum-total').textContent = '—';
}

// ══════════════════════════════════════════════════════════
//  Booking Summary Calculator
// ══════════════════════════════════════════════════════════

function updateSummary() {
  const carSel = document.getElementById('b-car').value;
  const pickup = document.getElementById('b-pickup').value;
  const ret = document.getElementById('b-return').value;

  if (carSel && pickup && ret && ret > pickup) {
    const [name, rate] = carSel.split('|');
    const days = Math.round((new Date(ret) - new Date(pickup)) / (1000 * 60 * 60 * 24));
    const total = days * parseInt(rate);

    document.getElementById('sum-car').textContent = name;
    document.getElementById('sum-days').textContent = days + ' day' + (days > 1 ? 's' : '');
    document.getElementById('sum-rate').textContent = '₹' + parseInt(rate).toLocaleString('en-IN') + '/day';
    document.getElementById('sum-total').textContent = '₹' + total.toLocaleString('en-IN');
  }
}

// ══════════════════════════════════════════════════════════
//  Fleet Filter
// ══════════════════════════════════════════════════════════

function filterFleet(btn, cat) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#fleet-grid .car-card').forEach(card => {
    const cats = card.getAttribute('data-cat') || '';
    card.style.display = (cat === 'all' || cats.includes(cat)) ? '' : 'none';
  });
}

// ══════════════════════════════════════════════════════════
//  Toast Notifications
// ══════════════════════════════════════════════════════════

function showToast(msg, type) {
  const t = document.getElementById('toast');
  t.innerHTML = (type === 'success' ? '✅ ' : 'ℹ️ ') + msg;
  t.className = 'toast show' + (type ? ' ' + type + '-toast' : '');
  setTimeout(() => {
    t.classList.remove('show');
  }, 4000);
}

// ══════════════════════════════════════════════════════════
//  Initialization
// ══════════════════════════════════════════════════════════

(function init() {
  // Set min date for booking inputs to today
  const today = new Date().toISOString().split('T')[0];
  const p = document.getElementById('b-pickup');
  const r = document.getElementById('b-return');
  if (p) p.min = today;
  if (r) r.min = today;
})();
