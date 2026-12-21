/*
 * Drup Shop — تبدیل آدرس متنی ↔ موقعیت روی نقشه
 *  - forward(city, address): آدرس متنی را با چند جست‌وجوی هوشمند (کامل ← ساده‌شده ← کم‌کردن جزئیات) روی نقشه پیدا می‌کند
 *  - reverse(lat, lng): موقعیت نقشه را به متن تبدیل می‌کند (ترتیب: ایران ← استان ← شهر ← محله ← خیابان)
 *  - normalizeAddress(text): آدرس‌های قدیمی (از جزئی به کلی) را به ترتیب جدید برمی‌گرداند
 * تنها متغیر سراسری: window.DrupGeo
 */
(function () {
  'use strict';

  var NOM = 'https://nominatim.openstreetmap.org';
  var PHOTON = 'https://photon.komoot.io';
  var COUNTRY_RE = /^(ایران|iran)$/i;
  var POSTAL_RE = /^\d{4,5}\s*-?\s*\d{4,6}$/;

  function toEnDigits(value) {
    return String(value == null ? '' : value)
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }

  function splitParts(text) {
    return String(text == null ? '' : text)
      .split(/[,،\n]+/)
      .map(function (part) { return part.replace(/\s+/g, ' ').trim(); })
      .filter(Boolean);
  }

  // خروجی همیشه «از کلی به جزئی» است: ایران، کد پستی، استان، شهرستان، ...
  function normalizeAddress(text) {
    var parts = splitParts(text);

    if (parts.length < 2) return String(text == null ? '' : text).trim();

    // آدرس قدیمی: آخرین بخش «ایران» است → برعکس می‌شود
    if (COUNTRY_RE.test(parts[parts.length - 1]) && !COUNTRY_RE.test(parts[0])) {
      parts.reverse();
    }

    return parts.join('، ');
  }

  // برای جست‌وجو: از جزئی به کلی، بدون کشور و کد پستی
  function queryParts(text) {
    var parts = splitParts(text);

    if (parts.length && COUNTRY_RE.test(parts[0]) && !COUNTRY_RE.test(parts[parts.length - 1])) {
      parts.reverse();
    }

    return parts.filter(function (part) {
      return !COUNTRY_RE.test(part) && !POSTAL_RE.test(toEnDigits(part));
    });
  }

  function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function inIran(lat, lng) {
    return lat > 24.5 && lat < 40.5 && lng > 43.5 && lng < 63.8;
  }

  async function getJson(url) {
    try {
      var response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) return null;
      return await response.json();
    } catch (e) {
      return null;
    }
  }

  async function nominatimSearch(query) {
    var rows = await getJson(
      NOM + '/search?format=jsonv2&limit=1&accept-language=fa&countrycodes=ir&q=' + encodeURIComponent(query)
    );

    if (!rows || !rows[0]) return null;

    var lat = Number(rows[0].lat);
    var lng = Number(rows[0].lon);

    return isFinite(lat) && isFinite(lng) && inIran(lat, lng) ? { lat: lat, lng: lng } : null;
  }

  async function photonSearch(query) {
    var data = await getJson(PHOTON + '/api/?limit=1&lat=35.69&lon=51.39&q=' + encodeURIComponent(query));
    var feature = data && data.features && data.features[0];

    if (!feature || !feature.geometry) return null;

    var lng = Number(feature.geometry.coordinates[0]);
    var lat = Number(feature.geometry.coordinates[1]);

    return isFinite(lat) && isFinite(lng) && inIran(lat, lng) ? { lat: lat, lng: lng } : null;
  }

  function cleanPart(part) {
    return part
      .replace(/(پلاک|واحد|طبقه|بلوک|کد ?پستی)\s*[\d۰-۹\-]*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // آدرس متنی → { lat, lng, approx } یا null
  async function forward(city, address) {
    var base = queryParts(address);
    var cityName = String(city == null ? '' : city).trim();

    if (!base.length && !cityName) return null;

    if (cityName && !base.some(function (part) { return part.indexOf(cityName) !== -1; })) {
      base.push(cityName);
    }

    var clean = base.map(cleanPart).filter(Boolean);
    var queries = [];

    function add(list) {
      var text = list.join('، ');
      if (text && queries.indexOf(text) === -1) queries.push(text);
    }

    add(base);
    add(clean);

    // جزئیات را یکی‌یکی کم می‌کنیم (حداقل دو بخش می‌ماند)
    for (var i = 1; i < clean.length - 1 && queries.length < 7; i += 1) {
      add(clean.slice(i));
    }

    if (cityName) add([cityName]);

    for (var q = 0; q < queries.length; q += 1) {
      if (q) await sleep(350);

      var hit = await nominatimSearch(queries[q]);

      if (hit) {
        hit.approx = q > 1;
        hit.query = queries[q];
        return hit;
      }
    }

    // سرویس دوم (اگر سرویس اول چیزی پیدا نکرد)
    for (var p = 0; p < Math.min(2, queries.length); p += 1) {
      var alt = await photonSearch(queries[p]);

      if (alt) {
        alt.approx = p > 0;
        alt.query = queries[p];
        return alt;
      }
    }

    return null;
  }

  // موقعیت نقشه → آدرس متنی (از کلی به جزئی)
  async function reverse(lat, lng) {
    var data = null;

    for (var attempt = 0; attempt < 2 && !data; attempt += 1) {
      if (attempt) await sleep(500);

      data = await getJson(
        NOM + '/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=fa&lat=' +
          encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lng)
      );

      if (data && data.error) data = null;
    }

    if (data && data.display_name) return normalizeAddress(data.display_name);

    var photon = await getJson(PHOTON + '/reverse?lang=default&lat=' + encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lng));
    var props = photon && photon.features && photon.features[0] && photon.features[0].properties;

    if (props) {
      var small = [props.housenumber, props.street || props.name, props.district || props.locality, props.city, props.county, props.state, props.postcode, props.country]
        .filter(Boolean)
        .join('، ');

      return normalizeAddress(small);
    }

    return '';
  }

  // موقعیت فعلی کاربر: اول روش سریع (شبکه/وای‌فای)، اگر نشد GPS با دقت بالا؛ فقط «عدم اجازه» بلافاصله خطا می‌دهد
  function once(options) {
    return new Promise(function (resolve, reject) {
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
  }

  async function getPosition() {
    if (!navigator.geolocation) throw { code: 0 };
    try {
      return await once({ enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 });
    } catch (error) {
      if (error && error.code === 1) throw error;
      return once({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    }
  }

  function positionErrorText(error) {
    return error && error.code === 1
      ? 'اجازهٔ موقعیت‌یابی داده نشد؛ روی نقشه بزنید.'
      : 'موقعیت شما پیدا نشد؛ GPS و اینترنت را بررسی کنید یا روی نقشه بزنید.';
  }

  window.DrupGeo = {
    getPosition: getPosition,
    positionErrorText: positionErrorText,
    forward: forward,
    reverse: reverse,
    normalizeAddress: normalizeAddress,
    splitParts: splitParts
  };
})();
