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

    if (A.state) A.state.returnView = '';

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

  function goProducts() {
    var A = app();
    if (!A) return;
    if (isShown('productsPage')) return;
    showProducts();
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

  /* ---------------- صفحهٔ محصولات (همه محصولات، بدون صفحه‌بندی) ---------------- */

  var searchTimer = 0;

  function showProducts(opts) {
    var A = app();
    if (!A) return;

    A.setStorefrontVisible(false);

    var page = byId('productsPage');
    if (!page) return;

    page.classList.remove('hidden');

    var input = byId('ppSearch');
    A.renderProductsPage(input ? input.value : '');

    var url = '/?view=products';

    if (opts && opts.push === false) {
      history.replaceState({ page: 'products' }, '', url);
    } else {
      history.pushState({ page: 'products' }, '', url);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }

    syncActive();
  }

  /* ---------------- صفحهٔ تخفیف ویژه ---------------- */

  function showSpecial(opts) {
    var A = app();
    if (!A) return;

    A.setStorefrontVisible(false);

    var page = byId('specialPage');
    if (!page) return;

    page.classList.remove('hidden');
    A.renderSpecialPage();

    var url = '/?view=special';

    if (opts && opts.push === false) {
      history.replaceState({ page: 'special' }, '', url);
    } else {
      history.pushState({ page: 'special' }, '', url);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }

    syncActive();
  }

  /* ---------------- صفحهٔ قوانین و مقررات / حریم خصوصی ---------------- */

  var INFO_TITLES = { terms: 'قوانین و مقررات', privacy: 'حریم خصوصی' };
  var baseTitle = document.title;

  function showInfoPage(key, opts) {
    var A = app();
    if (!A || !INFO_TITLES[key]) return;

    A.setStorefrontVisible(false);

    var page = byId('infoPage');
    if (!page) return;

    var link = document.querySelector('.fm-item[data-page="' + key + '"] .fm-ico');

    byId('infoPageTitle').textContent = INFO_TITLES[key];
    byId('infoPageIcon').innerHTML = link ? link.innerHTML : '';
    byId('infoPageBody').innerHTML = A.renderInfoText(A.info[key]);

    page.classList.remove('hidden');
    document.title = INFO_TITLES[key] + ' | دراپ شاپ';

    var url = '/?view=' + key;

    if (opts && opts.push === false) {
      history.replaceState({ page: key }, '', url);
    } else {
      history.pushState({ page: key }, '', url);
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    syncActive();
  }

  function openView(view, opts) {
    if (view === 'account') showAccount(opts);
    else if (view === 'products') showProducts(opts);
    else if (view === 'special') showSpecial(opts);
    else if (view === 'terms' || view === 'privacy') showInfoPage(view, opts);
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

    refreshProfile().then(function (ok) {
      if (ok && !formDirty && isShown('accountPage')) fillAccount();
    });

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

  var accMap = null;
  var accMarker = null;
  var accPoint = null; // موقعیت انتخاب‌شدهٔ فعلی روی نقشه
  var textSynced = ''; // آدرسی که با موقعیت فعلی نقشه هماهنگ است
  var formDirty = false;

  function geo() {
    return window.DrupGeo || null;
  }

  function toEnDigits(value) {
    return String(value == null ? '' : value)
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }

  function setMapHint(text) {
    var hint = byId('accMapHint');
    if (hint) hint.textContent = text;
  }

  function fillAccount() {
    var A = app();
    var user = A && A.currentUser();
    if (!user) return;

    var G = geo();
    var name = String(user.name || '').trim();
    var address = G ? G.normalizeAddress(user.address || '') : String(user.address || '');

    byId('accAvatar').textContent = (name || 'م').charAt(0);
    byId('accName').textContent = name || '—';
    byId('accPhone').textContent = user.phone || '';

    byId('accNameInput').value = name;
    byId('accPhoneInput').value = user.phone || '';
    byId('accEmailInput').value = user.email || '';
    byId('accCityInput').value = user.city || '';
    byId('accAddressInput').value = address;
    byId('accPlaqueInput').value = user.plaque || '';
    byId('accUnitInput').value = user.unit || '';
    byId('accPostalInput').value = user.postal_code || '';

    textSynced = address;
    formDirty = false;
    accPoint =
      user.location_lat != null && user.location_lng != null && isFinite(Number(user.location_lat)) && isFinite(Number(user.location_lng))
        ? { lat: Number(user.location_lat), lng: Number(user.location_lng) }
        : null;

    setMsg('');

    // موقع ثبت‌نام فقط موقعیت نقشه انتخاب شده بود: آدرس از روی همان نقشه نوشته می‌شود
    if (!address && accPoint && G) {
      G.reverse(accPoint.lat, accPoint.lng).then(function (text) {
        var field = byId('accAddressInput');

        if (text && field && !field.value) {
          field.value = text;
          textSynced = text;
          A.saveUser({ address: text });
        }
      });
    }

    initAccMap();
  }

  async function initAccMap() {
    var A = app();
    var el = byId('accMap');
    if (!A || !el) return;

    try {
      await A.ensureLeaflet();
    } catch (e) {
      setMapHint('نقشه بارگذاری نشد؛ اتصال اینترنت را بررسی کنید.');
      return;
    }

    if (accMap) {
      try { accMap.off(); accMap.remove(); } catch (e) {}
      accMap = null;
      accMarker = null;
    }

    el.innerHTML = '';
    if (el._leaflet_id) delete el._leaflet_id;

    var L = window.L;
    var start = accPoint ? [accPoint.lat, accPoint.lng] : [35.6892, 51.389];

    accMap = L.map(el, { preferCanvas: true, zoomControl: true }).setView(start, accPoint ? 16 : 11);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
      detectRetina: true
    }).addTo(accMap);

    if (accPoint) putMarker(accPoint.lat, accPoint.lng);

    accMap.on('click', function (event) {
      pickPoint(event.latlng.lat, event.latlng.lng);
    });

    setTimeout(function () {
      if (accMap) accMap.invalidateSize();
    }, 250);
  }

  function putMarker(lat, lng) {
    var L = window.L;
    if (!accMap || !L) return;

    if (accMarker) {
      accMarker.setLatLng([lat, lng]);
      return;
    }

    accMarker = L.marker([lat, lng], { draggable: true }).addTo(accMap);

    accMarker.on('dragend', function () {
      var point = accMarker.getLatLng();
      pickPoint(point.lat, point.lng);
    });
  }

  // کاربر روی نقشه زد یا پین را کشید: آدرس متنی از روی نقشه نوشته می‌شود
  async function pickPoint(lat, lng) {
    var G = geo();

    accPoint = { lat: lat, lng: lng };
    putMarker(lat, lng);
    formDirty = true;
    setMapHint('در حال نوشتن آدرس…');

    var text = G ? await G.reverse(lat, lng) : '';

    if (text) {
      byId('accAddressInput').value = text;
      textSynced = text;
      setMapHint('آدرس از روی نقشه نوشته شد؛ اگر لازم بود ویرایشش کنید.');
    } else {
      setMapHint('آدرس این نقطه پیدا نشد؛ آدرس را خودتان بنویسید.');
    }
  }

  // آدرس متنی → پیدا کردن روی نقشه
  async function findOnMap() {
    var G = geo();
    var button = byId('accFindOnMap');
    var city = byId('accCityInput').value.trim();
    var address = byId('accAddressInput').value.trim();

    if (!G || (!city && !address)) {
      setMapHint('اول شهر یا آدرس را بنویسید.');
      return;
    }

    button.disabled = true;
    setMapHint('در حال یافتن آدرس روی نقشه…');

    try {
      var point = await G.forward(city, address);

      if (!point) {
        setMapHint('این آدرس روی نقشه پیدا نشد. روی نقشه بزنید تا موقعیت را خودتان انتخاب کنید.');
        return;
      }

      accPoint = { lat: point.lat, lng: point.lng };
      textSynced = address;
      formDirty = true;

      if (accMap) {
        putMarker(point.lat, point.lng);
        accMap.setView([point.lat, point.lng], point.approx ? 15 : 17);
      }

      setMapHint(
        point.approx
          ? 'محل تقریبی آدرس پیدا شد. اگر دقیق نبود، پین را روی نقشه جابه‌جا کنید.'
          : 'آدرس روی نقشه پیدا شد. اگر لازم بود پین را جابه‌جا کنید.'
      );
    } finally {
      button.disabled = false;
    }
  }

  function locateMe() {
    if (!navigator.geolocation) {
      setMapHint('مرورگر شما موقعیت‌یابی را پشتیبانی نمی‌کند.');
      return;
    }

    setMapHint('در حال گرفتن موقعیت شما…');

    navigator.geolocation.getCurrentPosition(
      function (position) {
        var lat = position.coords.latitude;
        var lng = position.coords.longitude;

        if (accMap) accMap.setView([lat, lng], 17);
        pickPoint(lat, lng);
      },
      function () {
        setMapHint('اجازهٔ موقعیت‌یابی داده نشد؛ روی نقشه بزنید.');
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }

  // مشخصات کامل از سرور (آدرس، موقعیت، پلاک، واحد، کدپستی) برای هماهنگی با دیتابیس
  async function refreshProfile() {
    var A = app();
    var G = geo();
    if (!A || !A.isRegistered()) return false;

    var user = A.currentUser();

    if (G && user && user.address) {
      var tidy = G.normalizeAddress(user.address);
      if (tidy !== user.address) A.saveUser({ address: tidy });
    }

    try {
      var db = A.db;
      var current = await db.auth.getSession();

      if (!(current && current.data && current.data.session)) {
        if (!(await A.restoreSession())) return false;
      }

      var result = await db.rpc('get_my_customer_profile');
      if (result.error || !result.data) return false;

      var d = result.data;

      A.saveUser({
        name: d.name || user.name,
        email: d.email || '',
        city: d.city || '',
        address: G ? G.normalizeAddress(d.address || '') : d.address || '',
        location_lat: d.location_lat,
        location_lng: d.location_lng,
        plaque: d.plaque || '',
        unit: d.unit || '',
        postal_code: d.postal_code || ''
      });

      return true;
    } catch (e) {
      return false;
    }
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
    var plaque = byId('accPlaqueInput').value.trim();
    var unit = byId('accUnitInput').value.trim();
    var postal = toEnDigits(byId('accPostalInput').value).replace(/\D/g, '');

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

    if (plaque.length > 20 || unit.length > 20) {
      setMsg('پلاک و واحد باید حداکثر ۲۰ حرف باشند.', 'err');
      return;
    }

    if (postal && postal.length !== 10) {
      setMsg('کدپستی باید ۱۰ رقم باشد (یا خالی بماند).', 'err');
      return;
    }

    var button = byId('accSave');
    button.disabled = true;
    setMsg('در حال ذخیره…');

    var geoMissed = false;

    try {
      // آدرس متنی عوض شده و پین دستی جابه‌جا نشده: موقعیت جدید از روی متن پیدا می‌شود
      if (address && address !== textSynced && geo()) {
        setMsg('در حال یافتن آدرس روی نقشه…');

        var found = await geo().forward(city, address);

        if (found && isFinite(found.lat) && isFinite(found.lng)) {
          accPoint = { lat: found.lat, lng: found.lng };
          textSynced = address;

          if (accMap) {
            putMarker(found.lat, found.lng);
            accMap.setView([found.lat, found.lng], found.approx ? 15 : 17);
          }
        } else {
          geoMissed = true;
        }
      }

      var lat = accPoint ? accPoint.lat : user.location_lat == null ? null : user.location_lat;
      var lng = accPoint ? accPoint.lng : user.location_lng == null ? null : user.location_lng;

      var args = {
        p_phone: user.phone,
        p_name: name,
        p_email: email,
        p_city: city,
        p_address: address,
        p_lat: lat,
        p_lng: lng,
        p_plaque: plaque,
        p_unit: unit,
        p_postal: postal
      };

      var db = A.db;
      var current = await db.auth.getSession();

      if (!(current && current.data && current.data.session)) {
        await A.restoreSession();
      }

      var result = await db.rpc('update_customer_profile', args);
      var extrasSaved = true;

      if (
        result.error &&
        /FORBIDDEN/.test(result.error.message || '') &&
        (await A.restoreSession())
      ) {
        result = await db.rpc('update_customer_profile', args);
      }

      // نسخهٔ قدیمی تابع سرور (بدون پلاک/واحد/کدپستی): بقیهٔ مشخصات ذخیره می‌شود
      if (result.error && (result.error.code === 'PGRST202' || /could not find the function/i.test(result.error.message || ''))) {
        extrasSaved = false;

        var legacy = {};
        Object.keys(args).forEach(function (key) {
          if (key !== 'p_plaque' && key !== 'p_unit' && key !== 'p_postal') legacy[key] = args[key];
        });

        result = await db.rpc('update_customer_profile', legacy);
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
        address: row.address != null ? row.address : address,
        location_lat: lat,
        location_lng: lng,
        plaque: extrasSaved ? plaque : user.plaque || '',
        unit: extrasSaved ? unit : user.unit || '',
        postal_code: extrasSaved ? postal : user.postal_code || ''
      });

      textSynced = address;
      formDirty = false;
      byId('accName').textContent = name;
      byId('accAvatar').textContent = (name || 'م').charAt(0);

      var note = '';

      if (!extrasSaved) {
        note = ' (پلاک، واحد و کدپستی هنوز روی سرور فعال نشده؛ فایل SQL پروژه باید یک‌بار اجرا شود.)';
      } else if (geoMissed) {
        note = ' (موقعیت دقیق این آدرس پیدا نشد؛ روی نقشه بزنید تا موقعیت را خودتان تعیین کنید.)';
      }

      setMsg('تغییرات با موفقیت ذخیره شد ✓' + note, 'ok');
      A.showToast('مشخصات حساب شما ذخیره شد ✓', 'success');
    } catch (err) {
      console.error('profile update failed', err);
      setMsg(errorText(err), 'err');
    } finally {
      button.disabled = false;
    }
  }

  function setPassMsg(text, kind) {
    var box = byId('accPassMsg');
    if (!box) return;
    box.textContent = text || '';
    box.className = 'acc-msg' + (kind ? ' ' + kind : '');
  }

  function passErrorText(error) {
    var text = String((error && (error.code || error.message)) || '');

    if (/same_password|different from the old/i.test(text)) {
      return 'این رمز با رمز فعلی شما یکی است. رمز دیگری بنویسید.';
    }

    if (/weak_password|weak/i.test(text)) {
      return 'این رمز ضعیف است؛ رمز قوی‌تری بنویسید.';
    }

    if (/session|jwt|token|not.?authenticated/i.test(text)) {
      return 'نشست ورود شما منقضی شده است. از حساب خارج و دوباره وارد شوید.';
    }

    return 'تغییر رمز انجام نشد. اتصال اینترنت را بررسی و دوباره تلاش کنید.';
  }

  async function savePassword(event) {
    event.preventDefault();

    var A = app();
    if (!A || !A.currentUser()) return;

    var input = byId('accPassInput');
    var input2 = byId('accPassInput2');
    var password = input.value;

    if (password.length < 6 || password.length > 128) {
      setPassMsg('رمز عبور باید حداقل ۶ کاراکتر باشد.', 'err');
      return;
    }

    if (password !== input2.value) {
      setPassMsg('رمز عبور و تکرار آن یکسان نیست.', 'err');
      return;
    }

    var button = byId('accPassSave');
    button.disabled = true;
    setPassMsg('در حال ذخیره…');

    try {
      var db = A.db;
      var current = await db.auth.getSession();

      if (!(current && current.data && current.data.session)) {
        await A.restoreSession();
      }

      var result = await db.auth.updateUser({ password: password });

      if (result.error && /session|jwt|token/i.test(String(result.error.message || '')) && (await A.restoreSession())) {
        result = await db.auth.updateUser({ password: password });
      }

      if (result.error) {
        console.error('password update failed', result.error);
        setPassMsg(passErrorText(result.error), 'err');
        return;
      }

      input.value = '';
      input2.value = '';
      input.type = 'password';
      input2.type = 'password';
      setPassMsg('رمز عبور جدید ذخیره شد ✓ (از این به بعد با همین رمز وارد شوید)', 'ok');
      A.showToast('رمز عبور شما تغییر کرد ✓', 'success');
    } catch (err) {
      console.error('password update failed', err);
      setPassMsg(passErrorText(err), 'err');
    } finally {
      button.disabled = false;
    }
  }

  /* ---------------- وضعیت انتخاب‌شده در نوار ---------------- */

  var RADIOS = {
    cart: byId('dnav-cart'),
    products: byId('dnav-products'),
    store: byId('dnav-store'),
    chat: byId('dnav-chat'),
    account: byId('dnav-account')
  };

  var chatOpen = false;

  function currentSection() {
    if (chatOpen) return 'chat';

    if (isShown('accountPage') || isShown('signupPage') || isShown('userOrdersPage')) {
      return 'account';
    }

    if (isShown('cartPage') || isShown('orderPage')) return 'cart';
    if (isShown('productsPage')) return 'products';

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
  var endQueued = false;

  // انتهای صفحهٔ اصلی: بعد از متن کپی‌رایت فضای خالی نمی‌ماند و نوار تا برگشتن به بالا کنار می‌رود
  function checkEnd() {
    endQueued = false;

    var doc = document.documentElement;
    var atEnd =
      root.classList.contains('dnav-home') &&
      doc.scrollHeight > window.innerHeight + 120 &&
      window.innerHeight + window.scrollY >= doc.scrollHeight - 3;

    root.classList.toggle('dnav-end', atEnd);
  }

  window.addEventListener(
    'scroll',
    function () {
      if (endQueued) return;
      endQueued = true;
      window.requestAnimationFrame(checkEnd);
    },
    { passive: true }
  );

  function syncActive() {
    syncQueued = false;

    var section = currentSection();

    if (RADIOS[section]) RADIOS[section].checked = true;

    root.classList.toggle('dnav-off', adminActive());

    var mainEl = document.querySelector('main.storefront');
    var onHome = Boolean(mainEl && !mainEl.classList.contains('hidden')) && !isShown('infoPage');

    root.classList.toggle('dnav-home', onHome);
    checkEnd();

    if (!isShown('infoPage') && document.title !== baseTitle && /\| دراپ شاپ$/.test(document.title) && (document.title.indexOf('قوانین') === 0 || document.title.indexOf('حریم') === 0)) {
      document.title = baseTitle;
    }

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
    'dnav-cart': goCart,
    'dnav-products': goProducts,
    'dnav-store': goStore,
    'dnav-chat': toggleChat,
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

  document.addEventListener('drup-chat:state', function (event) {
    chatOpen = Boolean(event && event.detail && event.detail.open);
    queueSync();
  });

  var ppSearch = byId('ppSearch');

  if (ppSearch) {
    ppSearch.addEventListener('input', function () {
      window.clearTimeout(searchTimer);

      searchTimer = window.setTimeout(function () {
        var A = app();
        if (A) A.renderProductsPage(ppSearch.value);
      }, 120);
    });
  }

  // لینک‌های قوانین و حریم خصوصی در فوتر: صفحهٔ جدید (نه پنجره)
  document.querySelectorAll('.fm-item[data-page]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;

      event.preventDefault();
      showInfoPage(link.getAttribute('data-page'));
    });
  });

  var accountForm = byId('accForm');
  if (accountForm) accountForm.addEventListener('submit', saveProfile);

  // «بازگشت» در سفارشات من: به صفحهٔ حساب کاربری (نه صفحهٔ اصلی)
  document.addEventListener(
    'click',
    function (event) {
      var back = event.target && event.target.closest && event.target.closest('#userOrdersBack');
      var A = app();

      if (!back || !A || !A.isRegistered()) return;

      event.preventDefault();
      event.stopPropagation();
      showAccount();
      queueSync();
    },
    true
  );

  var specialBack = byId('specialBack');

  if (specialBack) {
    specialBack.addEventListener('click', function (event) {
      event.preventDefault();
      goStore();
      queueSync();
    });
  }

  var infoClose = byId('infoPageClose');

  if (infoClose) {
    infoClose.addEventListener('click', function () {
      goStore();
      queueSync();
    });
  }

  var passForm = byId('accPassForm');
  if (passForm) passForm.addEventListener('submit', savePassword);

  document.querySelectorAll('.acc-eye[data-eye-for]').forEach(function (eye) {
    eye.addEventListener('click', function () {
      var field = byId(eye.getAttribute('data-eye-for'));
      if (!field) return;

      var show = field.type === 'password';

      field.type = show ? 'text' : 'password';
      eye.setAttribute('aria-pressed', show ? 'true' : 'false');
      eye.setAttribute('aria-label', show ? 'پنهان کردن رمز' : 'نمایش رمز');
    });
  });

  var findBtn = byId('accFindOnMap');
  if (findBtn) findBtn.addEventListener('click', findOnMap);

  var locBtn = byId('accLocate');
  if (locBtn) locBtn.addEventListener('click', locateMe);

  var profileForm = byId('accForm');

  if (profileForm) {
    profileForm.addEventListener('input', function () {
      formDirty = true;
    });
  }

  // «بازگشت» در سفارشات من: به صفحهٔ حساب کاربری (نه صفحهٔ اصلی)
  document.addEventListener(
    'click',
    function (event) {
      var back = event.target && event.target.closest && event.target.closest('#userOrdersBack');
      var A = app();

      if (!back || !A || !A.isRegistered()) return;

      event.preventDefault();
      event.stopPropagation();
      showAccount();
      queueSync();
    },
    true
  );

  var specialBack = byId('specialBack');

  if (specialBack) {
    specialBack.addEventListener('click', function (event) {
      event.preventDefault();
      goStore();
      queueSync();
    });
  }

  var infoClose = byId('infoPageClose');

  if (infoClose) {
    infoClose.addEventListener('click', function () {
      goStore();
      queueSync();
    });
  }

  var passForm = byId('accPassForm');
  if (passForm) passForm.addEventListener('submit', savePassword);

  var passEye = byId('accPassEye');

  if (passEye) {
    passEye.addEventListener('click', function () {
      var input = byId('accPassInput');
      var show = input.type === 'password';

      input.type = show ? 'text' : 'password';
      passEye.setAttribute('aria-pressed', show ? 'true' : 'false');
      passEye.setAttribute('aria-label', show ? 'پنهان کردن رمز' : 'نمایش رمز');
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
      'productsPage',
      'specialPage',
      'infoPage',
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
    showProducts: showProducts,
    showSpecial: showSpecial,
    openView: openView,
    sync: syncActive
  };

  syncActive();

  window.setTimeout(function () {
    var A = app();
    if (A && A.isRegistered()) refreshProfile();
  }, 2500);
})();
