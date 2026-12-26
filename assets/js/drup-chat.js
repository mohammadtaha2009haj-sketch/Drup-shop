
/*
 * Drup Shop — رابط کاربری چت‌بات پشتیبانی
 * وابسته به: drup-chat-config.js و drup-chat-service.js (به همین ترتیب بارگذاری شوند).
 * این فایل هیچ ارتباطی با کدهای فعلی سایت (app.js) ندارد و فقط یک ریشهٔ مستقل
 * (#drupChatRoot) به انتهای body اضافه می‌کند. تنها متغیر سراسری: window.DrupChat
 */
(function () {
  'use strict';

  var ns = window.DrupChat;
  if (!ns || !ns.config || typeof ns.createChatService !== 'function') return;
  if (ns.mounted) return;

  ns.mounted = true;

  var cfg = ns.config;
  var ui = cfg.ui;
  var t = cfg.texts;
  var service = ns.createChatService(cfg);

  var mqMobile = window.matchMedia('(max-width: 640px), (max-height: 520px)');
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var ICON_CHAT =
    '<svg class="dnav-bot" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path class="dnav-ant" d="M12 2.2v2.6"/><circle class="dnav-ant-dot" cx="12" cy="2.2" r="1"/>' +
    '<rect x="4.5" y="5.2" width="15" height="11.3" rx="4"/><path d="M2.6 9.6v3.2M21.4 9.6v3.2"/>' +
    '<circle class="dnav-eye" cx="9.2" cy="10.2" r="1.1" fill="currentColor" stroke="none"/>' +
    '<circle class="dnav-eye" cx="14.8" cy="10.2" r="1.1" fill="currentColor" stroke="none"/>' +
    '<path d="M9.4 13.2c1.5.9 3.7.9 5.2 0"/><path d="M9.2 16.5v2.1c0 .5.6.8 1 .4l2.3-2.5"/>' +
    '</svg>';

  var ICON_CLOSE =
    '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">' +
    '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  var ICON_SEND =
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' +
    '<path fill="currentColor" d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z"/></svg>';

  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------------- ساخت DOM ---------------- */

  var root = document.createElement('div');
  root.className = 'dsc-root';
  root.id = 'drupChatRoot';
  root.setAttribute('dir', 'rtl');
  root.setAttribute('lang', 'fa');

  root.innerHTML =
    '<div class="dsc-launcher">' +
      '<div class="dsc-welcome" hidden aria-live="polite">' +
        '<button type="button" class="dsc-welcome__text">' + esc(t.welcome) + '</button>' +
        '<button type="button" class="dsc-welcome__close" aria-label="' + esc(t.welcomeClose) + '">&times;</button>' +
      '</div>' +
      '<button type="button" class="dsc-fab" aria-haspopup="dialog" aria-expanded="false" aria-controls="drupChatWindow" aria-label="' + esc(t.fabOpen) + '">' +
        '<span class="dsc-fab__icon dsc-fab__icon--chat">' + ICON_CHAT + '</span>' +
        '<span class="dsc-fab__icon dsc-fab__icon--close">' + ICON_CLOSE + '</span>' +
      '</button>' +
    '</div>' +

    '<section class="dsc-window" id="drupChatWindow" role="dialog" aria-modal="false" aria-labelledby="drupChatTitle" tabindex="-1" hidden>' +
      '<header class="dsc-head">' +
        '<div class="dsc-avatar" aria-hidden="true">' + ICON_CHAT + '<span class="dsc-online"></span></div>' +
        '<div class="dsc-head__text">' +
          '<h2 class="dsc-title" id="drupChatTitle">' + esc(t.title) + '</h2>' +
          '<p class="dsc-sub">' + esc(t.subtitle) + '<span class="dsc-sr"> — ' + esc(t.online) + '</span></p>' +
        '</div>' +
        '<button type="button" class="dsc-close" aria-label="' + esc(t.close) + '">' + ICON_CLOSE + '</button>' +
      '</header>' +

      '<div class="dsc-messages" role="log" aria-live="polite" aria-relevant="additions" aria-label="' + esc(t.messagesLabel) + '" tabindex="0">' +
        '<div class="dsc-empty">' +
          '<div class="dsc-empty__icon" aria-hidden="true">' + ICON_CHAT + '</div>' +
          '<p class="dsc-empty__title">' + esc(t.emptyTitle) + '</p>' +
          '<p class="dsc-empty__text">' + esc(t.emptyText) + '</p>' +
          '<span class="dsc-notice" hidden>' + esc(t.mockNotice) + '</span>' +
        '</div>' +
      '</div>' +

      '<div class="dsc-footer">' +
        '<p class="dsc-hint" role="status"></p>' +
        '<form class="dsc-composer" novalidate>' +
          '<div class="dsc-field">' +
            '<textarea class="dsc-input" rows="1" dir="auto" maxlength="' + Number(ui.maxMessageLength || 1000) + '" placeholder="' + esc(t.placeholder) + '" aria-label="' + esc(t.inputLabel) + '"></textarea>' +
          '</div>' +
          '<button type="submit" class="dsc-send" aria-disabled="true" aria-label="' + esc(t.send) + '">' + ICON_SEND + '</button>' +
        '</form>' +
      '</div>' +
    '</section>';

  document.body.appendChild(root);

  function $(selector) {
    return root.querySelector(selector);
  }

  var launcher = $('.dsc-launcher');
  var welcome = $('.dsc-welcome');
  var welcomeText = $('.dsc-welcome__text');
  var welcomeClose = $('.dsc-welcome__close');
  var fab = $('.dsc-fab');
  var win = $('.dsc-window');
  var closeBtn = $('.dsc-close');
  var messages = $('.dsc-messages');
  var empty = $('.dsc-empty');
  var notice = $('.dsc-notice');
  var hint = $('.dsc-hint');
  var form = $('.dsc-composer');
  var input = $('.dsc-input');
  var sendBtn = $('.dsc-send');

  /* ---------------- وضعیت ---------------- */

  var state = {
    open: false,
    busy: false,
    away: false,
    welcomeShown: false,
    lift: 0,
    history: []
  };

  var timers = {
    welcome: 0,
    hint: 0,
    closeWin: 0,
    closeWelcome: 0
  };

  var lastFocus = null;
  var typingEl = null;

  if (ui.showMockNotice && service.mode === 'mock') {
    notice.hidden = false;
  }

  /* ---------------- ابزارها ---------------- */

  var timeFormat = null;

  try {
    timeFormat = new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  } catch (e) {
    // مرورگر قدیمی
  }

  function formatTime(date) {
    if (timeFormat) return timeFormat.format(date);

    return (
      ('0' + date.getHours()).slice(-2) +
      ':' +
      ('0' + date.getMinutes()).slice(-2)
    );
  }

  function scrollToBottom(instant) {
    var behavior = instant || mqReduce.matches ? 'auto' : 'smooth';

    try {
      messages.scrollTo({
        top: messages.scrollHeight,
        behavior: behavior
      });
    } catch (e) {
      messages.scrollTop = messages.scrollHeight;
    }
  }

  function autosize() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  }

  function hasText() {
    return input.value.trim().length > 0;
  }

  function updateSendState() {
    var disabled = state.busy || !hasText();

    sendBtn.setAttribute(
      'aria-disabled',
      disabled ? 'true' : 'false'
    );
  }

  function showHint(text) {
    window.clearTimeout(timers.hint);

    hint.textContent = text;

    timers.hint = window.setTimeout(function () {
      hint.textContent = '';
    }, 2500);
  }

  /* ---------------- پیام‌ها ---------------- */

  function buildMessage(role, text, opts) {
    opts = opts || {};

    var isUser = role === 'user';

    var wrap = document.createElement('div');
    wrap.className = 'dsc-msg dsc-msg--' + role;

    var who = document.createElement('span');
    who.className = 'dsc-sr';
    who.textContent = (isUser ? t.you : t.assistant) + ': ';

    var bubble = document.createElement('div');
    bubble.className = 'dsc-bubble';

    var p = document.createElement('p');
    p.className = 'dsc-text';
    p.setAttribute('dir', 'auto');

    // نمایش امن متن؛ بدون تزریق HTML
    p.textContent = text;
    // حفظ خطوط جدید و خوانایی پاسخ‌های چندخطی
    p.style.whiteSpace = 'pre-wrap';
    p.style.lineHeight = '1.9';
    p.style.overflowWrap = 'anywhere';

    bubble.appendChild(who);
    bubble.appendChild(p);

    wrap.appendChild(bubble);

    if (opts.retry) {
      var retry = document.createElement('button');

      retry.type = 'button';
      retry.className = 'dsc-retry';
      retry.textContent = t.retry;

      retry.addEventListener('click', function () {
        if (state.busy) return;

        wrap.remove();
        request(opts.retry);
      });

      wrap.appendChild(retry);
    }

    var now = new Date();

    var meta = document.createElement('div');
    meta.className = 'dsc-meta';

    var time = document.createElement('time');
    time.setAttribute('datetime', now.toISOString());
    time.textContent = formatTime(now);

    meta.appendChild(time);

    if (opts.mock) {
      var tag = document.createElement('span');
      tag.className = 'dsc-tag';
      tag.textContent = t.mockBadge;
      meta.appendChild(tag);
    }

    wrap.appendChild(meta);

    return wrap;
  }

  function addMessage(role, text, opts) {
    empty.hidden = true;

    var node = buildMessage(role, text, opts);

    messages.appendChild(node);
    scrollToBottom();

    return node;
  }

  function showTyping() {
    removeTyping();

    empty.hidden = true;

    typingEl = document.createElement('div');
    typingEl.className = 'dsc-msg dsc-msg--bot dsc-typing';

    typingEl.innerHTML =
      '<div class="dsc-bubble">' +
        '<span class="dsc-sr">' + esc(t.typing) + '</span>' +
        '<span class="dsc-dot" aria-hidden="true"></span>' +
        '<span class="dsc-dot" aria-hidden="true"></span>' +
        '<span class="dsc-dot" aria-hidden="true"></span>' +
      '</div>';

    messages.appendChild(typingEl);

    scrollToBottom();
  }

  function removeTyping() {
    if (typingEl) {
      typingEl.remove();
      typingEl = null;
    }
  }

  function setBusy(value) {
    state.busy = value;

    form.setAttribute(
      'aria-busy',
      value ? 'true' : 'false'
    );

    updateSendState();
  }

  function errorText(err) {
    var errors = t.errors || {};
    var code = err && err.code && errors[err.code]
      ? err.code
      : 'unknown';

    return errors[code] || errors.unknown || 'خطایی رخ داده است. لطفاً دوباره تلاش کنید.';
  }

  /* ---------------- ارسال و دریافت ---------------- */

  function request(text) {
    setBusy(true);
    showTyping();

    var historyLimit = Math.max(
      1,
      Number(ui.historyLimit) || 20
    );

    var history = state.history.slice(-historyLimit);

    function finished() {
      setBusy(false);

      if (state.open && !mqMobile.matches) {
        try {
          input.focus({ preventScroll: true });
        } catch (e) {
          input.focus();
        }
      }
    }

    var promise;

    try {
      promise = service.send({
        message: text,
        history: history
      });
    } catch (e) {
      promise = Promise.reject(e);
    }

    Promise.resolve(promise)
      .then(function (reply) {
        if (!reply || typeof reply.text !== 'string') {
          throw new Error('Invalid chat response');
        }

        removeTyping();

        addMessage('bot', reply.text, {
          mock: reply.mock
        });

        state.history.push(
          {
            role: 'user',
            content: text
          },
          {
            role: 'assistant',
            content: reply.text
          }
        );
        saveHistory();
        if (!reply.mock) logMessage('assistant', reply.text);

        finished();
      })
      .catch(function (err) {
        removeTyping();

        addMessage('error', errorText(err), {
          retry: text
        });

        finished();
      });
  }

  function submit() {
    var text = input.value.trim();

    if (!text) {
      showHint(t.emptyHint);
      return;
    }

    if (state.busy) return;

    addMessage('user', text);
    logMessage('user', text);

    input.value = '';
    autosize();
    updateSendState();

    hint.textContent = '';

    request(text);
  }

  /* ---------------- ذخیره در مرورگر کاربر و ثبت برای مدیر ---------------- */

  var STORE_KEY = 'drup-chat-history';
  var LOG_URL = 'https://donxdhhezslxoroiqmts.supabase.co/rest/v1/chat_logs';
  var LOG_KEY = 'sb_publishable_eJ8-urSwWyV689AzweNKrA_-CkQcjCC';

  function readJson(key) {
    try { return JSON.parse(window.localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }

  function saveHistory() {
    state.history = state.history.slice(-100);
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state.history)); } catch (e) {}
  }

  function visitorId(user) {
    var id = '';
    try { id = window.localStorage.getItem('drup-chat-visitor') || ''; } catch (e) {}
    if (!id) {
      id = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
      try { window.localStorage.setItem('drup-chat-visitor', id); } catch (e) {}
    }
    var phone = user && user.phone ? String(user.phone).slice(0, 20) : '';
    return phone ? id + '-' + phone : id;
  }

  function logMessage(role, content) {
    var user = readJson('drup-shop-user') || {};
    try {
      window.fetch(LOG_URL, {
        method: 'POST',
        keepalive: content.length < 8000,
        headers: { apikey: LOG_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({
          visitor_id: visitorId(user),
          name: String(user.name || '').slice(0, 80),
          phone: String(user.phone || '').slice(0, 20),
          role: role,
          content: String(content).slice(0, 4000)
        })
      }).catch(function () {});
    } catch (e) {}
  }

  function restoreHistory() {
    var saved = readJson(STORE_KEY);
    if (!Array.isArray(saved)) return;
    state.history = saved.filter(function (m) { return m && typeof m.content === 'string'; });
    state.history.forEach(function (m) {
      addMessage(m.role === 'user' ? 'user' : 'bot', m.content);
    });
  }

  restoreHistory();

  /* ---------------- باز و بسته شدن پنجره ---------------- */

  function lockScroll(on) {
    document.documentElement.classList.toggle(
      'dsc-scroll-lock',
      on
    );
  }

  function updateViewport() {
    var vv = window.visualViewport;

    if (state.open && mqMobile.matches && vv) {
      win.style.setProperty(
        '--dsc-vv-h',
        Math.round(vv.height) + 'px'
      );

      win.style.setProperty(
        '--dsc-vv-top',
        Math.round(vv.offsetTop) + 'px'
      );
    } else {
      win.style.removeProperty('--dsc-vv-h');
      win.style.removeProperty('--dsc-vv-top');
    }
  }

  function openWindow() {
    if (state.open || state.away) return;

    state.open = true;

    window.clearTimeout(timers.closeWin);

    hideWelcome(true);

    lastFocus = document.activeElement;

    win.hidden = false;

    void win.offsetWidth;

    win.classList.add('is-open');
    fab.classList.add('is-open');

    fab.setAttribute('aria-expanded', 'true');
    fab.setAttribute('aria-label', t.fabClose);

    if (mqMobile.matches) {
      lockScroll(true);
      updateViewport();
      win.focus({ preventScroll: true });
    } else {
      input.focus({ preventScroll: true });
    }

    scrollToBottom(true);

    document.dispatchEvent(new CustomEvent('drup-chat:state', { detail: { open: true } }));
  }

  function closeWindow(restoreFocus) {
    if (!state.open) return;

    state.open = false;

    var hadFocus = win.contains(document.activeElement);

    win.classList.remove('is-open');
    fab.classList.remove('is-open');

    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-label', t.fabOpen);

    lockScroll(false);
    updateViewport();

    document.dispatchEvent(new CustomEvent('drup-chat:state', { detail: { open: false } }));

    var finish = function () {
      if (!state.open) {
        win.hidden = true;
      }
    };

    if (mqReduce.matches) {
      finish();
    } else {
      window.clearTimeout(timers.closeWin);
      timers.closeWin = window.setTimeout(finish, 260);
    }

    if (restoreFocus !== false && (hadFocus || restoreFocus === true)) {
      fab.focus({ preventScroll: true });
    }
  }

  function toggleWindow() {
    if (state.open) {
      closeWindow(true);
    } else {
      openWindow();
    }
  }

  // دکمهٔ نوار پایین سایت از این‌ها برای باز و بسته کردن چت‌بات استفاده می‌کند
  ns.open = openWindow;
  ns.close = function () {
    closeWindow(false);
  };
  ns.toggle = toggleWindow;
  ns.isOpen = function () {
    return state.open;
  };

  /* ---------------- پیام خوشامدگویی ---------------- */

  function showWelcome() {
    if (state.open || state.away || state.welcomeShown) return;

    state.welcomeShown = true;

    welcome.hidden = false;
    welcome.classList.remove('is-leaving');

    timers.welcome = window.setTimeout(function () {
      hideWelcome(false);
    }, Number(ui.welcomeDurationMs) || 10000);
  }

  function hideWelcome(immediate) {
    window.clearTimeout(timers.welcome);
    window.clearTimeout(timers.closeWelcome);

    if (welcome.hidden) return;

    if (immediate || mqReduce.matches) {
      welcome.hidden = true;
      welcome.classList.remove('is-leaving');
      return;
    }

    welcome.classList.add('is-leaving');

    timers.closeWelcome = window.setTimeout(function () {
      welcome.hidden = true;
      welcome.classList.remove('is-leaving');
    }, 200);
  }

  // نمایش پیام را تا کنار رفتن لودر اولیهٔ سایت به تأخیر می‌اندازد
  function whenSiteReady(callback) {
    var boot = document.getElementById('bootLoad');

    if (
      !boot ||
      boot.classList.contains('hidden') ||
      !document.body.contains(boot)
    ) {
      callback();
      return;
    }

    var done = false;
    var observer = null;
    var fallback = 0;

    function finish() {
      if (done) return;

      done = true;

      if (observer) {
        observer.disconnect();
      }

      window.clearTimeout(fallback);
      callback();
    }

    if (typeof MutationObserver === 'function') {
      observer = new MutationObserver(function () {
        if (
          boot.classList.contains('hidden') ||
          !document.body.contains(boot)
        ) {
          finish();
        }
      });

      observer.observe(boot, {
        attributes: true,
        attributeFilter: ['class']
      });
    }

    fallback = window.setTimeout(finish, 8000);
  }

  /* ---------------- هماهنگی با اجزای شناور سایت ---------------- */

  var OBSTACLES = [
    '#signupFloat',
    '#cartCheckout'
  ];

  var rafId = 0;

  function syncAway() {
    var admin = document.getElementById('adminShell');

    var away = Boolean(
      ui.hideInAdmin &&
      admin &&
      admin.classList.contains('open')
    );

    if (away === state.away) return;

    state.away = away;

    root.classList.toggle('dsc-away', away);

    if (away) {
      closeWindow(false);
      hideWelcome(true);
    }
  }

  function measure() {
    rafId = 0;

    syncAway();

    var fabRect = fab.getBoundingClientRect();
    var lift = 0;

    OBSTACLES.forEach(function (selector) {
      var node = document.querySelector(selector);

      if (!node || root.contains(node)) return;
      if (node.getClientRects().length === 0) return;

      var style = window.getComputedStyle(node);

      if (
        style.visibility === 'hidden' ||
        style.display === 'none'
      ) {
        return;
      }

      var rect = node.getBoundingClientRect();

      if (
        rect.width > 0 &&
        rect.left < fabRect.right &&
        rect.right > fabRect.left
      ) {
        lift = Math.max(
          lift,
          node.offsetHeight + 12
        );
      }
    });

    if (lift !== state.lift) {
      state.lift = lift;

      root.style.setProperty(
        '--dsc-lift',
        lift + 'px'
      );
    }
  }

  function scheduleMeasure() {
    if (!rafId) {
      rafId = window.requestAnimationFrame(measure);
    }
  }

  /* ---------------- رویدادها ---------------- */

  fab.addEventListener('click', toggleWindow);

  closeBtn.addEventListener('click', function () {
    closeWindow(true);
  });

  welcomeText.addEventListener('click', openWindow);

  welcomeClose.addEventListener('click', function () {
    hideWelcome(true);
    fab.focus({ preventScroll: true });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    submit();
  });

  sendBtn.addEventListener('click', function (event) {
    if (sendBtn.getAttribute('aria-disabled') === 'true') {
      event.preventDefault();

      if (!state.busy && !hasText()) {
        showHint(t.emptyHint);
      }
    }
  });

  input.addEventListener('input', function () {
    autosize();
    updateSendState();

    if (hint.textContent) {
      hint.textContent = '';
    }
  });

  input.addEventListener('keydown', function (event) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.isComposing
    ) {
      event.preventDefault();
      submit();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || !state.open) return;

    var active = document.activeElement;

    if (root.contains(active) || active === document.body) {
      closeWindow(true);
    }
  });

  // در موبایل، فوکوس داخل پنجره می‌ماند
  win.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab' || !mqMobile.matches) return;

    var nodes = Array.prototype.filter.call(
      win.querySelectorAll(
        'button, textarea, [tabindex]:not([tabindex="-1"])'
      ),
      function (node) {
        return !node.hidden && node.getClientRects().length > 0;
      }
    );

    if (!nodes.length) return;

    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    var active = document.activeElement;

    if (event.shiftKey && (active === first || active === win)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // اسکرول فقط داخل بخش پیام‌ها
  win.addEventListener('wheel', function (event) {
    if (
      !messages.contains(event.target) &&
      !input.contains(event.target)
    ) {
      event.preventDefault();
    }
  }, {
    passive: false
  });

  win.addEventListener('touchmove', function (event) {
    if (!mqMobile.matches) return;

    if (
      !messages.contains(event.target) &&
      !input.contains(event.target)
    ) {
      event.preventDefault();
    }
  }, {
    passive: false
  });

  if (window.visualViewport) {
    var onViewport = function () {
      updateViewport();

      if (state.open && mqMobile.matches) {
        scrollToBottom(true);
      }
    };

    window.visualViewport.addEventListener(
      'resize',
      onViewport
    );

    window.visualViewport.addEventListener(
      'scroll',
      updateViewport
    );
  }

  var onMqChange = function () {
    if (!state.open) return;

    lockScroll(mqMobile.matches);
    updateViewport();
  };

  if (mqMobile.addEventListener) {
    mqMobile.addEventListener('change', onMqChange);
  } else if (mqMobile.addListener) {
    mqMobile.addListener(onMqChange);
  }

  window.addEventListener('resize', scheduleMeasure);
  window.addEventListener('orientationchange', scheduleMeasure);

  if (typeof MutationObserver === 'function') {
    new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i += 1) {
        if (!root.contains(mutations[i].target)) {
          scheduleMeasure();
          return;
        }
      }
    }).observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden']
    });
  }

  /* ---------------- شروع ---------------- */

  measure();

  whenSiteReady(function () {
    scheduleMeasure();

    timers.welcome = window.setTimeout(
      showWelcome,
      Number(ui.welcomeDelayMs) || 0
    );
  });

})();
