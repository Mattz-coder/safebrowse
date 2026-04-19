// ═══════════════════════════════════════════════
// SafeBrowse PWA — LOCKDOWN MODE v2
// ═══════════════════════════════════════════════

(function () {
  'use strict';

  // ─── CONFIG ───
  const CONFIG = {
    adminPin: '',
    storageKey: 'safebrowse_data_v2',
    lockdown: true,
  };

  // ─── DEFAULT SITES ───
  const DEFAULTS = [
    { id: 1, name: 'Google',      url: 'https://www.google.com',    icon: '🔍', color: '#4285f4' },
    { id: 2, name: 'YouTube',     url: 'https://www.youtube.com',   icon: '▶️', color: '#ff0000' },
    { id: 3, name: 'Wikipedia',   url: 'https://pt.wikipedia.org',  icon: '📚', color: '#636466' },
    { id: 4, name: 'Google Maps', url: 'https://maps.google.com',   icon: '🗺️', color: '#34a853' },
    { id: 5, name: 'Gmail',       url: 'https://mail.google.com',   icon: '✉️', color: '#ea4335' },
  ];

  const COLORS = ['#3b82f6','#ef4444','#22c55e','#f59e0b','#8b5cf6','#ec4899','#06b6d4','#f97316','#14b8a6','#f43f5e'];
  const ICONS  = ['🌐','📄','💼','🎯','📊','🛒','🎓','🏢','🔧','💡','📰','🎮','🏥','🏦','📱'];

  let sites = [];
  let nextId = 100;
  let isUnlocked = false;

  // ─── STORAGE ───
  function load() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (raw) {
        const d = JSON.parse(raw);
        sites = d.sites || [];
        nextId = d.nextId || 100;
        CONFIG.adminPin = d.adminPin || '';
        CONFIG.lockdown = d.lockdown !== undefined ? d.lockdown : true;
        return;
      }
    } catch {}
    sites = [...DEFAULTS];
    nextId = 10;
    save();
  }

  function save() {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify({
      sites, nextId, adminPin: CONFIG.adminPin, lockdown: CONFIG.lockdown,
    }));
  }

  const $ = (s) => document.getElementById(s);
  const host = (url) => { try { return new URL(url).hostname; } catch { return ''; } };
  const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const launcher   = $('launcher');
  const lBody      = $('l-body');
  const browser    = $('browser');
  const urlText    = $('url-text');
  const ldBar      = $('ld-bar');
  const frame      = $('main-frame');
  const blocked    = $('blocked');
  const blockedMsg = $('blocked-msg');
  const cfgOverlay = $('cfg-overlay');
  const cfgList    = $('cfg-list');
  const pwOverlay  = $('pw-overlay');
  const pwErr      = $('pw-err');
  const installBar = $('install-banner');
  const lockScreen = $('lock-screen');
  const exitOverlay= $('exit-overlay');

  // ═══════════════════════════════════════
  // LOCKDOWN SYSTEM
  // ═══════════════════════════════════════

  function isLocked() {
    return CONFIG.lockdown && CONFIG.adminPin && !isUnlocked;
  }

  function enterFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  // When fullscreen is exited → show lock screen
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && isLocked()) {
      showLockScreen();
    }
  });

  function showLockScreen() {
    lockScreen.classList.add('show');
    $('lock-pin').value = '';
    $('lock-err').style.display = 'none';
    setTimeout(() => $('lock-pin').focus(), 200);
    setTimeout(enterFullscreen, 400);
  }

  function hideLockScreen() {
    lockScreen.classList.remove('show');
    enterFullscreen();
  }

  $('lock-btn').addEventListener('click', checkLockPin);
  $('lock-pin').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') checkLockPin();
  });

  function checkLockPin() {
    if ($('lock-pin').value === CONFIG.adminPin) {
      isUnlocked = true;
      hideLockScreen();
      resetUnlockTimer();
    } else {
      $('lock-err').style.display = 'block';
      $('lock-pin').value = '';
      $('lock-pin').focus();
    }
  }

  let unlockTimer = null;
  function resetUnlockTimer() {
    clearTimeout(unlockTimer);
    unlockTimer = setTimeout(() => { isUnlocked = false; }, 60000);
  }

  // ─── BLOCK KEYS ───
  document.addEventListener('keydown', (e) => {
    if (!isLocked()) return;

    const blockedKeys = ['Escape','F11','F12','F5'];
    const ctrlBlocked = ['w','W','t','T','n','N','l','L','r','R','Tab'];
    const altBlocked  = ['F4','Tab'];

    if (blockedKeys.includes(e.key)) {
      e.preventDefault(); e.stopPropagation();
      if (e.key === 'Escape') showLockScreen();
      return false;
    }
    if (e.ctrlKey && ctrlBlocked.includes(e.key)) {
      e.preventDefault(); e.stopPropagation(); return false;
    }
    if (e.altKey && altBlocked.includes(e.key)) {
      e.preventDefault(); e.stopPropagation(); return false;
    }
    if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j')) {
      e.preventDefault(); e.stopPropagation(); return false;
    }
  }, true);

  // Block right click
  document.addEventListener('contextmenu', (e) => {
    if (isLocked()) { e.preventDefault(); return false; }
  });

  // Block close/navigate away
  window.addEventListener('beforeunload', (e) => {
    if (isLocked()) {
      e.preventDefault();
      e.returnValue = 'SafeBrowse está bloqueado.';
      return e.returnValue;
    }
  });

  // Re-focus when losing focus
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      requestWakeLock();
      if (isLocked()) enterFullscreen();
    }
  });

  window.addEventListener('blur', () => {
    if (isLocked()) setTimeout(() => window.focus(), 100);
  });

  // ─── EXIT DIALOG ───
  function showExitDialog() {
    if (!CONFIG.adminPin) {
      if (document.fullscreenElement) document.exitFullscreen();
      return;
    }
    exitOverlay.classList.add('open');
    $('exit-pin').value = '';
    $('exit-err').style.display = 'none';
    $('exit-pin').focus();
  }

  $('btn-exit-confirm').addEventListener('click', checkExitPin);
  $('exit-pin').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') checkExitPin();
  });

  function checkExitPin() {
    if ($('exit-pin').value === CONFIG.adminPin) {
      isUnlocked = true;
      exitOverlay.classList.remove('open');
      if (document.fullscreenElement) document.exitFullscreen();
    } else {
      $('exit-err').style.display = 'block';
      $('exit-pin').value = '';
      $('exit-pin').focus();
    }
  }

  $('btn-exit-cancel').addEventListener('click', () => {
    exitOverlay.classList.remove('open');
    enterFullscreen();
  });

  // ═══════════════════════════════════════
  // LAUNCHER
  // ═══════════════════════════════════════

  function renderLauncher() {
    if (!sites.length) {
      lBody.innerHTML = `
        <div class="empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"/>
            <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
          </svg>
          <p>Nenhum site cadastrado.<br>Toque em ⚙️ para adicionar sites.</p>
        </div>`;
      return;
    }

    let html = '<p class="section-lbl">Sites Autorizados</p><div class="grid">';
    sites.forEach((s, i) => {
      html += `
        <div class="card" data-url="${s.url}" style="animation-delay:${i * .04}s">
          <div class="card-icon" style="background:${s.color}18;color:${s.color}">${s.icon}</div>
          <div class="card-info">
            <h3>${s.name}</h3>
            <p>${host(s.url)}</p>
          </div>
        </div>`;
    });
    html += '</div>';
    lBody.innerHTML = html;

    lBody.querySelectorAll('.card').forEach(c => {
      c.addEventListener('click', () => openSite(c.dataset.url));
    });
  }

  // ═══════════════════════════════════════
  // BROWSER
  // ═══════════════════════════════════════

  function openSite(url) {
    blocked.classList.remove('show');
    launcher.classList.add('hidden');
    urlText.textContent = url;
    ldBar.className = 'ld on';
    frame.src = url;
    frame.onload = () => {
      ldBar.className = 'ld ok';
      setTimeout(() => { ldBar.className = 'ld'; }, 600);
    };
    setTimeout(() => browser.classList.add('active'), 80);
  }

  function closeBrowser() {
    browser.classList.remove('active');
    blocked.classList.remove('show');
    frame.src = 'about:blank';
    setTimeout(() => launcher.classList.remove('hidden'), 280);
  }

  $('btn-home').addEventListener('click', closeBrowser);
  $('btn-back').addEventListener('click', () => { try { window.history.back(); } catch {} });
  $('btn-fwd').addEventListener('click', () => { try { window.history.forward(); } catch {} });
  $('btn-reload').addEventListener('click', () => {
    ldBar.className = 'ld on';
    frame.src = frame.src;
    frame.onload = () => {
      ldBar.className = 'ld ok';
      setTimeout(() => { ldBar.className = 'ld'; }, 600);
    };
  });
  $('btn-blocked-home').addEventListener('click', closeBrowser);

  // ═══════════════════════════════════════
  // CONFIG
  // ═══════════════════════════════════════

  function renderCfg() {
    if (!sites.length) {
      cfgList.innerHTML = '<li style="justify-content:center;color:var(--text-3);font-size:13px;border-style:dashed">Nenhum site adicionado</li>';
      return;
    }
    cfgList.innerHTML = sites.map((s, i) => `
      <li>
        <span style="font-size:22px">${s.icon}</span>
        <div class="cfg-label">
          <strong>${s.name}</strong>
          <span>${s.url}</span>
        </div>
        <button class="btn-del" data-idx="${i}" title="Remover">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
          </svg>
        </button>
      </li>`).join('');

    cfgList.querySelectorAll('.btn-del').forEach(b => {
      b.addEventListener('click', () => {
        sites.splice(+b.dataset.idx, 1);
        save(); renderCfg();
      });
    });
  }

  function openConfig() {
    if (CONFIG.adminPin) {
      pwOverlay.classList.add('open');
      pwErr.style.display = 'none';
      $('input-pw').value = '';
      $('input-pw').focus();
    } else {
      showConfigPanel();
    }
  }

  function showConfigPanel() {
    cfgOverlay.classList.add('open');
    renderCfg();
    renderPinSection();
    renderLockdownToggle();
  }

  function closeConfig() {
    cfgOverlay.classList.remove('open');
    isUnlocked = false;
    renderLauncher();
    if (CONFIG.lockdown && CONFIG.adminPin) enterFullscreen();
  }

  function addSite() {
    const n = $('input-name').value.trim();
    let u = $('input-url').value.trim();
    if (!n || !u) return;
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    try { new URL(u); } catch { return; }
    sites.push({ id: nextId++, name: n, url: u, icon: rnd(ICONS), color: rnd(COLORS) });
    save();
    $('input-name').value = '';
    $('input-url').value = '';
    $('input-name').focus();
    renderCfg();
  }

  function renderPinSection() {
    const el = $('pin-section');
    if (CONFIG.adminPin) {
      el.innerHTML = `
        <div class="cfg-box">
          <div>
            <strong>🔒 PIN ativo</strong>
            <p>Configurações, saída e tela cheia protegidos por PIN</p>
          </div>
          <button class="btn-ghost" id="btn-remove-pin">Remover</button>
        </div>`;
      $('btn-remove-pin').addEventListener('click', () => {
        CONFIG.adminPin = ''; save(); renderPinSection();
      });
    } else {
      el.innerHTML = `
        <div class="form-row">
          <input type="password" id="input-new-pin" placeholder="Criar PIN (mínimo 4 dígitos)" inputmode="numeric" pattern="[0-9]*" />
          <button class="btn-add" id="btn-set-pin">Definir</button>
        </div>
        <p class="hint-text">
          ⚠️ Com o PIN ativo, <strong>ninguém sai do app</strong> sem digitá-lo. Bloqueio total de ESC, Alt+F4, atalhos e saída de tela cheia.
        </p>`;
      $('btn-set-pin').addEventListener('click', setPin);
      $('input-new-pin').addEventListener('keydown', (e) => { if (e.key === 'Enter') setPin(); });
    }
  }

  function setPin() {
    const v = $('input-new-pin').value.trim();
    if (v.length >= 4) {
      CONFIG.adminPin = v; save(); renderPinSection();
    }
  }

  function renderLockdownToggle() {
    const el = $('lockdown-section');
    el.innerHTML = `
      <div class="cfg-box">
        <div>
          <strong>🛡️ Bloqueio Total</strong>
          <p>Bloqueia ESC, Alt+F4, atalhos, saída de tela cheia e fechar aba</p>
        </div>
        <label class="toggle">
          <input type="checkbox" id="chk-lockdown" ${CONFIG.lockdown ? 'checked' : ''} />
          <span class="toggle-slider"></span>
        </label>
      </div>`;
    $('chk-lockdown').addEventListener('change', (e) => {
      CONFIG.lockdown = e.target.checked; save();
    });
  }

  // Buttons
  $('btn-config').addEventListener('click', openConfig);
  $('btn-close-cfg').addEventListener('click', closeConfig);
  $('btn-done-cfg').addEventListener('click', closeConfig);
  $('btn-add-site').addEventListener('click', addSite);
  $('btn-exit').addEventListener('click', showExitDialog);

  [$('input-name'), $('input-url')].forEach(el => {
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') addSite(); });
  });

  // PW modal
  $('btn-cancel-pw').addEventListener('click', () => pwOverlay.classList.remove('open'));
  $('btn-confirm-pw').addEventListener('click', () => {
    if ($('input-pw').value === CONFIG.adminPin) {
      isUnlocked = true; resetUnlockTimer();
      pwOverlay.classList.remove('open');
      showConfigPanel();
    } else {
      pwErr.style.display = 'block';
      $('input-pw').value = '';
      $('input-pw').focus();
    }
  });
  $('input-pw').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('btn-confirm-pw').click();
  });

  // Fullscreen btn
  $('btn-fs').addEventListener('click', () => {
    if (!document.fullscreenElement) {
      enterFullscreen();
    } else if (isLocked()) {
      showExitDialog();
    } else {
      document.exitFullscreen();
    }
  });

  // ─── PWA INSTALL ───
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferredPrompt = e;
    installBar.classList.add('show');
  });
  $('btn-install-app').addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installBar.classList.remove('show');
    }
  });
  $('btn-dismiss-install').addEventListener('click', () => installBar.classList.remove('show'));
  window.addEventListener('appinstalled', () => { installBar.classList.remove('show'); deferredPrompt = null; });

  // ─── SERVICE WORKER ───
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  // ─── WAKE LOCK ───
  async function requestWakeLock() {
    if ('wakeLock' in navigator) {
      try { await navigator.wakeLock.request('screen'); } catch {}
    }
  }

  // ─── INIT ───
  load();
  renderLauncher();
  requestWakeLock();

  // Auto fullscreen on first touch/click when locked
  if (CONFIG.lockdown && CONFIG.adminPin) {
    const autoFS = () => {
      enterFullscreen();
      document.removeEventListener('click', autoFS);
      document.removeEventListener('touchstart', autoFS);
    };
    document.addEventListener('click', autoFS, { once: true });
    document.addEventListener('touchstart', autoFS, { once: true });
  }

})();
