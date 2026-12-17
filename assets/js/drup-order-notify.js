/*
 * Drup Shop — ایمیل اطلاع‌رسانی سفارش جدید برای مدیر فروشگاه
 *
 * بعد از ثبت موفق هر سفارش، app.js تابع window.DrupOrderNotify.send(...) را صدا می‌زند.
 * گیرندهٔ ایمیل همان ایمیل بخش «اطلاعات بیشتر» در مدیریت است؛ با تغییر آن ایمیل،
 * سفارش‌های بعدی به ایمیل جدید ارسال می‌شوند.
 *
 * ارسال با سرویس رایگان FormSubmit انجام می‌شود (بدون نیاز به کلید).
 * نکته: برای هر ایمیلِ تازه، FormSubmit یک‌بار ایمیل «تأیید» می‌فرستد؛ باید روی لینکش بزنید.
 * اگر ارسال به هر دلیلی (قطعی اینترنت، فیلتر و...) انجام نشود، اطلاعات در مرورگر مشتری
 * نگه داشته می‌شود و در دفعهٔ بعدی که سایت باز شود دوباره تلاش می‌شود.
 */
(function () {
  'use strict';

  var ENDPOINT = 'https://formsubmit.co/ajax/';
  var QUEUE_KEY = 'drup-order-notify-queue';
  var MAX_QUEUE = 20;
  var MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var flushing = false;

  function readQueue() {
    try {
      var list = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function writeQueue(list) {
    try {
      if (list.length) {
        localStorage.setItem(QUEUE_KEY, JSON.stringify(list.slice(-MAX_QUEUE)));
      } else {
        localStorage.removeItem(QUEUE_KEY);
      }
    } catch (e) {
      // حافظهٔ مرورگر در دسترس نیست
    }
  }

  function toFaNumber(value) {
    var number = Number(value) || 0;

    try {
      return number.toLocaleString('fa-IR');
    } catch (e) {
      return String(number);
    }
  }

  function line(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  function buildMessage(order) {
    var items = Array.isArray(order.items) ? order.items : [];
    var total = 0;

    var rows = items.map(function (item, index) {
      var qty = Math.max(1, Number(item.qty) || 1);
      var price = Number(item.price) || 0;
      var sum = price * qty;

      total += sum;

      return (
        (index + 1) + '. ' + line(item.name) +
        (item.code ? ' (کد ' + line(item.code) + ')' : '') +
        ' — تعداد: ' + toFaNumber(qty) +
        ' — قیمت واحد: ' + toFaNumber(price) + ' تومان' +
        ' — جمع: ' + toFaNumber(sum) + ' تومان'
      );
    });

    var when = '';

    try {
      when = new Date(order.createdAt || Date.now()).toLocaleString('fa-IR');
    } catch (e) {
      when = new Date().toISOString();
    }

    return {
      _subject: 'سفارش جدید در دراپ شاپ' + (order.orderNos ? ' — شماره ' + order.orderNos : ''),
      _template: 'table',
      _captcha: 'false',
      'شماره سفارش': order.orderNos || '—',
      'زمان ثبت': when,
      'نام مشتری': line(order.customerName) || '—',
      'شماره موبایل مشتری': line(order.customerPhone) || '—',
      'ایمیل مشتری': line(order.customerEmail) || '—',
      'نام تحویل‌گیرنده': line(order.recipientName) || '—',
      'شماره تحویل‌گیرنده': line(order.recipientPhone) || '—',
      'شهر': line(order.city) || '—',
      'آدرس': line(order.address) || '—',
      'محصولات': rows.length ? rows.join('\n') : '—',
      'مبلغ کل': toFaNumber(total) + ' تومان',
      'پیگیری': 'برای دیدن رسید پرداخت و تأیید سفارش، وارد پنل مدیریت سایت شوید.'
    };
  }

  async function post(entry) {
    var response = await fetch(ENDPOINT + encodeURIComponent(entry.to), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(entry.message)
    });

    if (!response.ok) throw new Error('HTTP ' + response.status);

    var data = null;

    try {
      data = await response.json();
    } catch (e) {
      data = null;
    }

    if (data && (data.success === 'false' || data.success === false)) {
      throw new Error(String(data.message || 'send failed'));
    }
  }

  var again = false;

  async function flush() {
    if (flushing) {
      // ارسالی در جریان است؛ بعد از پایانش، موردهای تازه هم فرستاده می‌شوند
      again = true;
      return;
    }

    flushing = true;

    try {
      do {
        again = false;

        var now = Date.now();

        var list = readQueue().filter(function (entry) {
          return entry && entry.to && entry.message && now - Number(entry.ts || 0) < MAX_AGE_MS;
        });

        var sent = [];

        for (var i = 0; i < list.length; i += 1) {
          try {
            await post(list[i]);
            sent.push(list[i].ts + '|' + list[i].to);
          } catch (e) {
            // در صف می‌ماند
          }
        }

        // فقط موردهای فرستاده‌شده حذف می‌شوند (موردهای تازه‌اضافه‌شده می‌مانند)
        writeQueue(
          readQueue().filter(function (entry) {
            return (
              entry &&
              entry.to &&
              entry.message &&
              now - Number(entry.ts || 0) < MAX_AGE_MS &&
              sent.indexOf(entry.ts + '|' + entry.to) === -1
            );
          })
        );
      } while (again);
    } finally {
      flushing = false;
    }
  }

  function send(order) {
    var to = line(order && order.to);

    if (!EMAIL_RE.test(to)) {
      console.warn('order notification skipped: no valid recipient email');
      return Promise.resolve(false);
    }

    var entry = {
      to: to,
      ts: Date.now(),
      message: buildMessage(order)
    };

    // اول در صف ذخیره می‌شود تا اگر ارسال نشد، بعداً دوباره تلاش شود
    var queue = readQueue();

    queue.push(entry);
    writeQueue(queue);

    return flush().then(function () {
      return true;
    });
  }

  window.DrupOrderNotify = { send: send, flush: flush };

  // ارسال‌های عقب‌افتاده را کمی بعد از بالا آمدن سایت دوباره امتحان می‌کند
  window.setTimeout(function () {
    if (readQueue().length) flush();
  }, 6000);
})();
