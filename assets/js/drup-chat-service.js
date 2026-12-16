/*
 * Drup Shop — لایهٔ سرویس چت‌بات (ChatService)
 * این فایل از رابط کاربری جداست و فقط وظیفهٔ «گرفتن پاسخ» را دارد.
 * اگر API کامل تنظیم نشده باشد، همیشه به‌صورت امن در حالت آزمایشی می‌ماند
 * و هیچ درخواستی به بیرون ارسال نمی‌کند.
 */
(function () {
  'use strict';

  var ns = (window.DrupChat = window.DrupChat || {});

  function chatError(code, detail) {
    var err = new Error(code);
    err.name = 'ChatError';
    err.code = code; // network | timeout | invalid_response | http | unknown
    err.detail = detail;
    return err;
  }

  function newSessionId() {
    try {
      return window.crypto.randomUUID();
    } catch (e) {
      return 'dsc-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    }
  }

  // فقط https یا هم‌مبدأ با سایت پذیرفته می‌شود.
  function resolveApiUrl(api) {
    if (!api || typeof api.url !== 'string' || !api.url.trim()) return null;
    try {
      var url = new URL(api.url.trim(), window.location.href);
      if (url.protocol === 'https:' || url.origin === window.location.origin) return url;
    } catch (e) { /* آدرس نامعتبر */ }
    return null;
  }

  function isApiReady(config) {
    var api = config.api || {};
    return (
      config.mode === 'api' &&
      resolveApiUrl(api) !== null &&
      typeof api.buildRequest === 'function' &&
      typeof api.parseResponse === 'function'
    );
  }

  ns.createChatService = function createChatService(config) {
    var sessionId = newSessionId();

    function sendMock() {
      var mock = config.mock || {};
      var min = Number(mock.minDelayMs) || 900;
      var max = Math.max(min, Number(mock.maxDelayMs) || 1500);
      var wait = min + Math.random() * (max - min);
      return new Promise(function (resolve) {
        window.setTimeout(function () {
          resolve({ text: String(mock.replyText || ''), mock: true });
        }, wait);
      });
    }

    function sendApi(ctx) {
      var api = config.api;
      var url = resolveApiUrl(api);
      var method = String(api.method || 'POST').toUpperCase();
      var payload;

      try {
        payload = api.buildRequest({
          message: ctx.message,
          history: ctx.history || [],
          sessionId: sessionId,
          pageUrl: window.location.href
        });
      } catch (e) {
        return Promise.reject(chatError('unknown'));
      }

      var init = {
        method: method,
        headers: Object.assign({}, api.headers || {}),
        credentials: api.credentials || 'omit',
        cache: 'no-store'
      };

      if (method === 'GET' || method === 'HEAD') {
        if (payload && typeof payload === 'object') {
          Object.keys(payload).forEach(function (key) {
            url.searchParams.set(key, String(payload[key]));
          });
        }
      } else {
        init.body = typeof payload === 'string' ? payload : JSON.stringify(payload);
      }

      var controller = typeof AbortController === 'function' ? new AbortController() : null;
      var timedOut = false;
      var timer = null;
      if (controller) {
        init.signal = controller.signal;
        timer = window.setTimeout(function () {
          timedOut = true;
          controller.abort();
        }, Number(api.timeoutMs) || 90000);
      }
      function clear() { if (timer) window.clearTimeout(timer); }

      return fetch(url.toString(), init)
        .then(function (res) {
          if (!res.ok) throw chatError('http', res.status);
          if (api.responseType === 'text') return res.text();
          return res.json().catch(function () { throw chatError('invalid_response'); });
        })
        .then(function (data) {
          var out;
          try { out = api.parseResponse(data); } catch (e) { throw chatError('invalid_response'); }
          if (out && typeof out === 'object' && typeof out.text === 'string') out = out.text;
          if (typeof out !== 'string' || !out.trim()) throw chatError('invalid_response');
          // پاسخ کامل سرور بدون بریدن تعداد کاراکترها به رابط کاربری تحویل داده می‌شود.
          return { text: out.trim(), mock: false };
        })
        .then(
          function (result) { clear(); return result; },
          function (err) {
            clear();
            if (err && err.name === 'ChatError') throw err;
            if (timedOut || (err && err.name === 'AbortError')) throw chatError('timeout');
            throw chatError('network');
          }
        );
    }

    return {
      get mode() { return isApiReady(config) ? 'api' : 'mock'; },
      send: function send(ctx) {
        return isApiReady(config) ? sendApi(ctx) : sendMock(ctx);
      }
    };
  };
})();
