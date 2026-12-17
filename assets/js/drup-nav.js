/*
 * Drup Shop — نوار ناوبری پایین صفحه + صفحهٔ حساب کاربری
 * وابسته به window.DrupApp (که app.js می‌سازد) و window.DrupChat (drup-chat.js).
 * تنها متغیر سراسری این فایل: window.DrupNav
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var nav = document.getElementById('dnav');
  if (!nav) return;

  function app() {
    return window.DrupApp || null;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function isShown(id) {
    var node = byId(id);
    return Boolean(node && !node.classList.contains('hidden'));
  }

  /* ---------------- رفتن به بخش‌ها ---------------- */

  function goStore() {
    var A = app();
    if (!A) return;

    var product = byId('productPage');
    var back = byId('productBack');

    if (product && !product.classList.contains('hidden') && back) {
      // خروج درست از صفحهٔ محصول (سئو و وضعیت صفحه هم برمی‌گردد)
      back.click();
      return;
    }

    var main = document.querySelector('main.storefront');
    var onHome = Boolean(main && !main.classList.contains('hidden'));

    if (onHome) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return;
    }

    A.setStorefrontVisible(true);
    history.replaceState({}, '', './');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  function goCart() {
    var A = app();
    if (!A) return;
    if (isShown('cartPage')) return;
    A.showCartPage();
  }

  function goReviews() {
    var A = app();
    if (!A) return;
    if (isShown('reviewsPage')) return;
    A.showReviewsPage();
    history.pushState({ page: 'reviews' }, '', '/?view=reviews');
  }

  function goAccount() {
    var A = app();
    if (!A) return;

    if (!A.isRegistered()) {
      if (!isShown('signupPage')) A.openAuth();
      return;
    }

    if (isShown('accountPage')) return;
    showAccount();
  }

  function toggleChat() {
    var chat = window.DrupChat;
    if (chat && typeof chat.toggle === 'function') chat.toggle();
  }

  /* ---------------- صفحهٔ حساب کاربری ---------------- */

  function showAccount(opts) {
    var A = app();
    if (!A) return;

    if (!A.isRegistered()) {
      if (!isShown('signupPage')) A.openAuth();
      return;
    }

    A.setStorefrontVisible(false);

    var page = byId('accountPage');
    if (!page) return;

    page.classList.remove('hidden');
    fillAccount();

    if (!(opts && opts.push === false)) {
      history.pushState({ page: 'account' }, '', '/?view=account');
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    syncActive();
  }

  function setMsg(text, kind) {
    var box = byId('accMsg');
    if (!box) return;
    box.textContent = text || '';
    box.className = 'acc-msg' + (kind ? ' ' + kind : '');
  }

  function fillAccount() {
    var A = app();
    var user = A && A.currentUser();
    if (!user) return;

    var name = String(user.name || '').trim();

    byId('accAvatar').textContent = (name || 'م').charAt(0);
    byId('accName').textContent = name || '—';
    byId('accPhone').textContent = user.phone || '';

    byId('accNameInput').value = name;
    byId('accPhoneInput').value = user.phone || '';
    byId('accEmailInput').value = user.email || '';
    byId('accCityInput').value = user.city || '';
    byId('accAddressInput').value = user.address || '';

    setMsg('');
  }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var PROFILE_ERRORS = {
    INVALID_NAME: 'نام باید بین ۲ تا ۷۰ حرف باشد.',
    INVALID_EMAIL: 'ایمیل واردشده معتبر نیست.',
    INVALID_CITY: 'نام شهر باید حداکثر ۶۰ حرف باشد.',
    INVALID_ADDRESS: 'آدرس باید حداکثر ۴۰۰ حرف باشد.',
    INVALID_PHONE: 'شماره تماس معتبر نیست.',
    NOT_REGISTERED: 'حساب کاربری شما پیدا نشد. دوباره وارد شوید.',
    FORBIDDEN: 'نشست ورود شما منقضی شده است. از حساب خارج و دوباره وارد شوید.',
    RATE_LIMITED: 'تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.'
  };

  function errorText(error) {
    var message = String((error && error.message) || '');
    var codes = Object.keys(PROFILE_ERRORS);

    for (var i = 0; i < codes.length; i += 1) {
      if (message.indexOf(codes[i]) !== -1) return PROFILE_ERRORS[codes[i]];
    }

    if (
      (error && error.code === 'PGRST202') ||
      /could not find the function|update_customer_profile/i.test(message)
    ) {
      return 'ذخیرهٔ تغییرات هنوز روی سرور فعال نشده است. (فایل SQL پروژه باید یک‌بار در Supabase اجرا شود.)';
    }

    return 'ذخیرهٔ تغییرات انجام نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.';
  }

  async function saveProfile(event) {
    event.preventDefault();

    var A = app();
    var user = A && A.currentUser();
    if (!A || !user) return;

    var name = byId('accNameInput').value.trim();
    var email = byId('accEmailInput').value.trim();
    var city = byId('accCityInput').value.trim();
    var address = byId('accAddressInput').value.trim();

    if (name.length < 2 || name.length > 70) {
      setMsg(PROFILE_ERRORS.INVALID_NAME, 'err');
      return;
    }

    if (email && !EMAIL_RE.test(email)) {
      setMsg(PROFILE_ERRORS.INVALID_EMAIL, 'err');
      return;
    }

    if (city.length > 60) {
      setMsg(PROFILE_ERRORS.INVALID_CITY, 'err');
      return;
    }

    if (address.length > 400) {
      setMsg(PROFILE_ERRORS.INVALID_ADDRESS, 'err');
      return;
    }

    var button = byId('accSave');
    button.disabled = true;
    setMsg('در حال ذخیره…');

    var args = {
      p_phone: user.phone,
      p_name: name,
      p_email: email,
      p_city: city,
      p_address: address,
      p_lat: user.location_lat == null ? null : user.location_lat,
      p_lng: user.location_lng == null ? null : user.location_lng
    };

    try {
      var db = A.db;
      var current = await db.auth.getSession();

      if (!(current && current.data && current.data.session)) {
        await A.restoreSession();
      }

      var result = await db.rpc('update_customer_profile', args);

      if (
        result.error &&
        /FORBIDDEN/.test(result.error.message || '') &&
        (await A.restoreSession())
      ) {
        result = await db.rpc('update_customer_profile', args);
      }

      if (result.error) {
        console.error('profile update failed', result.error);
        setMsg(errorText(result.error), 'err');
        return;
      }

      var row = result.data || {};

      A.saveUser({
        name: row.name || name,
        email: row.email != null ? row.email : email,
        city: row.city != null ? row.city : city,
        address: row.address != null ? row.address : address
      });

      fillAccount();
      setMsg('تغییرات با موفقیت ذخیره شد ✓', 'ok');
      A.showToast('مشخصات حساب شما ذخیره شد ✓', 'success');
    } catch (err) {
      console.error('profile update failed', err);
      setMsg(errorText(err), 'err');
    } finally {
      button.disabled = false;
    }
  }

  /* ---------------- وضعیت انتخاب‌شده در نوار ---------------- */

  var RADIOS = {
    store: byId('dnav-store'),
    cart: byId('dnav-cart'),
    reviews: byId('dnav-reviews'),
    account: byId('dnav-account')
  };

  function currentSection() {
    if (isShown('accountPage') || isShown('signupPage') || isShown('userOrdersPage')) {
      return 'account';
    }

    if (isShown('cartPage') || isShown('orderPage')) return 'cart';
    if (isShown('reviewsPage')) return 'reviews';

    return 'store';
  }

  function adminActive() {
    var shell = byId('adminShell');

    if (shell && shell.classList.contains('open')) return true;

    return (
      isShown('customersPage') ||
      isShown('ordersPage') ||
      isShown('orderDetailPage')
    );
  }

  var syncQueued = false;

  function syncActive() {
    syncQueued = false;

    var section = currentSection();

    if (RADIOS[section]) RADIOS[section].checked = true;

    root.classList.toggle('dnav-off', adminActive());

    updateLift();
  }

  function queueSync() {
    if (syncQueued) return;
    syncQueued = true;
    window.requestAnimationFrame(syncActive);
  }

  // کارت شناور «ثبت‌نام کن» بالای نوار می‌ماند؛ پیام خوشامد چت‌بات باید بالاتر از آن بنشیند
  function updateLift() {
    var card = byId('signupFloat');
    var lift = 0;

    if (card && !card.classList.contains('hidden') && card.getClientRects().length) {
      lift = card.offsetHeight + 12;
    }

    root.style.setProperty('--dnav-lift', lift + 'px');
  }

  /* ---------------- رویدادها ---------------- */

  var ACTIONS = {
    'dnav-store': goStore,
    'dnav-cart': goCart,
    'dnav-reviews': goReviews,
    'dnav-account': goAccount
  };

  Object.keys(ACTIONS).forEach(function (id) {
    var input = byId(id);
    if (!input) return;

    // با «click» کار می‌کنیم تا زدن روی گزینهٔ انتخاب‌شده هم عمل کند
    input.addEventListener('click', function () {
      ACTIONS[id]();
      queueSync();
    });
  });

  var chatBtn = byId('dnavChat');

  if (chatBtn) {
    chatBtn.addEventListener('click', toggleChat);
  }

  document.addEventListener('drup-chat:state', function (event) {
    var open = Boolean(event && event.detail && event.detail.open);

    if (chatBtn) {
      chatBtn.classList.toggle('is-open', open);
      chatBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  });

  var accountForm = byId('accForm');
  if (accountForm) accountForm.addEventListener('submit', saveProfile);

  var accBack = byId('accountBack');

  if (accBack) {
    accBack.addEventListener('click', function (event) {
      event.preventDefault();
      goStore();
      queueSync();
    });
  }

  var tileCart = byId('accGoCart');
  var tileOrders = byId('accGoOrders');
  var tileChat = byId('accGoChat');
  var logout = byId('accLogoutBtn');

  if (tileCart) {
    tileCart.addEventListener('click', function () {
      var A = app();
      if (A) A.showCartPage();
      queueSync();
    });
  }

  if (tileOrders) {
    tileOrders.addEventListener('click', function () {
      var A = app();
      if (A) A.showUserOrders();
      queueSync();
    });
  }

  if (tileChat) tileChat.addEventListener('click', toggleChat);

  if (logout) {
    logout.addEventListener('click', function () {
      var A = app();
      if (A) A.askLogout();
    });
  }

  // هر تغییر در نمایش صفحه‌ها، انتخاب نوار را هماهنگ می‌کند
  if (typeof MutationObserver === 'function') {
    var observer = new MutationObserver(queueSync);

    [
      'accountPage',
      'signupPage',
      'userOrdersPage',
      'cartPage',
      'orderPage',
      'reviewsPage',
      'productPage',
      'customersPage',
      'ordersPage',
      'orderDetailPage',
      'adminShell',
      'signupFloat'
    ].forEach(function (id) {
      var node = byId(id);

      if (node) {
        observer.observe(node, {
          attributes: true,
          attributeFilter: ['class']
        });
      }
    });

    var main = document.querySelector('main.storefront');

    if (main) {
      observer.observe(main, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
  }

  window.addEventListener('popstate', queueSync);
  window.addEventListener('resize', queueSync);

  window.DrupNav = {
    showAccount: showAccount,
    sync: syncActive
  };

  syncActive();
})();
