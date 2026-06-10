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

// ===== Extra UI Interactions: button ripple & card tilt =====
(function() {
  // Button ripple effect
  document.addEventListener('click', function(e) {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.left = (e.clientX - rect.left) + 'px';
    ripple.style.top = (e.clientY - rect.top) + 'px';
    btn.appendChild(ripple);
    setTimeout(() => { ripple.remove(); }, 700);
  });

  // Tilt interaction for cards
  const cards = document.querySelectorAll('.car-card, .feature-card, .service-card');
  cards.forEach(card => {
    card.classList.add('tilt-card');
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 12; // degrees
      const rotateX = (0.5 - y) * 10; // degrees
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'none';
      card.style.transition = 'transform 0.6s cubic-bezier(0.2,1,0.3,1)';
      setTimeout(() => { card.style.transition = ''; }, 600);
    });
  });

  // Add shiny class to primary hero buttons for subtle shimmer
  document.querySelectorAll('.hero-buttons .btn-primary').forEach(b => b.classList.add('shiny'));
})();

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
  const loginBtn = document.getElementById('nav-login-btn');
  const signupBtn = document.getElementById('nav-signup-btn');
  const logoutBtn = document.getElementById('nav-logout-btn');
  if (loginBtn) loginBtn.style.display = '';
  if (signupBtn) signupBtn.style.display = '';
  if (logoutBtn) logoutBtn.style.display = 'none';
  showToast('You have been logged out.', '');
  showPage('login-page');
}

