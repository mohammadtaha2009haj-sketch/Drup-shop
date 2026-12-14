
(function () {
  'use strict';

  var ns = (window.DrupChat = window.DrupChat || {});

  ns.config = {
    mode: 'api',

    ui: {
      welcomeDelayMs: 700,
      welcomeDurationMs: 10000,
      hideInAdmin: true,
      showMockNotice: false,
      maxMessageLength: 1000,
      historyLimit: 10
    },

    texts: {
      welcome: 'پشتیبانی هوش مصنوعی دراپ شاپ.\nسوالی داری در خدمتم!',
      welcomeClose: 'بستن پیام',
      fabOpen: 'باز کردن پشتیبانی هوش مصنوعی',
      fabClose: 'بستن پنجره گفتگو',
      title: 'دستیار هوشمند دراپ شاپ',
      subtitle: 'پشتیبانی آنلاین فروشگاه',
      online: 'آنلاین',
      close: 'بستن گفتگو',
      messagesLabel: 'پیام‌های گفتگو',
      placeholder: 'سوالت رو بنویس…',
      inputLabel: 'متن پیام',
      send: 'ارسال پیام',
      you: 'شما',
      assistant: 'دستیار',
      typing: 'دستیار در حال نوشتن است…',
      emptyTitle: 'سوالت رو بنویس',
      emptyText: 'پاسخ همین‌جا نمایش داده می‌شه.',
      mockBadge: 'آزمایشی',
      mockNotice: 'نسخهٔ آزمایشی',
      emptyHint: 'پیام خالیه؛ اول چیزی بنویس.',
      retry: 'تلاش دوباره',
      errors: {
        network: 'اتصال به سرویس پشتیبانی برقرار نشد.',
        timeout: 'پاسخ دیر رسید. دوباره تلاش کن.',
        invalid_response: 'پاسخ دریافتی قابل‌استفاده نبود.',
        http: 'سرویس پشتیبانی الان پاسخ نمی‌ده.',
        unknown: 'مشکلی پیش اومد. دوباره تلاش کن.'
      }
    },

    mock: {
      minDelayMs: 900,
      maxDelayMs: 1500,
      replyText: 'نسخه آزمایشی'
    },

    api: {
      url: 'https://drup-shop-chat.3699.workers.dev/chat',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      timeoutMs: 25000,
      credentials: 'omit',
      responseType: 'json',

      buildRequest: function (ctx) {
        var messages = Array.isArray(ctx.history)
          ? ctx.history.slice(-10)
          : [];

        messages.push({
          role: 'user',
          content: ctx.message
        });

        return { messages: messages };
      },

      parseResponse: function (data) {
        if (!data || data.ok !== true ||
            typeof data.answer !== 'string') {
          throw new Error('Invalid chat response');
        }

        return data.answer;
      }
    }
  };
})();