function setLoggedIn(name) {
  isLoggedIn = true;
  currentUser = name;
  const loginBtn = document.getElementById('nav-login-btn');
  const signupBtn = document.getElementById('nav-signup-btn');
  const logoutBtn = document.getElementById('nav-logout-btn');
  if (loginBtn) loginBtn.style.display = 'none';
  if (signupBtn) signupBtn.style.display = 'none';
  if (logoutBtn) logoutBtn.style.display = '';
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
    showErr(errId, 'Name must contain alphabets only. Numbers and special characters are not allowed.');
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
  if (phoneEl.value.trim() && !validatePhone(phoneEl, 'c-phone-err')) ok = false;
  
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
  if (!ok) {
    alert('Please fill all required fields with valid data.');
    return;
  }

  showToast("Message sent! We'll get back to you within 2 hours.", 'success');
  document.getElementById('contactForm').reset();
  document.querySelectorAll('#contactForm .form-control').forEach(el => {
    el.classList.remove('valid', 'error');
  });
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
  if (!validatePhone(phoneEl, 'b-phone-err', true)) ok = false;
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

  window.location.href = 'Error.html';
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

  // Mobile menu initialization
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileClose = document.querySelector('.mobile-close');

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileMenu.classList.add('open');
      navToggle.classList.add('active');
      document.body.style.overflow = 'hidden';
    });

    const closeMenu = () => {
      mobileMenu.classList.remove('open');
      navToggle.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (mobileClose) {
      mobileClose.addEventListener('click', closeMenu);
    }

    // Close menu when clicking links
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', closeMenu);
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!mobileMenu.contains(e.target) && !navToggle.contains(e.target)) {
        closeMenu();
      }
    });
  }

  // Legacy hamburger menu toggle (if exists)
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  const navAuth = document.querySelector('.nav-auth');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      navAuth.classList.toggle('active');
      hamburger.classList.toggle('active');
    });
  }

  // Contact form submission and dynamic validation
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', submitContact);
  }

  const cName = document.getElementById('c-name');
  if (cName) {
    cName.addEventListener('input', function() {
      this.value = this.value.replace(/[^a-zA-Z\s]/g, '');
      validateAlpha(this, 'c-name-err', 'Please enter your name.');
    });
  }

  const cEmail = document.getElementById('c-email');
  if (cEmail) {
    cEmail.addEventListener('input', function() {
      validateEmail(this, 'c-email-err');
    });
  }

  const cPhone = document.getElementById('c-phone');
  if (cPhone) {
    cPhone.addEventListener('input', function() {
      validatePhone(this, 'c-phone-err', false);
    });
  }

  // Scroll Animation Observer
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        let delay = 0;
        
        // Check for delay classes
        if (entry.target.classList.contains('delay-100')) delay = 100;
        if (entry.target.classList.contains('delay-200')) delay = 200;
        if (entry.target.classList.contains('delay-300')) delay = 300;
        if (entry.target.classList.contains('delay-400')) delay = 400;
        if (entry.target.classList.contains('delay-500')) delay = 500;
        if (entry.target.classList.contains('delay-600')) delay = 600;
        
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    observer.observe(el);
  });

  // FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    item.addEventListener('click', () => {
      const answer = item.querySelector('.faq-answer');
      const icon = item.querySelector('.faq-icon');
      
      // Toggle current item
      if (answer.style.display === 'block') {
        answer.style.display = 'none';
        icon.textContent = '+';
        icon.style.transform = 'rotate(0deg)';
      } else {
        // Close all other items first
        faqItems.forEach(otherItem => {
          const otherAnswer = otherItem.querySelector('.faq-answer');
          const otherIcon = otherItem.querySelector('.faq-icon');
          otherAnswer.style.display = 'none';
          otherIcon.textContent = '+';
          otherIcon.style.transform = 'rotate(0deg)';
        });
        
        // Open current item
        answer.style.display = 'block';
        icon.textContent = '−';
        icon.style.transform = 'rotate(180deg)';
      }
    });
  });

  // Subscribe Button Handler
  const subscribeBtn = document.getElementById('subscribeBtn');
  const emailInput = document.getElementById('emailInput');
  if (subscribeBtn) {
    subscribeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      
      if (!emailInput) return;
      
      const email = emailInput.value.trim();
      
      if (!email) {
        alert('Please enter your email address.');
        if (emailInput) emailInput.focus();
        return;
      }
      
      const gmailRegex = /^[a-zA-Z0-9._%+\-]+@gmail\.com$/;
      
      if (!gmailRegex.test(email)) {
        alert('Please enter a valid @gmail.com email address.');
        if (emailInput) emailInput.focus();
        return;
      }
      
      window.location.href = 'Error.html';
    });
  }

  // Redirect all buttons to Error.html, except on the Error page itself, dashboard pages, and validation forms
  const excludedPages = [
    'Error.html', 'user-dashboard.html', 'admin-dashboard.html', 
    'my-bookings.html', 'favourites.html', 'profile.html', 
    'loyalty.html', 'notifications.html', 'settings.html',
    'cars.html', 'contact.html'
  ];
  
  const isExcludedPage = excludedPages.some(page => window.location.pathname.endsWith(page));
  
  if (!isExcludedPage) {
    document.querySelectorAll('button, .btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const form = btn.closest('form');
        if (form && ['signupForm', 'loginForm', 'contactForm', 'booking-form'].includes(form.id)) {
          return; // Let the form's submit validation handle it
        }
        
        // Allow explicit navigation for specific pages
        if (btn.tagName === 'A') {
          const href = btn.getAttribute('href');
          if (href && ['login.html', 'signup.html', 'index.html'].includes(href)) {
            return; // Let the link work normally
          }
        }
        
        e.preventDefault();
        window.location.href = 'Error.html';
      });
    });
  }

  // Dynamic Navbar Update based on active session
  const sessionUser = sessionStorage.getItem('apexdrive_user');
  if (sessionUser) {
    try {
      const parsedUser = JSON.parse(sessionUser);
      // Update desktop navbar
      const navAuth = document.querySelector('.nav-auth');
      if (navAuth) {
        navAuth.innerHTML = `
          <a href="user-dashboard.html" class="btn btn-outline" style="margin-right:10px;">Dashboard</a>
          <button onclick="sessionLogout()" class="btn btn-primary">Log Out</button>
        `;
      }
      
      // Update mobile menu
      const mobileMenu = document.querySelector('.mobile-menu');
      if (mobileMenu) {
        const mobileLinks = mobileMenu.querySelectorAll('a');
        mobileLinks.forEach(link => {
          const href = link.getAttribute('href');
          if (href === 'login.html') {
            link.setAttribute('href', 'user-dashboard.html');
            link.textContent = 'Dashboard';
          } else if (href === 'signup.html') {
            link.setAttribute('href', '#');
            link.textContent = 'Log Out';
            link.addEventListener('click', (e) => {
              e.preventDefault();
              sessionLogout();
            });
          }
        });
      }
    } catch (err) {
      console.error('Error parsing session storage user:', err);
    }
  }
})();

window.sessionLogout = function() {
  sessionStorage.removeItem('apexdrive_user');
  window.location.href = 'index.html';
};
