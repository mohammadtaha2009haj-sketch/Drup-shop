(() => {
  const SUPABASE_URL = "https://donxdhhezslxoroiqmts.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_eJ8-urSwWyV689AzweNKrA_-CkQcjCC";
  const ADMIN_EMAIL = "mohammadtaha2009haj@gmail.com";

  // Safety net: whatever happens (blocked network, Supabase down, animation failure) the shop must become visible.
  let pageRevealed = false;
  let entranceStarted = false;
  function revealPage() {
    pageRevealed = true;
    try {
      document.getElementById("bootLoad")?.classList.add("hidden");
      document.querySelectorAll(".rv:not(.rv-in)").forEach((element) => element.classList.add("rv-in"));
    } catch {}
  }
  // The loading screen never stays longer than this, even if the network never answers.
  setTimeout(() => {
    if (!entranceStarted) revealPage();
  }, 6000);
  const withTimeout = (promise, ms) =>
    Promise.race([Promise.resolve(promise), new Promise((resolve) => setTimeout(() => resolve({ timedOut: true }), ms))]);

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    revealPage();
    const grid = document.getElementById("productGrid");
    if (grid) {
      grid.innerHTML =
        '<div class="empty">بارگذاری ابزار فروشگاه انجام نشد. صفحه را تازه کنید.</div>';
    }
    return;
  }

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  // Remove legacy password verifiers from any customer cache created by older builds.
  try {
    const cachedCustomers = JSON.parse(localStorage.getItem("drup-shop-customers") || "[]");
    if (Array.isArray(cachedCustomers)) {
      localStorage.setItem("drup-shop-customers", JSON.stringify(cachedCustomers.map((row) => {
        const safe = { ...row };
        delete safe.password_hash;
        delete safe.password_salt;
        return safe;
      })));
    }
  } catch {
    localStorage.removeItem("drup-shop-customers");
  }

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const INFO_KEY = "drup-shop-info";
  const INFO_DEFAULTS = {
    stepsTitle: "مسیر سفارش در ۳۰ ثانیه",
    stepsIntro: "ثبت سفارش در چند قدم ساده و با قیمت شفاف.",
    stepsText: "۱. ثبت‌نام کنید یا وارد حساب کاربری خود شوید\n۲. محصول موردنظر را انتخاب و به سبد خرید اضافه کنید\n۳. روی «ثبت سفارش» بزنید، آدرس را تکمیل کنید، مبلغ را به کارت واریز و عکس رسید را آپلود کنید\n۴. وضعیت سفارش را از بخش «سفارشات من» پیگیری کنید",
    lead: "برای هماهنگی سفارش یا پرسش‌ها، مستقیم در ارتباط باشید.",
    phone: "09918760129",
    email: "mohammadtaha2009haj@gmail.com",
    address: "ایران - تهران - کهریزک",
    // دانش اختصاصی چت‌بات مستقل از متن‌های عمومی مدیریت می‌شود.
    chatbotKnowledge: "",
    about: [
      "# درباره دراپ شاپ",
      "دراپ شاپ یک فروشگاه اینترنتی گجت و لوازم دیجیتال است که با هدف ساده‌کردن خرید مطمئن و آگاهانه راه‌اندازی شده است.",
      "ما تلاش می‌کنیم محصولات باکیفیت را با قیمت منصفانه، توضیحات شفاف و ارسال سریع به دست شما برسانیم.",
      "# چرا دراپ شاپ؟",
      "- هر محصول با کد اختصاصی و مشخصات کامل معرفی می‌شود.",
      "- ثبت سفارش ساده است و وضعیت آن از بخش «سفارشات من» قابل پیگیری است.",
      "- پشتیبانی مستقیم از طریق تلفن و پیام‌رسان‌ها.",
      "- پرداخت شفاف و تأیید سفارش پس از بررسی رسید.",
    ].join("\n"),
    terms: [
      "# شرایط عمومی",
      "ثبت سفارش در دراپ شاپ به معنی مطالعه و پذیرش قوانین زیر است.",
      "# ثبت و پرداخت سفارش",
      "- قیمت و موجودی هر محصول در زمان ثبت سفارش ملاک محاسبه است.",
      "- سفارش پس از بررسی رسید پرداخت و تأیید فروشگاه آماده‌سازی و ارسال می‌شود.",
      "- وضعیت سفارش از بخش «سفارشات من» قابل پیگیری است.",
      "# ارسال",
      "- ارسال پس از تأیید سفارش انجام می‌شود و زمان تحویل بسته به مقصد متفاوت است.",
      "- در صورت وارد کردن آدرس یا شماره تماس نادرست، مسئولیت تأخیر یا عدم تحویل بر عهده خریدار است.",
      "# مرجوعی و ضمانت",
      "- کالا را هنگام تحویل بررسی کنید و در صورت مشاهده مشکل، فوراً از راه‌های ارتباطی به فروشگاه اطلاع دهید.",
      "- شرایط مرجوعی و ضمانت هر کالا مطابق توضیحات همان محصول است.",
      "# سایر موارد",
      "- در صورت ناموجود بودن کالا یا اشتباه در قیمت، فروشگاه می‌تواند سفارش را لغو و مبلغ پرداختی را بازگرداند.",
      "- فروشگاه می‌تواند این قوانین را در هر زمان به‌روزرسانی کند.",
    ].join("\n"),
    privacy: [
      "# حریم خصوصی",
      "دراپ شاپ به حریم خصوصی کاربران احترام می‌گذارد و از اطلاعات شما فقط برای انجام سفارش و ارتباط با شما استفاده می‌کند.",
      "# اطلاعاتی که دریافت می‌کنیم",
      "- نام، شماره تماس و ایمیل هنگام ثبت‌نام.",
      "- آدرس، شهر و موقعیت مکانی هنگام ثبت سفارش.",
      "- تصویر رسید پرداخت برای تأیید پرداخت.",
      "# نحوه استفاده و نگهداری",
      "- اطلاعات شما برای پردازش، ارسال و پیگیری سفارش استفاده می‌شود.",
      "- اطلاعات به اشخاص ثالث فروخته یا واگذار نمی‌شود.",
      "- دسترسی به اطلاعات ثبت‌شده فقط برای مدیر فروشگاه امکان‌پذیر است.",
      "# حقوق شما",
      "هر زمان می‌توانید با ما تماس بگیرید تا اطلاعات ثبت‌شده شما اصلاح یا حذف شود.",
    ].join("\n"),
  };

  const state = {
    products: [],
    session: null,
    pendingDeleteId: null,
    pendingOrderDeleteId: "",
    formCovers: [],
    formImages: [],
    formVideos: [],
    pendingMedia: {},
    gallery: [],
    galleryIndex: 0,
    reviews: [],
    customers: [],
    orders: [],
    ordersTimer: 0,
    orderGroups: [],
    openUserOrders: new Set(),
    orderQty: 1,
    orderRange: "week",
    userRange: "week",
    pendingOrderProduct: null,
    page: 1,
    perPage: 10,
    sort: "default",
    priceMin: 0,
    priceMax: 30000000,
    axisMin: 0,
    axisMax: 30000000,
    pay: {
      cardNumber: "1885581786196219",
      cardHolder: "محمد طاها حاجی قربان",
    },
    social: {
      instagram: "drup_shop98",
      telegram: "Superbot349bot",
      whatsapp: "Taha_123C",
      orderBot: "DrupShopOrderBot",
      images: { instagram: "", telegram: "", whatsapp: "" },
      extra: [],
    },
    mediaDraft: null,
    likes: {},
    likesRemote: false,
    deliveredGroups: new Set(),
    pendingCartProduct: null,
    payImage: "",
    ordersSignature: "",
    info: { ...INFO_DEFAULTS },
    infoCustom: false,
    homeCards: [],
    stories: [],
    cardFilter: null,
    catIndex: 0,
    mfaFactorId: "",
    mfaChallengeId: "",
  };

  const PAY_KEY = "drup-shop-pay";

  const SOCIAL_KEY = "drup-shop-social";
  function cleanHandle(value) {
    return String(value || "").trim().replace(/^@/, "");
  }
  const SOCIAL_BUILTIN = [
    { key: "instagram", selector: "#contactIg", bg: "radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285aeb 90%)", svg: "<path fill=\"#fff\" d=\"M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5zm8.75 2a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z\"/>" },
    { key: "telegram", selector: "#contactTg", bg: "#229ed9", svg: "<path fill=\"#fff\" d=\"M21.5 3.4 18.3 20c-.24 1.06-.87 1.32-1.76.82l-4.87-3.59-2.35 2.26c-.26.26-.48.48-.98.48l.35-4.95 9.01-8.14c.39-.35-.09-.54-.6-.2L5.7 12.7 1 11.2c-1.02-.32-1.04-1.02.22-1.52L20.2 3.1c.85-.32 1.6.2 1.3 1.3z\"/>" },
    { key: "whatsapp", selector: "#contactWa", bg: "#25d366", svg: "<path fill=\"#fff\" d=\"M12.04 2c-5.46 0-9.91 4.44-9.91 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38A9.9 9.9 0 0 0 12.04 21.9c5.46 0 9.9-4.44 9.9-9.9C21.94 6.44 17.5 2 12.04 2zm5.76 14.22c-.24.68-1.4 1.26-1.94 1.3-.5.04-1.12.06-1.81-.11-.42-.11-.95-.31-1.64-.6-2.89-1.25-4.77-4.16-4.92-4.35-.14-.2-1.18-1.57-1.18-3 0-1.42.74-2.12 1-2.41.24-.27.64-.39 1.02-.39h.73c.23 0 .55-.1.86.66.32.78 1.09 2.66 1.18 2.85.1.2.16.42.03.68-.13.27-.2.43-.39.66-.2.23-.41.51-.59.69-.2.2-.4.41-.17.8.23.39 1.03 1.7 2.21 2.76 1.52 1.35 2.8 1.77 3.2 1.97.39.2.62.16.85-.1.23-.27.98-1.14 1.24-1.53.27-.39.52-.32.88-.2.36.13 2.28 1.08 2.67 1.27.39.2.65.3.74.46.1.16.1.95-.14 1.63z\"/>" },
  ];
  const LINK_GLYPH = "<path fill=\"#fff\" d=\"M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z\"/>";
  const LINK_BG = "#475569";
  const SOCIAL_NAME_LINKS = [
    [/instagram|اینستا/i, "https://www.instagram.com/{id}"],
    [/telegram|تلگرام/i, "https://t.me/{id}"],
    [/whatsapp|واتس/i, "https://wa.me/{id}"],
    [/youtube|یوتیوب/i, "https://www.youtube.com/@{id}"],
    [/twitter|توییتر|ایکس|^x$/i, "https://x.com/{id}"],
    [/facebook|فیس.?بوک/i, "https://www.facebook.com/{id}"],
    [/linkedin|لینکدین/i, "https://www.linkedin.com/in/{id}"],
    [/tiktok|تیک.?تاک/i, "https://www.tiktok.com/@{id}"],
    [/aparat|آپارات/i, "https://www.aparat.com/{id}"],
    [/eitaa|ایتا/i, "https://eitaa.com/{id}"],
    [/rubika|روبیکا/i, "https://rubika.ir/{id}"],
    [/email|mail|ایمیل/i, "mailto:{id}"],
    [/phone|تلفن|شماره/i, "tel:{id}"],
  ];

  function glyphSvg(inner, size = 30) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`;
  }

  function socialLink(item) {
    const handle = String(item.handle || "").trim().replace(/\s+/g, "");
    if (/^(https?:|tel:|mailto:)/i.test(handle)) return handle;
    const match = SOCIAL_NAME_LINKS.find(([pattern]) => pattern.test(item.name || ""));
    if (match) return match[1].replace("{id}", handle);
    return `https://${handle}`;
  }

  function applySocial() {
    const social = state.social;
    const ig = $("#headerIg");
    if (ig) ig.href = `https://www.instagram.com/${social.instagram}`;
    const headerTg = $("#headerTg");
    if (headerTg && social.telegram) headerTg.href = `https://t.me/${social.telegram}`;
    const contactIg = $("#contactIg");
    if (contactIg) contactIg.href = `https://www.instagram.com/${social.instagram}`;
    const contactIgText = $("#contactIgText");
    if (contactIgText) contactIgText.textContent = `@${social.instagram}`;
    const tg = $("#contactTg");
    if (tg) tg.href = `https://t.me/${social.telegram}`;
    const request = $("#requestProduct");
    if (request) request.href = `https://t.me/${social.telegram}`;
    const tgText = $("#contactTgText");
    if (tgText) tgText.textContent = `@${social.telegram}`;
    const wa = $("#contactWa");
    if (wa) wa.href = `https://wa.me/${social.whatsapp}`;
    const waText = $("#contactWaText");
    if (waText) waText.textContent = `@${social.whatsapp}`;
    ["socialInstagram", "socialTelegram", "socialWhatsapp"].forEach((id) => {
      const input = $("#" + id);
      if (!input) return;
      const key = id.replace("social", "").toLowerCase();
      const val = social[key] || "";
      input.value = val;
      const row = input.closest(".media-row");
      if (row) row.classList.toggle("hidden", !String(val).trim());
      const label = row?.previousElementSibling;
      if (label && label.tagName === "LABEL") label.classList.toggle("hidden", !String(val).trim());
    });
    renderExtraAdmin();
    renderSocialIcons();
  }

  function paintMediaButton(button, image, fallbackSvg, fallbackBg) {
    if (!button) return;
    if (image) {
      button.innerHTML = `<img src="${escapeHtml(image)}" alt="">`;
      button.style.background = "transparent";
    } else {
      button.innerHTML = glyphSvg(fallbackSvg, 22);
      button.style.background = fallbackBg;
    }
  }

  function renderSocialIcons() {
    const social = state.social;
    SOCIAL_BUILTIN.forEach(({ key, selector, svg, bg }) => {
      const image = social.images[key] || "";
      const handle = String(social[key] || "").trim();
      const link = $(selector);
      if (link) {
        link.classList.toggle("hidden", !handle);
        link.classList.toggle("has-img", Boolean(image));
        const glyph = link.querySelector(".ig-glyph");
        if (glyph) glyph.innerHTML = image ? `<img src="${escapeHtml(image)}" alt="">` : glyphSvg(svg);
      }
      const headerIg = key === "instagram" ? $("#headerIg") : null;
      if (headerIg) headerIg.classList.toggle("hidden", !handle);
      const headerTg = key === "telegram" ? $("#headerTg") : null;
      if (headerTg) headerTg.classList.toggle("hidden", !handle);
      paintMediaButton($(`[data-pick-builtin="${key}"]`), image, svg, bg);
      $(`[data-reset-builtin="${key}"]`)?.classList.toggle("hidden", !image);
    });
    const row = $(".social-apps");
    if (row) {
      row.querySelectorAll(".contact-extra").forEach((node) => node.remove());
      social.extra
        .filter((item) => String(item.handle || "").trim())
        .forEach((item) => {
          row.insertAdjacentHTML(
            "beforeend",
            `<a class="contact-extra${item.img ? " has-img" : ""}" href="${escapeHtml(socialLink(item))}" target="_blank" rel="noopener" aria-label="${escapeHtml(item.name)}" title="${escapeHtml(item.name)}" style="${item.img ? "" : `background:${LINK_BG}`}"><span class="ig-glyph" aria-hidden="true">${item.img ? `<img src="${escapeHtml(item.img)}" alt="">` : glyphSvg(LINK_GLYPH)}</span></a>`
          );
        });
    }
    social.extra.forEach((item) => {
      paintMediaButton($(`[data-pick-extra="${item.id}"]`), item.img, LINK_GLYPH, LINK_BG);
      $(`[data-reset-extra="${item.id}"]`)?.classList.toggle("hidden", !item.img);
    });
    const fresh = $("#mediaNewIcon");
    if (fresh) paintMediaButton(fresh, state.mediaDraft?.preview || "", LINK_GLYPH, LINK_BG);
  }

  function renderExtraAdmin() {
    const box = $("#socialExtraList");
    if (!box) return;
    box.innerHTML = state.social.extra
      .map(
        (item) => `
        <div class="media-extra">
          <label>${escapeHtml(item.name)}</label>
          <div class="media-row">
            <input data-extra-handle="${item.id}" value="${escapeHtml(item.handle)}" autocomplete="off">
            <button class="media-icon-btn" type="button" data-pick-extra="${item.id}" aria-label="انتخاب تصویر آیکن از گالری"></button>
            <button class="media-reset hidden" type="button" data-reset-extra="${item.id}" aria-label="حذف تصویر آیکن" title="حذف تصویر آیکن">↺</button>
            <button class="btn danger tiny" type="button" data-del-extra="${item.id}">حذف آیدی</button>
          </div>
        </div>`
      )
      .join("");
  }

  /* icon pictures: any image is centre-cropped to a square and scaled to one fixed size */
  async function makeSquareIcon(file, size = 256) {
    if (!isImageFile(file)) throw new Error("لطفاً فقط فایل تصویر انتخاب کنید.");
    let source;
    try {
      source = await createImageBitmap(file);
    } catch {
      source = await new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => {
          URL.revokeObjectURL(url);
          resolve(image);
        };
        image.onerror = () => reject(new Error("تصویر خوانده نشد."));
        image.src = url;
      });
    }
    const width = source.width || source.naturalWidth;
    const height = source.height || source.naturalHeight;
    const side = Math.min(width, height);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(source, (width - side) / 2, (height - side) / 2, side, side, 0, 0, size, size);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.92));
    return blob || (await new Promise((resolve) => canvas.toBlob(resolve, "image/png")));
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function uploadMediaIcon(blob) {
    const extension = blob.type === "image/png" ? "png" : "webp";
    const path = `media-icons/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
    try {
      const { error } = await db.storage.from("product-images").upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
      if (error) throw error;
      return db.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    } catch (error) {
      console.error(error);
      return blobToDataUrl(blob);
    }
  }

  let mediaTarget = null;

  async function onMediaIconFile(event) {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    const target = mediaTarget;
    if (!file || !target) return;
    try {
      const blob = await makeSquareIcon(file);
      if (target.type === "new") {
        if (state.mediaDraft?.preview) URL.revokeObjectURL(state.mediaDraft.preview);
        state.mediaDraft = { blob, preview: URL.createObjectURL(blob) };
        renderSocialIcons();
        return;
      }
      showToast("در حال ذخیره تصویر آیکن...", "success");
      const url = await uploadMediaIcon(blob);
      if (target.type === "builtin") state.social.images[target.key] = url;
      else {
        const item = state.social.extra.find((entry) => entry.id === target.key);
        if (item) item.img = url;
      }
      renderSocialIcons();
      persistSocial("آیکن رسانه ذخیره شد ✓");
    } catch (error) {
      console.error(error);
      showToast(error.message || "تصویر آیکن ذخیره نشد.", "error");
    }
  }

  function pickMediaIcon(target) {
    mediaTarget = target;
    $("#mediaIconFile")?.click();
  }

  function handleMediaClick(event) {
    const builtin = event.target.closest("[data-pick-builtin]");
    if (builtin) return pickMediaIcon({ type: "builtin", key: builtin.dataset.pickBuiltin });
    const extra = event.target.closest("[data-pick-extra]");
    if (extra) return pickMediaIcon({ type: "extra", key: extra.dataset.pickExtra });
    if (event.target.closest("[data-pick-new]")) return pickMediaIcon({ type: "new" });
    const resetBuiltin = event.target.closest("[data-reset-builtin]");
    if (resetBuiltin) {
      state.social.images[resetBuiltin.dataset.resetBuiltin] = "";
      renderSocialIcons();
      persistSocial("آیکن به حالت پیش‌فرض برگشت ✓");
      return;
    }
    const resetExtra = event.target.closest("[data-reset-extra]");
    if (resetExtra) {
      const item = state.social.extra.find((entry) => entry.id === resetExtra.dataset.resetExtra);
      if (item) item.img = "";
      renderSocialIcons();
      persistSocial("تصویر آیکن حذف شد ✓");
      return;
    }
    const remove = event.target.closest("[data-del-extra]");
    if (remove) {
      state.social.extra = state.social.extra.filter((entry) => entry.id !== remove.dataset.delExtra);
      renderExtraAdmin();
      renderSocialIcons();
      persistSocial("آیدی و آیکن حذف شد ✓");
      return;
    }
    const delBuiltin = event.target.closest("[data-del-builtin]");
    if (delBuiltin) {
      const key = delBuiltin.dataset.delBuiltin;
      state.social[key] = "";
      if (state.social.images) state.social.images[key] = "";
      const input = $("#social" + key.charAt(0).toUpperCase() + key.slice(1));
      if (input) {
        input.value = "";
        const row = input.closest(".media-row");
        if (row) row.classList.add("hidden");
        const label = row?.previousElementSibling;
        if (label && label.tagName === "LABEL") label.classList.add("hidden");
      }
      renderSocialIcons();
      persistSocial("آیدی و آیکن حذف شد ✓");
      return;
    }
  }

  async function addMedia(event) {
    event.preventDefault();
    const name = $("#mediaName").value.trim();
    const handle = cleanHandle($("#mediaHandle").value);
    if (!name || !handle) {
      showToast("نام و آیدی رسانه را وارد کنید.", "error");
      return;
    }
    const button = event.submitter || $("#mediaAddForm button[type=submit]");
    if (button) button.disabled = true;
    try {
      const img = state.mediaDraft?.blob ? await uploadMediaIcon(state.mediaDraft.blob) : "";
      state.social.extra.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, handle, img });
      if (state.mediaDraft?.preview) URL.revokeObjectURL(state.mediaDraft.preview);
      state.mediaDraft = null;
      $("#mediaName").value = "";
      $("#mediaHandle").value = "";
      renderExtraAdmin();
      renderSocialIcons();
      await persistSocial("رسانه جدید اضافه شد ✓");
    } finally {
      if (button) button.disabled = false;
    }
  }

  function readSocialMeta(raw) {
    const parts = String(raw || "").split("||");
    let meta = {};
    try {
      meta = JSON.parse(parts[1] || "{}") || {};
    } catch {}
    return { bot: parts[0], meta };
  }

  function normalizeSocial() {
    const social = state.social;
    social.images = { instagram: "", telegram: "", whatsapp: "", ...(social.images || {}) };
    social.extra = (Array.isArray(social.extra) ? social.extra : []).map((item) => ({
      id: String(item.id),
      name: String(item.name || ""),
      handle: String(item.handle || ""),
      img: String(item.img || ""),
    }));
    delete social.icons;
  }

  async function loadSocial() {
    try {
      const local = JSON.parse(localStorage.getItem(SOCIAL_KEY) || "null");
      if (local?.instagram) state.social = { ...state.social, ...local };
    } catch {}
    try {
      state.payImage = localStorage.getItem("drup-shop-pay-img") || state.payImage;
    } catch {}
    try {
      const localInfo = JSON.parse(localStorage.getItem(INFO_KEY) || "null");
      if (localInfo && typeof localInfo === "object") {
        state.info = { ...INFO_DEFAULTS, ...localInfo };
        state.infoCustom = true;
      }
    } catch {}
    const { data } = await db.from("shop_settings").select("*").order("id", { ascending: false }).limit(1);
    const row = data?.[0];
    if (row?.instagram) {
      const { bot, meta } = readSocialMeta(row.order_bot);
      if (typeof meta.pay_img === "string" && meta.pay_img) state.payImage = meta.pay_img;
      if (meta.info && typeof meta.info === "object") {
        state.info = { ...INFO_DEFAULTS, ...meta.info };
        state.infoCustom = true;
      }
      state.social = {
        instagram: cleanHandle(row.instagram),
        telegram: cleanHandle(row.telegram || state.social.telegram),
        whatsapp: cleanHandle(row.whatsapp || state.social.whatsapp),
        orderBot: cleanHandle(bot || state.social.orderBot),
        images: meta.img || state.social.images,
        extra: Array.isArray(meta.extra) ? meta.extra : state.social.extra,
      };
    }
    normalizeSocial();
    applySocial();
    applyInfo();
    applyPayInfo();
  }

  async function persistSocial(message = "آیدی رسانه‌ها ذخیره شد ✓") {
    normalizeSocial();
    localStorage.setItem(SOCIAL_KEY, JSON.stringify(state.social));
    const hasImages = Object.values(state.social.images).some(Boolean);
    const metaObj = {};
    if (hasImages || state.social.extra.length) {
      metaObj.img = state.social.images;
      metaObj.extra = state.social.extra;
    }
    if (state.infoCustom || String(state.info.chatbotKnowledge || "").trim()) {
      metaObj.info = state.info;
    }
    if (state.payImage) metaObj.pay_img = state.payImage;
    const meta = Object.keys(metaObj).length ? `||${JSON.stringify(metaObj)}` : "";
    const { error } = await db.from("shop_settings").update({
      instagram: state.social.instagram,
      telegram: state.social.telegram,
      whatsapp: state.social.whatsapp,
      order_bot: `${state.social.orderBot}${meta}`,
    }).not("id", "is", null);
    if (error) {
      console.error(error);
      showToast("روی این مرورگر ذخیره شد. برای همه کاربران ستون‌های رسانه را در Supabase بساز.", "error");
      return;
    }
    showToast(message, "success");
  }

  async function saveSocial(event) {
    event.preventDefault();
    state.social = {
      ...state.social,
      instagram: cleanHandle($("#socialInstagram").value),
      telegram: cleanHandle($("#socialTelegram").value),
      whatsapp: cleanHandle($("#socialWhatsapp").value),
      extra: state.social.extra.map((item) => ({
        ...item,
        handle: cleanHandle($(`[data-extra-handle="${item.id}"]`)?.value ?? item.handle),
      })),
    };
    applySocial();
    await persistSocial();
  }


  const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
  const toFaDigits = (value) => String(value).replace(/\d/g, (d) => FA_DIGITS[d]);
  const toLatinDigits = (value) =>
    String(value).replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d)).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632);

  function renderContactPanel() {
    const body = $("#contactPanelBody");
    if (!body) return;
    const info = state.info;
    const phone = String(info.phone || "").trim();
    const email = String(info.email || "").trim();
    const lead = String(info.lead || "").trim();
    const phoneIcon = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>';
    const mailIcon = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>';
    body.innerHTML =
      (lead ? `<p class="fm-lead">${escapeHtml(lead)}</p>` : "") +
      (phone
        ? `<a class="ft-line" href="tel:${escapeHtml(toLatinDigits(phone).replace(/[^\d+]/g, ""))}"><span class="ft-ico">${phoneIcon}</span><span class="dnav-sr">شماره تماس: </span><strong dir="ltr">${escapeHtml(toFaDigits(phone))}</strong></a>`
        : "") +
      (email
        ? `<a class="ft-line" href="mailto:${escapeHtml(email)}"><span class="ft-ico">${mailIcon}</span><span class="dnav-sr">ایمیل: </span><strong dir="ltr">${escapeHtml(email)}</strong></a>`
        : "") +
      (String(info.address || "").trim()
        ? `<p class="ft-line ft-addr"><span class="ft-ico"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></span><span class="dnav-sr">آدرس: </span><span>${escapeHtml(String(info.address).trim())}</span></p>`
        : "");
  }

  function renderSteps() {
    const list = $("#stepsList");
    if (!list) return;
    const info = state.info;
    const title = String(info.stepsTitle || "").trim();
    const intro = String(info.stepsIntro || "").trim();
    const lines = String(info.stepsText || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if ($("#stepsTitle") && title) $("#stepsTitle").textContent = title;
    if ($("#stepsIntro")) $("#stepsIntro").textContent = intro;
    const stripNum = (line) => line.replace(/^[\d۰-۹]+\s*[.\-–)]\s*/, "");
    const wanted = lines.map(stripNum);
    const current = Array.from(list.querySelectorAll(".step-t")).map((node) => node.textContent.trim());
    // identical text: keep the existing markup (no re-render, no layout flicker)
    if (wanted.length && (current.length !== wanted.length || current.some((text, i) => text !== wanted[i]))) {
      list.innerHTML = wanted
        .map((line, i) => `<div class="step"><span class="step-n">${toFaDigits(String(i + 1))}</span><span class="step-t">${escapeHtml(line)}</span></div>`)
        .join("");
    }
  }

  async function saveSteps(event) {
    event.preventDefault();
    const val = (id) => ($(`#${id}`)?.value || "").trim();
    state.info.stepsTitle = val("stepsTitleInput");
    state.info.stepsIntro = val("stepsIntroInput");
    state.info.stepsText = ($("#stepsTextInput")?.value || "").trim();
    state.infoCustom = true;
    try {
      localStorage.setItem(INFO_KEY, JSON.stringify(state.info));
    } catch {}
    applyInfo();
    await persistSocial("متن راهنما ذخیره شد ✓");
  }

  async function resetSteps() {
    state.info.stepsTitle = INFO_DEFAULTS.stepsTitle;
    state.info.stepsIntro = INFO_DEFAULTS.stepsIntro;
    state.info.stepsText = INFO_DEFAULTS.stepsText;
    state.infoCustom = true;
    try {
      localStorage.setItem(INFO_KEY, JSON.stringify(state.info));
    } catch {}
    applyInfo();
    await persistSocial("متن راهنما به حالت پیش‌فرض برگشت ✓");
  }

  function applyInfo() {
    const info = state.info;
    renderContactPanel();
    renderSteps();
    [["stepsTitleInput", "stepsTitle"], ["stepsIntroInput", "stepsIntro"], ["stepsTextInput", "stepsText"], ["infoLead", "lead"], ["infoPhone", "phone"], ["infoEmail", "email"], ["infoAbout", "about"], ["infoTerms", "terms"], ["infoPrivacy", "privacy"], ["infoAddress", "address"], ["chatbotKnowledge", "chatbotKnowledge"]].forEach(([id, key]) => {
      const input = $(`#${id}`);
      if (input && document.activeElement !== input) input.value = info[key] || "";
    });
  }

  function renderInfoText(text) {
    let html = "";
    let list = false;
    const closeList = () => {
      if (list) html += "</ul>";
      list = false;
    };
    String(text || "").split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();
      if (!line) return;
      if (/^-\s+/.test(line)) {
        if (!list) html += "<ul>";
        list = true;
        html += `<li>${escapeHtml(line.replace(/^-\s+/, ""))}</li>`;
        return;
      }
      closeList();
      if (/^#\s*/.test(line)) html += `<h4>${escapeHtml(line.replace(/^#\s*/, ""))}</h4>`;
      else html += `<p>${escapeHtml(line)}</p>`;
    });
    closeList();
    return html || "<p>—</p>";
  }

  function openInfo(key, button) {
    const titles = { about: "درباره ما", terms: "قوانین و مقررات", privacy: "حریم خصوصی", address: "آدرس" };
    $("#infoTitle").textContent = titles[key] || "";
    const icon = button?.querySelector(".fm-ico");
    $("#infoIcon").innerHTML = icon ? icon.innerHTML : "";
    const body = $("#infoBody");
    if (key === "address") {
      body.innerHTML = `<p class="info-address">${escapeHtml(state.info.address)}</p>`;
    } else {
      body.innerHTML = renderInfoText(state.info[key]);
    }
    body.scrollTop = 0;
    openOverlay("infoOverlay");
  }

  async function saveInfo(event) {
    event.preventDefault();
    const val = (id) => ($(`#${id}`)?.value || "").trim();
    state.info = {
      stepsTitle: state.info.stepsTitle || INFO_DEFAULTS.stepsTitle,
      stepsIntro: state.info.stepsIntro != null ? state.info.stepsIntro : INFO_DEFAULTS.stepsIntro,
      stepsText: state.info.stepsText || INFO_DEFAULTS.stepsText,
      lead: val("infoLead"),
      phone: val("infoPhone"),
      email: val("infoEmail"),
      about: val("infoAbout"),
      terms: val("infoTerms"),
      privacy: val("infoPrivacy"),
      address: val("infoAddress"),
      // ذخیره اطلاعات عمومی نباید دانش اختصاصی چت‌بات را بازنویسی کند.
      chatbotKnowledge: state.info.chatbotKnowledge || "",
    };
    state.infoCustom = true;
    try {
      localStorage.setItem(INFO_KEY, JSON.stringify(state.info));
    } catch {}
    applyInfo();
    await persistSocial("اطلاعات بیشتر ذخیره شد ✓");
  }

  async function saveChatbotKnowledge(event) {
    event.preventDefault();
    state.info.chatbotKnowledge = ($("#chatbotKnowledge")?.value || "").trim();
    state.infoCustom = true;
    try {
      localStorage.setItem(INFO_KEY, JSON.stringify(state.info));
    } catch {}
    applyInfo();
    await persistSocial("دانش اختصاصی چت‌بات ذخیره شد ✓");
  }

  async function resetInfo() {
    // فقط فیلدهای عمومی به پیش‌فرض برگردند؛ دانش چت‌بات حفظ شود.
    const savedChatbotKnowledge = state.info.chatbotKnowledge || "";
    state.info = {
      ...INFO_DEFAULTS,
      stepsTitle: state.info.stepsTitle || INFO_DEFAULTS.stepsTitle,
      stepsIntro: state.info.stepsIntro != null ? state.info.stepsIntro : INFO_DEFAULTS.stepsIntro,
      stepsText: state.info.stepsText || INFO_DEFAULTS.stepsText,
      chatbotKnowledge: savedChatbotKnowledge,
    };
    state.infoCustom = false;
    try {
      // به‌جای حذف کامل رکورد محلی، دانش اختصاصی را نگه می‌داریم.
      if (savedChatbotKnowledge) {
        localStorage.setItem(INFO_KEY, JSON.stringify(state.info));
      } else {
        localStorage.removeItem(INFO_KEY);
      }
    } catch {}
    applyInfo();
    await persistSocial("متن‌های پیش‌فرض بازگردانی شد ✓");
  }

  function formatCardNumber(value) {
    return String(value || "")
      .replace(/[^\d]/g, "")
      .slice(0, 16)
      .replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  function applyPayInfo() {
    const number = formatCardNumber(state.pay.cardNumber);
    const holder = state.pay.cardHolder || "";
    const numberBox = $("#payCardNumber");
    const holderBox = $("#payCardHolder");
    const numberInput = $("#cardNumber");
    const holderInput = $("#cardHolder");
    if (numberBox) numberBox.textContent = number;
    if (holderBox) holderBox.textContent = holder;
    if (numberInput && document.activeElement !== numberInput) numberInput.value = state.pay.cardNumber.replace(/[^\d]/g, "");
    if (holderInput) holderInput.value = holder;
    const url = state.payImage;
    const imgBox = $("#payImgBox");
    const img = $("#payImg");
    const cssCard = $("#payCssCard");
    if (imgBox && img && cssCard) {
      if (url) {
        if (img.getAttribute("src") !== url) img.src = url;
        imgBox.classList.remove("hidden");
        cssCard.classList.add("hidden");
      } else {
        imgBox.classList.add("hidden");
        cssCard.classList.remove("hidden");
      }
    }
    const preview = $("#cardImagePreview");
    if (preview) {
      if (url) {
        preview.src = url;
        preview.classList.remove("hidden");
      } else preview.classList.add("hidden");
    }
  }

  function uniqueCategories() {
    return [...new Set(state.products.map((item) => item.category).filter(Boolean))];
  }

  function fillCategoryLists() {
    const list = $("#categoryOptions");
    if (!list) return;
    list.innerHTML = uniqueCategories()
      .map((name) => `<option value="${escapeHtml(name)}"></option>`)
      .join("");
  }

  function catSign() {
    return document.documentElement.dir === "rtl" ? -1 : 1;
  }

  function homeCardList() {
    return (state.homeCards || []).filter((item) => item.image);
  }

  const catDrag = { id: null, startX: 0, startY: 0, axis: "", dx: 0, t0: 0, suppressUntil: 0 };
  let catAuto = 0;
  let catTouched = 0;
  let catWheelAt = 0;

  function catWidth() {
    return $("#catTrack")?.clientWidth || 0;
  }

  function setCatOffset(px, animate) {
    const rail = $("#catRail");
    if (!rail) return;
    rail.style.transition = animate ? "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
    rail.style.transform = `translate3d(${px}px, 0, 0)`;
  }

  function paintCatDots(index) {
    $$("#catDots .cat-dot").forEach((dot, i) => dot.classList.toggle("on", i === index));
  }

  function goHomeCard(index, animate = true) {
    const count = homeCardList().length;
    if (!count) return;
    const next = ((index % count) + count) % count;
    state.catIndex = next;
    setCatOffset(-catSign() * next * catWidth(), animate);
    paintCatDots(next);
  }

  /* one step at a time, never past the first / last card */
  function stepHomeCard(delta) {
    const count = homeCardList().length;
    if (count < 2) return;
    goHomeCard(Math.max(0, Math.min(count - 1, state.catIndex + delta)));
  }

  /* autoplay: wraps around with a soft fade */
  function moveHomeCard(step) {
    const count = homeCardList().length;
    if (count < 2) return;
    const next = state.catIndex + step;
    if (next >= count || next < 0) {
      goHomeCard(next, false);
      $("#catTrack")?.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 520, easing: "ease-out" });
      return;
    }
    goHomeCard(next);
  }

  function renderHomeCards() {
    const wrap = $("#catWrap");
    const track = $("#catTrack");
    const dots = $("#catDots");
    if (!wrap || !track) return;
    const cards = homeCardList();
    clearInterval(catAuto);
    if (!cards.length) {
      wrap.classList.add("hidden");
      track.innerHTML = "";
      if (dots) dots.innerHTML = "";
      return;
    }
    wrap.classList.remove("hidden");
    track.innerHTML = `<div class="cat-rail" id="catRail">${cards
      .map(
        (item) => `
        <button class="cat-card" type="button" data-home-card="${item.id}">
          <img src="${escapeHtml(item.image)}" alt="" draggable="false">
        </button>`
      )
      .join("")}</div>`;
    if (dots) {
      dots.innerHTML = cards.length > 1
        ? cards.map((_, index) => `<button class="cat-dot" type="button" data-cat-dot="${index}" aria-label="کارت ${index + 1}"></button>`).join("")
        : "";
    }
    state.catIndex = Math.min(state.catIndex, cards.length - 1);
    goHomeCard(state.catIndex, false);
    if (cards.length > 1) {
      catAuto = setInterval(() => {
        if (document.hidden || catDrag.id !== null || Date.now() - catTouched < 7000) return;
        moveHomeCard(1);
      }, 4500);
    }
  }

  function bindHomeCards() {
    const wrap = $("#catWrap");
    const track = $("#catTrack");
    if (!wrap || !track) return;
    const touched = () => {
      catTouched = Date.now();
    };
    ["pointerdown", "touchstart", "wheel", "keydown"].forEach((name) => wrap.addEventListener(name, touched, { passive: true }));

    track.addEventListener("dragstart", (event) => event.preventDefault());
    track.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      catDrag.id = event.pointerId;
      catDrag.startX = event.clientX;
      catDrag.startY = event.clientY;
      catDrag.axis = "";
      catDrag.dx = 0;
      catDrag.t0 = performance.now();
    });
    track.addEventListener("pointermove", (event) => {
      if (event.pointerId !== catDrag.id) return;
      const dx = event.clientX - catDrag.startX;
      const dy = event.clientY - catDrag.startY;
      if (!catDrag.axis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        catDrag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (catDrag.axis === "x") track.setPointerCapture(event.pointerId);
      }
      if (catDrag.axis !== "x") return;
      const count = homeCardList().length;
      const forward = -catSign() * dx;
      const blocked = (state.catIndex === 0 && forward < 0) || (state.catIndex === count - 1 && forward > 0);
      catDrag.dx = blocked ? dx * 0.3 : dx;
      setCatOffset(-catSign() * state.catIndex * catWidth() + catDrag.dx, false);
    });
    const release = (event) => {
      if (event.pointerId !== catDrag.id) return;
      const wasDrag = catDrag.axis === "x";
      const forward = -catSign() * catDrag.dx;
      const speed = forward / Math.max(1, performance.now() - catDrag.t0);
      catDrag.id = null;
      catDrag.axis = "";
      if (!wasDrag) return;
      catDrag.suppressUntil = Date.now() + 300;
      const width = catWidth();
      let delta = 0;
      if (forward > width * 0.18 || (speed > 0.45 && forward > 28)) delta = 1;
      else if (forward < -width * 0.18 || (speed < -0.45 && forward < -28)) delta = -1;
      const count = homeCardList().length;
      goHomeCard(Math.max(0, Math.min(count - 1, state.catIndex + delta)));
    };
    track.addEventListener("pointerup", release);
    track.addEventListener("pointercancel", release);
    track.addEventListener(
      "click",
      (event) => {
        if (Date.now() < catDrag.suppressUntil) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true
    );
    track.addEventListener(
      "wheel",
      (event) => {
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 12) return;
        event.preventDefault();
        const now = Date.now();
        if (now - catWheelAt < 650) return;
        catWheelAt = now;
        stepHomeCard(event.deltaX * -catSign() > 0 ? -1 : 1);
      },
      { passive: false }
    );
    wrap.addEventListener("click", (event) => {
      const dot = event.target.closest("[data-cat-dot]");
      if (!dot) return;
      touched();
      goHomeCard(Number(dot.dataset.catDot));
    });
    window.addEventListener("resize", () => goHomeCard(state.catIndex, false));
  }

  function renderStories() {
    const row = $("#homeStories");
    if (!row) return;
    const now = Date.now();
    const items = (state.stories || []).filter((item) => item.expires > now && item.media);
    if (!items.length) {
      row.classList.add("hidden");
      row.innerHTML = "";
      return;
    }
    row.classList.remove("hidden");
    row.innerHTML = items
      .map(
        (item, index) => `
        <button class="story-dot" type="button" data-story="${index}">
          <span><img src="${escapeHtml(item.cover || item.media)}" alt=""></span>
          <b>${escapeHtml(item.title || "")}</b>
        </button>`
      )
      .join("");
  }

  function openStory(index) {
    const now = Date.now();
    const items = (state.stories || []).filter((item) => item.expires > now && item.media);
    const item = items[index];
    const view = $("#storyView");
    const stage = $("#storyStage");
    if (!item || !view || !stage) return;
    view.classList.remove("hidden");
    $("#storyBars").innerHTML = items.map((_, i) => `<i class="${i === index ? "on" : ""}"></i>`).join("");
    stage.innerHTML = item.type === "video"
      ? `<video src="${escapeHtml(item.media)}" autoplay playsinline controls></video>`
      : `<img src="${escapeHtml(item.media)}" alt="">`;
  }

  function renderHomeAdmin() {
    fillCategoryLists();
    const productBox = $("#homeCardProducts");
    if (productBox) {
      productBox.innerHTML = state.products
        .map(
          (item) => `
          <label>
            <input type="checkbox" class="ui-checkbox" value="${item.id}">
            ${escapeHtml(item.name)}
          </label>`
        )
        .join("");
    }
    const cardAdmin = $("#homeCardAdmin");
    if (cardAdmin) {
      cardAdmin.innerHTML = (state.homeCards || [])
        .map(
          (item, index) => `
          <div class="item">
            <img src="${escapeHtml(item.image)}" alt="">
            <div>
              <h4>${escapeHtml(item.category || "کارت")}</h4>
              <small>کارت ${(index + 1).toLocaleString("fa-IR")} در صفحه اصلی · ${(item.ids || []).length} محصول</small>
            </div>
            <button class="btn ghost tiny" type="button" data-del-card="${item.id}">حذف</button>
          </div>`
        )
        .join("");
    }
    const storyAdmin = $("#storyAdmin");
    if (storyAdmin) {
      const now = Date.now();
      storyAdmin.innerHTML = (state.stories || [])
        .filter((item) => item.expires > now)
        .map(
          (item) => `
          <div class="item">
            <img src="${escapeHtml(item.cover || item.media)}" alt="">
            <div><small>تا ${new Date(item.expires).toLocaleString("fa-IR")}</small></div>
            <button class="btn ghost tiny" type="button" data-del-story="${item.id}">حذف</button>
          </div>`
        )
        .join("");
    }
  }

  async function loadHomeExtras() {
    try {
      const localCards = JSON.parse(localStorage.getItem("drup-shop-cards") || "[]");
      const localStories = JSON.parse(localStorage.getItem("drup-shop-stories") || "[]");
      if (Array.isArray(localCards)) state.homeCards = localCards;
      if (Array.isArray(localStories)) state.stories = localStories;
    } catch {}
    const [cards, stories] = await Promise.all([
      db.from("shop_cards").select("*").order("id", { ascending: false }),
      db.from("shop_stories").select("*").order("id", { ascending: false }),
    ]);
    if (cards.data) {
      state.homeCards = cards.data.map((row) => {
        const raw = String(row.product_ids || "");
        const parts = raw.split("||");
        return {
          id: String(row.id),
          image: row.image_url,
          category: row.category || "",
          ids: parts[0].split(",").filter(Boolean),
          link: row.link_url || parts[1] || "",
        };
      });
    }
    if (stories.data) {
      state.stories = stories.data.map((row) => ({
        id: String(row.id),
        media: row.media_url,
        cover: row.cover_url || "",
        type: row.media_type || "image",
        title: row.title || "",
        expires: new Date(row.expires_at).getTime(),
      }));
    }
    const expired = (state.stories || []).filter((item) => item.expires <= Date.now());
    state.stories = (state.stories || []).filter((item) => item.expires > Date.now());
    if (expired.length) {
      await db.from("shop_stories").delete().lte("expires_at", new Date().toISOString());
    }
    localStorage.setItem("drup-shop-cards", JSON.stringify(state.homeCards));
    localStorage.setItem("drup-shop-stories", JSON.stringify(state.stories));
    renderHomeCards();
    renderStories();
    renderHomeAdmin();
  }

  async function saveHomeCard(event) {
    event.preventDefault();
    if (!state.session) return;
    const file = $("#homeCardFile")?.files?.[0];
    if (!file) {
      showToast("تصویر کارت را انتخاب کنید.", "error");
      return;
    }
    showToast("در حال آپلود تصویر کارت...", "success", 0);
    const image = await uploadProductImage(file);
    const ids = $$("#homeCardProducts input:checked").map((input) => input.value);
    const category = ($("#homeCardCategory")?.value || "").trim();
    const link = ($("#homeCardLink")?.value || "").trim();
    const packed = link ? `${ids.join(",")}||${link}` : ids.join(",");
    const row = { image_url: image, category, product_ids: packed };
    const { data } = await db.from("shop_cards").insert(row).select("id").limit(1);
    state.homeCards.unshift({
      id: String(data?.[0]?.id || Date.now()),
      image,
      category,
      ids,
      link,
    });
    localStorage.setItem("drup-shop-cards", JSON.stringify(state.homeCards));
    $("#homeCardForm").reset();
    renderHomeCards();
    renderHomeAdmin();
    showToast("کارت ذخیره شد ✓", "success");
  }

  async function saveStory(event) {
    event.preventDefault();
    if (!state.session) return;
    const file = $("#storyFile")?.files?.[0];
    if (!file) {
      showToast("فایل استوری را انتخاب کنید.", "error");
      return;
    }
    showToast("در حال آپلود استوری...", "success", 0);
    const media = await uploadProductImage(file);
    const coverFile = $("#storyCover")?.files?.[0];
    const cover = coverFile ? await uploadProductImage(coverFile) : "";
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const type = file.type.startsWith("video/") ? "video" : "image";
    const title = ($("#storyTitle")?.value || "").trim();
    let inserted = await db
      .from("shop_stories")
      .insert({ media_url: media, cover_url: cover, media_type: type, expires_at: expires, title })
      .select("id")
      .limit(1);
    if (inserted.error) {
      inserted = await db
        .from("shop_stories")
        .insert({ media_url: media, cover_url: cover, media_type: type, expires_at: expires })
        .select("id")
        .limit(1);
    }
    const data = inserted.data;
    state.stories.unshift({
      id: String(data?.[0]?.id || Date.now()),
      media,
      cover,
      type,
      title,
      expires: Date.parse(expires),
    });
    localStorage.setItem("drup-shop-stories", JSON.stringify(state.stories));
    $("#storyForm").reset();
    renderStories();
    renderHomeAdmin();
    showToast("استوری ذخیره شد ✓", "success");
  }

  async function loadPaySettings() {
    try {
      const local = JSON.parse(localStorage.getItem(PAY_KEY) || "null");
      if (
        local?.cardNumber &&
        local?.cardHolder &&
        local.cardNumber !== "6219861958171885"
      ) {
        state.pay = local;
      }
    } catch {}

    const { data } = await db
      .from("shop_settings")
      .select("*")
      .order("id", { ascending: false })
      .limit(1);
    const row = data?.[0];
    if (row?.card_number && row?.card_holder) {
      state.pay = {
        cardNumber: String(row.card_number).replace(/[^\d]/g, ""),
        cardHolder: row.card_holder,
      };
    }

    applyPayInfo();
  }

  async function savePaySettings(event) {
    event.preventDefault();
    try {
      await savePaySettingsNow();
    } catch (error) {
      console.error("card settings save failed", error);
      const btn = $("#cardSaveBtn");
      if (btn) btn.disabled = false;
      showToast("ذخیره اطلاعات کارت انجام نشد. دوباره تلاش کنید.", "error");
    }
  }

  async function savePaySettingsNow() {
    if (!state.session) {
      showToast("ابتدا وارد پنل مدیریت شوید.", "error");
      return;
    }

    const cardNumber = $("#cardNumber").value.replace(/[^\d]/g, "");
    const file = $("#cardImageFile")?.files?.[0];
    if (cardNumber.length < 16) {
      showToast("شماره کارت را کامل وارد کنید.", "error");
      return;
    }

    const saveBtn = $("#cardSaveBtn");
    if (saveBtn) saveBtn.disabled = true;
    let uploaded = false;
    if (file) {
      try {
        const small = await compressImage(file, 1200, 0.9);
        const path = `pay-cards/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
        const { error: upError } = await db.storage.from("product-images").upload(path, small, { contentType: small.type || "image/jpeg", cacheControl: "31536000" });
        if (upError) throw upError;
        state.payImage = db.storage.from("product-images").getPublicUrl(path).data.publicUrl;
        try {
          localStorage.setItem("drup-shop-pay-img", state.payImage);
        } catch {}
        uploaded = true;
      } catch (error) {
        console.error(error);
        if (saveBtn) saveBtn.disabled = false;
        showToast("آپلود عکس کارت انجام نشد. دوباره تلاش کنید.", "error");
        return;
      }
    }

    state.pay = { cardNumber, cardHolder: state.pay.cardHolder || "" };
    localStorage.setItem(PAY_KEY, JSON.stringify(state.pay));
    applyPayInfo();

    let { error } = await db
      .from("shop_settings")
      .update({
        card_number: cardNumber,
        card_holder: state.pay.cardHolder,
      })
      .not("id", "is", null);

    if (error) {
      ({ error } = await db.from("shop_settings").insert({
        card_number: cardNumber,
        card_holder: state.pay.cardHolder,
      }));
    }
    if (saveBtn) saveBtn.disabled = false;

    if (error) {
      showToast("ذخیره در سرور انجام نشد. سیاست جدول را بررسی کنید.", "error");
      return;
    }

    if (uploaded) {
      const input = $("#cardImageFile");
      if (input) input.value = "";
      await persistSocial("اطلاعات کارت ذخیره شد ✓");
    } else {
      showToast("اطلاعات کارت ذخیره شد.", "success");
    }
  }

  function escapeHtml(value = "") {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(value) {
    return Number(value || 0).toLocaleString("fa-IR");
  }

  function discountPercent(original, pay) {
    const old = Math.round(Number(original) || 0);
    const now = Math.round(Number(pay) || 0);
    if (!(old > 0 && now > 0 && now < old)) return 0;
    return Math.min(99, Math.max(1, Math.floor((200 * (old - now) + old) / (2 * old))));
  }

  function priceHtml(product) {
    const price = Number(product.price) || 0;
    const sale = Number(product.sale) || 0;
    if (sale > 0 && sale !== price) {
      const now = Math.min(price, sale);
      const old = Math.max(price, sale);
      return `<span class="price-now">${formatPrice(now)} <small class="price-unit">تومان</small></span><span class="price-old">${formatPrice(old)} تومان</span>`;
    }
    return `<span class="price-now">${formatPrice(price)}</span> <small class="price-unit">تومان</small>`;
  }

  function formatCode(value) {
    return String(value || "").padStart(10, "0");
  }

  function createProductCode() {
    return String(Math.floor(1000000000 + Math.random() * 9000000000));
  }

  function showToast(message, type, duration) {
    const toast = $("#toast");
    const text = toast.querySelector(".toast-text") || toast;
    const inferred =
      type ||
      (/نشد|نادرست|خطا|ضروری|انتخاب کنید/.test(message) ? "error" : "success");

    text.textContent = message;
    toast.classList.remove("show", "hide", "success", "error");
    void toast.offsetWidth;
    toast.classList.add(inferred, "show");

    clearTimeout(showToast.timer);
    if (duration === 0) return;
    showToast.timer = setTimeout(() => {
      toast.classList.remove("show");
      toast.classList.add("hide");
    }, duration || 2500);
  }

  function openOverlay(id) {
    $(`#${id}`).classList.add("open");
  }

  function closeOverlay(id) {
    $(`#${id}`).classList.remove("open");
  }

  // a failed picture is requested again twice (weak network) before the placeholder is shown
  window.drupImgRetry = (img) => {
    const tries = Number(img.dataset.tries) || 0;
    const url = img.getAttribute("src");
    if (tries < 2 && url && !url.startsWith("data:")) {
      img.dataset.tries = String(tries + 1);
      setTimeout(() => { img.src = url; }, tries ? 2500 : 700);
      return;
    }
    img.onerror = null;
    img.src = img.dataset.fb;
  };

  function fallbackImage(name) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#0b1b36"/>
        <text x="400" y="310" font-size="36" text-anchor="middle" fill="white">
          ${escapeHtml(name)}
        </text>
      </svg>
    `;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function parseCovers(value) {
    if (!value) return [];
    if (Array.isArray(value)) return value.filter(Boolean);
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {}
    return String(value)
      .split(/\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function takeBlock(text, name) {
    const match = String(text || "").match(
      new RegExp(`\\[\\[${name}\\]\\]([\\s\\S]*?)\\[\\[\\/${name}\\]\\]`)
    );
    if (!match) return { text: String(text || ""), items: [] };
    return {
      text: String(text || "").replace(match[0], "").trim(),
      items: parseCovers(match[1]),
    };
  }

  function splitSpecs(raw) {
    const covers = takeBlock(raw, "COVERS");
    const videos = takeBlock(covers.text, "VIDEOS");
    const gallery = takeBlock(videos.text, "GALLERY");
    const slugBlock = String(gallery.text || "").match(/\[\[SLUG\]\]([\s\S]*?)\[\[\/SLUG\]\]/);
    let rest = slugBlock ? gallery.text.replace(slugBlock[0], "").trim() : gallery.text;
    const catBlock = String(rest || "").match(/\[\[CATEGORY\]\]([\s\S]*?)\[\[\/CATEGORY\]\]/);
    rest = catBlock ? rest.replace(catBlock[0], "").trim() : rest;
    const saleBlock = String(rest || "").match(/\[\[SALE\]\]([\s\S]*?)\[\[\/SALE\]\]/);
    let specsText = saleBlock ? rest.replace(saleBlock[0], "").trim() : rest;
    const urgentBlock = String(specsText || "").match(/\[\[URGENT\]\]([\s\S]*?)\[\[\/URGENT\]\]/);
    if (urgentBlock) specsText = specsText.replace(urgentBlock[0], "").trim();
    const specialBlock = String(specsText || "").match(/\[\[SPECIAL\]\]([\s\S]*?)\[\[\/SPECIAL\]\]/);
    if (specialBlock) specsText = specsText.replace(specialBlock[0], "").trim();
    const shipBlock = String(specsText || "").match(/\[\[FREESHIP\]\]([\s\S]*?)\[\[\/FREESHIP\]\]/);
    if (shipBlock) specsText = specsText.replace(shipBlock[0], "").trim();
    const likesBlock = String(specsText || "").match(/\[\[LIKES\]\]([\s\S]*?)\[\[\/LIKES\]\]/);
    if (likesBlock) specsText = specsText.replace(likesBlock[0], "").trim();
    const noSpecial = /\[\[NOSPECIAL\]\][\s\S]*?\[\[\/NOSPECIAL\]\]/.test(specsText);
    specsText = specsText.replace(/\[\[NOSPECIAL\]\][\s\S]*?\[\[\/NOSPECIAL\]\]/g, "").trim();
    return {
      noSpecial,
      likes: likesBlock ? Math.max(0, parseInt(likesBlock[1], 10) || 0) : 0,
      specs: specsText,
      urgent: urgentBlock ? urgentBlock[1].trim() : "",
      special: specialBlock ? specialBlock[1].trim() : "",
      freeShip: !!shipBlock && shipBlock[1].trim() === "1",
      covers: covers.items,
      videos: videos.items,
      gallery: gallery.items,
      slug: slugBlock ? slugBlock[1].trim() : "",
      category: catBlock ? catBlock[1].trim() : "",
      sale: saleBlock ? saleBlock[1].trim() : "",
    };
  }

  function embedCovers(specs, covers, videos = [], gallery = [], slug = "") {
    let clean = String(specs || "")
      .replace(/\[\[COVERS\]\][\s\S]*?\[\[\/COVERS\]\]/g, "")
      .replace(/\[\[VIDEOS\]\][\s\S]*?\[\[\/VIDEOS\]\]/g, "")
      .replace(/\[\[GALLERY\]\][\s\S]*?\[\[\/GALLERY\]\]/g, "")
      .replace(/\[\[SLUG\]\][\s\S]*?\[\[\/SLUG\]\]/g, "")
      .replace(/\[\[CATEGORY\]\][\s\S]*?\[\[\/CATEGORY\]\]/g, "")
      .replace(/\[\[SALE\]\][\s\S]*?\[\[\/SALE\]\]/g, "")
      .replace(/\[\[URGENT\]\][\s\S]*?\[\[\/URGENT\]\]/g, "")
      .replace(/\[\[SPECIAL\]\][\s\S]*?\[\[\/SPECIAL\]\]/g, "")
      .replace(/\[\[FREESHIP\]\][\s\S]*?\[\[\/FREESHIP\]\]/g, "")
      .trim();
    if (slug) clean = `[[SLUG]]\n${slug}\n[[/SLUG]]\n${clean}`;
    const category = arguments[5] || "";
    const sale = arguments[6] || "";
    if (category) clean = `[[CATEGORY]]\n${category}\n[[/CATEGORY]]\n${clean}`;
    if (sale) clean = `[[SALE]]\n${sale}\n[[/SALE]]\n${clean}`;
    const urgent = arguments[7] || "";
    if (urgent) clean = `[[URGENT]]\n${urgent}\n[[/URGENT]]\n${clean}`;
    const special = arguments[8] || "";
    if (special) clean = `[[SPECIAL]]\n${special}\n[[/SPECIAL]]\n${clean}`;
    if (arguments[9]) clean = `[[FREESHIP]]\n1\n[[/FREESHIP]]\n${clean}`;
    if (covers.length) clean = `[[COVERS]]\n${covers.join("\n")}\n[[/COVERS]]\n${clean}`;
    if (gallery.length) clean = `[[GALLERY]]\n${gallery.join("\n")}\n[[/GALLERY]]\n${clean}`;
    if (videos.length) clean = `[[VIDEOS]]\n${videos.join("\n")}\n[[/VIDEOS]]\n${clean}`;
    return clean;
  }

  const STABLE_SLUGS = {
    "123364c0-f8b4-4737-bab5-c07b945fd7f6": "mini-projector",
    "943ac59a-e29c-42db-a721-367fa607c5f1": "galaxy-night-light",
    "c25d79fa-b840-453d-9911-6c90cfba55a1": "magnetic-globe",
    "053eef2f-98c7-4f48-8b7e-2a3aaaaa715e": "popcorn-maker",
    "03835055-439b-4772-b73d-beaad5a0c13e": "smart-comb",
    "2207f101-9814-4f74-8d05-b78c0f668ebd": "clothes-rack",
    "154adc4b-e253-4554-b5f8-324fe263fa9d": "neck-massager",
  };

  function productSlug(product) {
    const stored = String(product.slug || "").trim();
    if (stored) return stored;
    if (STABLE_SLUGS[product.id]) return STABLE_SLUGS[product.id];
    const code = String(product.code || "").replace(/\D/g, "");
    return code ? `p-${code}` : `p-${String(product.id).slice(0, 8)}`;
  }

  function parseSpecial(raw) {
    const text = String(raw || "").trim();
    if (!text) return null;
    if (text.startsWith("{")) {
      try {
        const data = JSON.parse(text);
        return {
          atIso: String(data.at || ""),
          at: new Date(data.at).getTime() || 1,
          end: data.end ? new Date(data.end).getTime() || 0 : 0,
          prevPrice: Number(data.p) || 0,
          prevSale: Number(data.s) || 0,
        };
      } catch {
        return null;
      }
    }
    const at = new Date(text).getTime() || 0;
    return at ? { atIso: text, at, end: 0, prevPrice: 0, prevSale: 0 } : null;
  }

  function mapProduct(product) {
    const split = splitSpecs(product.specs);
    const special = parseSpecial(split.special);
    const expired = !!special && special.end > 0 && special.end <= Date.now();
    let price = product.price;
    let sale = Number(split.sale) || 0;
    if (expired) {
      if (special.prevPrice) price = special.prevPrice;
      sale = special.prevSale;
    }
    if (sale > 0 && sale > Number(price)) [price, sale] = [sale, Number(price)];
    if (sale === Number(price) || !(Number(price) > 0)) sale = 0;
    const storedCovers = parseCovers(product.cover_url);
    const covers = [...split.covers, storedCovers[0]].filter(
      (url, index, list) => url && list.indexOf(url) === index
    );
    const gallery = [
      ...split.gallery,
      product.image_url || "",
      ...storedCovers.slice(1),
    ].filter((url, index, list) => url && list.indexOf(url) === index && url !== covers[0]);
    const videos = split.videos.slice(0, 3);

    return {
      id: product.id,
      name: product.name,
      price,
      sale,
      desc: product.description,
      specs: split.specs,
      slug: split.slug || STABLE_SLUGS[product.id] || "",
      category: split.category || "",
      image: product.image_url || gallery[0] || "",
      covers,
      gallery,
      videos,
      stock: product.stock,
      code: String(product.product_code || ""),
      createdAt: product.created_at || "",
      sortOrder: product.sort_order ?? 0,
      urgentRaw: split.urgent || "",
      specialRaw: split.special || "",
      specialAt: special && !expired ? special.at : 0,
      specialAtIso: special ? special.atIso : "",
      specialEnd: special && !expired ? special.end : 0,
      specialExpired: expired,
      specialPrevPrice: special ? special.prevPrice : 0,
      specialPrevSale: special ? special.prevSale : 0,
      urgentUntil: split.urgent ? new Date(split.urgent).getTime() || 0 : 0,
      freeShip: !!split.freeShip,
      likeBoost: split.likes,
      noSpecial: split.noSpecial,
    };
  }

  function withLikes(id, specs) {
    const current = state.products.find((item) => item.id === id);
    const boost = current?.likeBoost || 0;
    if (current?.noSpecial) specs = `[[NOSPECIAL]]\n1\n[[/NOSPECIAL]]\n${specs}`;
    return boost ? `[[LIKES]]\n${boost}\n[[/LIKES]]\n${specs}` : specs;
  }

  function likeAdder(product) {
    return `<div class="like-add">
      <span>♥ ${likeCount(product.id).toLocaleString("fa-IR")}</span>
      <input type="text" inputmode="numeric" maxlength="8" placeholder="تعداد" aria-label="تعداد لایک برای افزودن">
      <button class="btn ghost tiny" type="button" data-like-add="${product.id}">افزودن لایک</button>
    </div>`;
  }

  async function addLikes(button) {
    const id = button.dataset.likeAdd;
    const product = state.products.find((item) => String(item.id) === id);
    const typed = button.parentElement.querySelector("input").value
      .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
      .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
      .trim();
    const amount = /^-?\d+$/.test(typed) ? Number(typed) : 0;
    if (!product || !amount) {
      showToast("تعداد لایک را به عدد وارد کنید.", "error");
      return;
    }
    button.disabled = true;
    try {
      const { data, error } = await db.from("products").select("specs").eq("id", product.id).single();
      if (error) throw error;
      const raw = String(data?.specs || "");
      const block = /\[\[LIKES\]\]([\s\S]*?)\[\[\/LIKES\]\]\s*/g;
      const old = parseInt(block.exec(raw)?.[1], 10) || 0;
      const next = Math.max(0, old + amount);
      const clean = raw.replace(block, "").trim();
      const saved = await db.from("products")
        .update({ specs: next ? `[[LIKES]]\n${next}\n[[/LIKES]]\n${clean}` : clean })
        .eq("id", product.id)
        .select("id");
      if (saved.error || !saved.data?.length) throw saved.error || new Error("not saved");
      product.likeBoost = next;
      renderAdmin();
      searchByCode();
      showToast("تعداد لایک ذخیره شد.", "success");
    } catch (error) {
      console.error(error);
      showToast("ذخیره لایک انجام نشد.", "error");
    } finally {
      button.disabled = false;
    }
  }

  function setupPriceAxis() {
    const prices = state.products.map((item) => Number(item.price) || 0);
    const lowest = prices.length ? Math.min(...prices) : 0;
    const highest = prices.length ? Math.max(...prices) : 30000000;
    const axisMin = Math.max(0, Math.min(lowest, 500000));
    const axisMax = Math.max(highest, 500000);

    state.axisMin = axisMin;
    state.axisMax = axisMax;
    state.priceMin = axisMin;
    state.priceMax = axisMax;

    const minInput = $("#priceMin");
    const maxInput = $("#priceMax");
    if (!minInput || !maxInput) return;

    [minInput, maxInput].forEach((input) => {
      input.min = String(axisMin);
      input.max = String(axisMax);
      input.step = String(axisMax - axisMin > 2000000 ? 50000 : 10000);
    });

    minInput.value = String(axisMin);
    maxInput.value = String(axisMax);

    syncPriceAxis();
  }

  function syncPriceAxis() {
    const minInput = $("#priceMin");
    const maxInput = $("#priceMax");
    let minVal = Number(minInput.value);
    let maxVal = Number(maxInput.value);

    if (minVal > maxVal) {
      const swap = minVal;
      minVal = maxVal;
      maxVal = swap;
      minInput.value = String(minVal);
      maxInput.value = String(maxVal);
    }

    state.priceMin = minVal;
    state.priceMax = maxVal;

    $("#priceMinLabel").textContent = formatPrice(minVal);
    $("#priceMaxLabel").textContent = formatPrice(maxVal);

    const minBox = $("#priceMinBox");
    const maxBox = $("#priceMaxBox");
    if (minBox && document.activeElement !== minBox) minBox.value = String(minVal);
    if (maxBox && document.activeElement !== maxBox) maxBox.value = String(maxVal);

    const span = Math.max(1, state.axisMax - state.axisMin);
    const start = ((minVal - state.axisMin) / span) * 100;
    const end = ((maxVal - state.axisMin) / span) * 100;
    const fill = $("#rangeFill");
    fill.style.left = `${start}%`;
    fill.style.width = `${Math.max(0, end - start)}%`;
  }

  async function loadProducts() {
    const grid = $("#productGrid");
    grid.innerHTML = `
      <div class="empty">
        در حال دریافت محصولات...
      </div>
    `;

    const { data, error } = await db
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      grid.innerHTML = `
        <div class="empty">
          دریافت محصولات انجام نشد. اینترنت و تنظیمات سایت را بررسی کنید.
        </div>
      `;
      return;
    }

    state.products = (data || []).map(mapProduct);
    setupPriceAxis();
    renderStore($("#publicSearch").value);
    renderSpecial();
    renderAdmin();
    loadLikes().then(renderAdmin);
    settleExpiredSpecials();
  }

  function renderStore(filter = "") {
    const grid = $("#productGrid");
    const query = (filter ?? $("#publicSearch")?.value ?? "").trim();

    const products = state.products
      .filter((product) => {
        const price = Number(product.price) || 0;
        const inRange = price >= state.priceMin && price <= state.priceMax;
        const matchesQuery =
          !query ||
          product.name.includes(query) ||
          product.code.includes(query) ||
          formatCode(product.code).includes(query) ||
          product.desc.includes(query) ||
          (product.category || "").includes(query);
        const card = state.cardFilter;
        const matchesCard =
          !card ||
          ((!card.ids || !card.ids.length) && !card.category) ||
          (card.ids || []).includes(product.id) ||
          (card.category && product.category === card.category);
        return inRange && matchesQuery && matchesCard;
      })
      .sort((a, b) => {
        // sort by the price the customer actually pays (discounted price when there is one)
        if (state.sort === "expensive") return unitPrice(b) - unitPrice(a) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
        if (state.sort === "cheap") return unitPrice(a) - unitPrice(b) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
        if (state.sort === "new") {
          return String(b.createdAt).localeCompare(String(a.createdAt));
        }
        if (state.sort === "old") {
          return String(a.createdAt).localeCompare(String(b.createdAt));
        }
        const urgentA = a.urgentUntil > Date.now() ? 1 : 0;
        const urgentB = b.urgentUntil > Date.now() ? 1 : 0;
        if (urgentA !== urgentB) return urgentB - urgentA;
        if (urgentA && urgentB && a.urgentUntil !== b.urgentUntil) return b.urgentUntil - a.urgentUntil;
        return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
      });

    if (!products.length) {
      grid.innerHTML = `
        <div class="empty">
          محصولی برای نمایش پیدا نشد.
        </div>
      `;
      renderPager(0);
      return;
    }

    const totalPages = Math.max(1, Math.ceil(products.length / state.perPage));
    if (state.page > totalPages) state.page = totalPages;
    if (state.page < 1) state.page = 1;

    const start = (state.page - 1) * state.perPage;
    const pageItems = products.slice(start, start + state.perPage);

    grid.innerHTML = pageItems
      .map((product, cardIndex) => {
        const isAvailable = product.stock === "in";
        const listImage = product.covers[0] || product.image || fallbackImage(product.name);
        const image = escapeHtml(listImage);
        const fallback = fallbackImage(product.name);

        return `
          <article class="card fade-wait" data-detail="${product.id}">
            <div class="media">
              <img
                src="${image}"
                alt="تصویر ${escapeHtml(product.name)} در فروشگاه دراپ شاپ"
                loading="${cardIndex < 6 ? "eager" : "lazy"}"
                decoding="async"
                data-fb="${fallback}" onerror="drupImgRetry(this)"
              >
              <span class="badge ${isAvailable ? "in" : "out"}">
                ${isAvailable ? "موجود" : "ناموجود"}
              </span>
              ${product.urgentUntil > Date.now() ? `<span class="urgent-flag" aria-label="فوری"><b>فوری</b></span>` : ""}
            </div>
            <div class="body">
              <div class="title-row">
                <h3>${escapeHtml(product.name)}</h3>
              </div>
              <div class="price">
                ${priceHtml(product)}
              </div>
              <p class="desc">${escapeHtml(product.desc)}</p>
              ${isSpecial(product) ? `<div class="sp-row"><span class="sp-badge">تخفیف ویژه٪</span></div>` : ""}
              <button
                class="btn primary full"
                type="button"
                data-order="${product.id}"
                ${isAvailable ? "" : "disabled"}
              >
                ${isAvailable ? "افزودن به سبد خرید+" : "فعلاً ناموجود"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    revealProductCards($$("#productGrid .card"));

    renderPager(totalPages);
  }

  /* Product cards appear together with their picture:
     1) a card's picture starts downloading/decoding when the card is still ~700px away;
     2) when the card scrolls into view it fades in only once its picture is ready (or after 2.5 s at most),
        so the card and the image come up in one luxurious fade. Only opacity/transform are animated. */
  // observers are kept per grid: revealing the cards of one grid (e.g. the all-products page) must never
  // disconnect the observers of another grid, otherwise its not-yet-revealed cards stay invisible
  const cardObservers = new WeakMap();

  function revealProductCards(cards) {
    if (!cards.length) return;
    const gridEl = cards[0].parentElement;
    const previous = gridEl && cardObservers.get(gridEl);
    if (previous) {
      previous.preload.disconnect();
      previous.reveal.disconnect();
      cardObservers.delete(gridEl);
    }
    let cardPreload = null;
    let cardReveal = null;

    const finish = (card) => {
      card.classList.remove("fade-wait", "fade-in");
      card.style.animationDelay = "";
    };
    const show = (card, delay) => {
      if (card.classList.contains("fade-in")) return;
      card.style.animationDelay = `${delay}ms`;
      card.classList.add("fade-in");
      card.addEventListener(
        "animationend",
        (event) => {
          if (event.target === card) finish(card);
        }
      );
      // safety: never leave a card in its hidden state
      setTimeout(() => finish(card), 2600 + delay);
    };

    if (!("IntersectionObserver" in window)) {
      cards.forEach((card) => finish(card));
      return;
    }

    const ready = new WeakMap();
    const prepare = (card) => {
      let promise = ready.get(card);
      if (promise) return promise;
      promise = new Promise((resolve) => {
        const img = card.querySelector(".media img");
        if (!img) {
          resolve();
          return;
        }
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        const decode = () => {
          if (typeof img.decode === "function") img.decode().then(done, done);
          else done();
        };
        if (img.loading === "lazy") img.loading = "eager";
        if (img.complete) decode();
        else {
          img.addEventListener("load", decode, { once: true });
          img.addEventListener("error", done, { once: true });
        }
        setTimeout(done, 900);
      });
      ready.set(card, promise);
      return promise;
    };

    cardPreload = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          prepare(entry.target);
          cardPreload.unobserve(entry.target);
        });
      },
      { rootMargin: "1500px 0px 1500px 0px" }
    );

    cardReveal = new IntersectionObserver(
      (entries) => {
        const batch = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
        batch.forEach((card, order) => {
          cardReveal.unobserve(card);
          prepare(card).then(() => requestAnimationFrame(() => show(card, Math.min(order, 6) * 70)));
        });
      },
      { threshold: 0.08 }
    );

    cards.forEach((card) => {
      cardPreload.observe(card);
      cardReveal.observe(card);
    });
    // warm up the rest of this page's pictures shortly after the first ones
    setTimeout(() => cards.forEach((card) => { if (card.isConnected && card.offsetParent) prepare(card); }), 1200);
    if (gridEl) cardObservers.set(gridEl, { preload: cardPreload, reveal: cardReveal });
  }

  function pagerItems(current, total) {
    if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1);
    if (current <= 3) return [1, 2, 3, "...", total];
    if (current >= total - 2) return [1, "...", total - 2, total - 1, total];
    return [1, "...", current - 1, current, current + 1, "...", total];
  }

  function renderPager(totalPages) {
    const pager = $("#productPager");
    if (!pager) return;

    if (!totalPages || totalPages <= 1) {
      pager.innerHTML = "";
      return;
    }

    const arrow = (dir) => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${dir === "prev" ? "M14.5 6.5 9 12l5.5 5.5" : "M9.5 6.5 15 12l-5.5 5.5"}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
    const buttons = [
      `<button class="page-btn nav" type="button" data-page="${state.page - 1}" ${state.page === 1 ? "disabled" : ""} aria-label="صفحه قبل">${arrow("prev")}</button>`,
      ...pagerItems(state.page, totalPages).map((item) =>
        item === "..."
          ? `<span class="page-btn dots" aria-hidden="true">...</span>`
          : `<button class="page-btn ${item === state.page ? "active" : ""}" type="button" data-page="${item}">${item}</button>`
      ),
      `<button class="page-btn nav" type="button" data-page="${state.page + 1}" ${state.page === totalPages ? "disabled" : ""} aria-label="صفحه بعد">${arrow("next")}</button>`,
    ];

    pager.innerHTML = `<div class="pager-in">${buttons.join("")}</div>`;
  }

  function goToStorePage(page) {
    const next = Number(page);
    if (!next || next === state.page) return;
    state.page = next;
    renderStore();
    $("#products")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  let priceMonitorRows = [];

  function renderPriceMonitorProducts(selected = "") {
    const select = $("#pmProduct");
    if (!select) return;
    const previous = selected || select.value;
    select.innerHTML = '<option value="">انتخاب محصول...</option>' + state.products
      .map((product) => `<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)} — کد ${escapeHtml(formatCode(product.code))}</option>`)
      .join("");
    if (previous) select.value = previous;
  }

  function resetPriceMonitorForm() {
    const form = $("#priceMonitorForm");
    if (!form) return;
    form.reset();
    $("#pmMonitorId").value = "";
    $("#pmSave").textContent = "ذخیره تنظیمات پایش";
  }

  function renderPriceMonitorList() {
    const host = $("#priceMonitorList");
    if (!host) return;
    if (!priceMonitorRows.length) {
      host.innerHTML = '<div class="pm-empty">هنوز محصولی برای پایش ثبت نشده است.</div>';
      return;
    }
    host.innerHTML = priceMonitorRows.map((row) => {
      const sources = [
        row.torob_url ? `<span class="pm-chip torob-chip">ترب · ${row.last_torob_price ? formatPrice(row.last_torob_price) + " تومان" : "در انتظار قیمت مبنا"}</span>` : "",
        row.basalam_url ? `<span class="pm-chip basalam-chip">باسلام · ${row.last_basalam_price ? formatPrice(row.last_basalam_price) + " تومان" : "در انتظار قیمت مبنا"}</span>` : ""
      ].filter(Boolean).join("");
      return `<article class="pm-row ${row.enabled ? "" : "is-disabled"}">
        <div class="pm-row-top"><div><strong>${escapeHtml(row.product_name || "محصول")}</strong><small>قیمت فروشگاه: ${formatPrice(row.store_price || 0)} تومان</small></div><span class="pm-status ${row.enabled ? "active" : "paused"}">${row.enabled ? "فعال" : "متوقف"}</span></div>
        <div class="pm-chips">${sources}</div>
        <div class="pm-row-actions"><button type="button" class="btn ghost tiny" data-pm-edit="${escapeHtml(row.id)}">ویرایش</button><button type="button" class="btn ${row.enabled ? "danger" : "primary"} tiny" data-pm-toggle="${escapeHtml(row.id)}" data-enabled="${row.enabled ? "1" : "0"}">${row.enabled ? "توقف پایش" : "فعال‌سازی"}</button></div>
      </article>`;
    }).join("");
  }

  async function loadPriceMonitors() {
    const host = $("#priceMonitorList");
    if (!host || !isAdminSession()) return;
    host.innerHTML = '<div class="pm-empty">در حال دریافت تنظیمات پایش...</div>';
    const { data, error } = await db.rpc("admin_list_price_monitors");
    if (error) {
      console.error("price monitor list failed", error);
      host.innerHTML = '<div class="pm-error">دریافت اطلاعات پایش انجام نشد. ابتدا migration مدیریت قیمت را در Supabase اجرا کن.</div>';
      return;
    }
    priceMonitorRows = Array.isArray(data) ? data : (Array.isArray(data?.monitors) ? data.monitors : []);
    renderPriceMonitorList();
  }

  async function savePriceMonitor(event) {
    event.preventDefault();
    if (!isAdminSession()) return showToast("برای مدیریت پایش قیمت وارد حساب مدیر شوید.", "error");
    const productId = $("#pmProduct").value;
    const torobUrl = $("#pmTorobEnabled").checked ? $("#pmTorobUrl").value.trim() : "";
    const basalamUrl = $("#pmBasalamEnabled").checked ? $("#pmBasalamUrl").value.trim() : "";
    if (!productId) return showToast("ابتدا محصول فروشگاه را انتخاب کن.", "error");
    if (!torobUrl && !basalamUrl) return showToast("حداقل یک مرجع ترب یا باسلام را فعال و لینک آن را وارد کن.", "error");
    if (torobUrl && !/^https:\/\/torob\.com\/p\/[0-9a-f-]{36}(?:\/|$)/i.test(torobUrl)) return showToast("لینک ترب معتبر نیست؛ لینک صفحه محصول ترب را وارد کن.", "error");
    if (basalamUrl && !/^https:\/\/basalam\.com\/[^\s]+\/product\/\d+(?:[/?#]|$)/i.test(basalamUrl)) return showToast("لینک باسلام معتبر نیست؛ لینک صفحه محصول باسلام را وارد کن.", "error");
    const button = $("#pmSave");
    button.disabled = true;
    button.textContent = "در حال ذخیره...";
    const { error } = await db.rpc("admin_upsert_price_monitor", {
      p_product_id: productId, p_torob_url: torobUrl || null, p_basalam_url: basalamUrl || null, p_enabled: true
    });
    button.disabled = false;
    button.textContent = "ذخیره تنظیمات پایش";
    if (error) {
      console.error("price monitor save failed", error);
      showToast(error.message?.includes("not authorized") ? "دسترسی مدیر تأیید نشد." : "ذخیره تنظیمات انجام نشد؛ migration مدیریت قیمت را بررسی کن.", "error");
      return;
    }
    resetPriceMonitorForm();
    await loadPriceMonitors();
    showToast("تنظیمات پایش قیمت ذخیره شد.", "success");
  }

  function editPriceMonitor(id) {
    const row = priceMonitorRows.find((item) => String(item.id) === String(id));
    if (!row) return;
    renderPriceMonitorProducts(row.product_id);
    $("#pmMonitorId").value = row.id;
    $("#pmProduct").value = row.product_id;
    $("#pmTorobEnabled").checked = Boolean(row.torob_url);
    $("#pmTorobUrl").value = row.torob_url || "";
    $("#pmBasalamEnabled").checked = Boolean(row.basalam_url);
    $("#pmBasalamUrl").value = row.basalam_url || "";
    $("#pmSave").textContent = "ذخیره تغییرات";
    const box = $("#priceMonitorBox");
    if (box?.classList.contains("collapsed")) box.querySelector("h3")?.click();
    box?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function togglePriceMonitor(id, enabled) {
    const row = priceMonitorRows.find((item) => String(item.id) === String(id));
    if (!row) return;
    const { error } = await db.rpc("admin_upsert_price_monitor", {
      p_product_id: row.product_id, p_torob_url: row.torob_url || null, p_basalam_url: row.basalam_url || null, p_enabled: !enabled
    });
    if (error) return showToast("تغییر وضعیت پایش انجام نشد.", "error");
    await loadPriceMonitors();
    showToast(enabled ? "پایش این محصول متوقف شد." : "پایش این محصول فعال شد.", "success");
  }

  function renderAdmin() {
    const list = $("#adminList");
    if (!state.session) {
      list.innerHTML = "";
      return;
    }
    renderHomeAdmin();
    renderPriceMonitorProducts();

    if (!state.products.length) {
      list.innerHTML = `
        <div class="empty">
          هنوز محصولی ثبت نشده است.
        </div>
      `;
      return;
    }

    list.innerHTML = state.products
      .map((product) => {
        const image = escapeHtml(product.image || fallbackImage(product.name));
        const urgentOn = product.urgentUntil > Date.now();
        const specialOn = isSpecial(product);
        return `
          <div class="item">
            <img src="${image}" alt="" loading="lazy" decoding="async">
            <div>
              <h4>${escapeHtml(product.name)}</h4>
              <small>
                کد ${formatCode(product.code)}
                · ${formatPrice(product.price)} تومان
                · ${product.stock === "in" ? "موجود" : "ناموجود"}
              </small>
              ${likeAdder(product)}
            </div>
            <div class="actions">
              <button class="btn ghost tiny" type="button" data-edit="${product.id}">ویرایش</button>
              <button class="btn urgent tiny${urgentOn ? " is-on" : ""}" type="button" data-urgent="${product.id}" aria-pressed="${urgentOn}" title="${urgentOn ? "فوری تا " + new Date(product.urgentUntil).toLocaleString("fa-IR") + " (برای لغو دوباره بزنید)" : "نمایش در اول لیست به مدت ۲۴ ساعت"}">${URGENT_ICON}<span>فوری</span></button>
              <button class="btn special-btn tiny${specialOn ? " is-on" : ""}" type="button" data-special="${product.id}" aria-pressed="${specialOn}" title="${specialOn ? "در بخش تخفیف ویژه نمایش داده می‌شود" : "افزودن به بخش تخفیف ویژه با قیمت و زمان دلخواه"}">${SPECIAL_ICON}<span>ویژه٪</span></button>
              <button class="btn danger tiny" type="button" data-delete="${product.id}">حذف</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function resetProductForm() {
    $("#productForm").reset();
    $("#editId").value = "";
    $("#formTitle").textContent = "افزودن محصول";
    $("#saveBtn").textContent = "ثبت محصول";
    const preview = $("#pPreview");
    preview.removeAttribute("src");
    preview.classList.add("hidden");
    state.formCovers = [];
    state.formImages = [];
    state.formVideos = [];
    state.pendingMedia = {};
    ["pFile", "pCoverFile", "pVideoFile"].forEach((id) => {
      if ($(`#${id}`)) $(`#${id}`).value = "";
    });
    const coverPreview = $("#pCoverPreview");
    const imagePreview = $("#pImagePreview");
    const videoPreview = $("#pVideoPreview");
    if (coverPreview) coverPreview.innerHTML = "";
    if (imagePreview) imagePreview.innerHTML = "";
    if (videoPreview) videoPreview.innerHTML = "";
  }

  function renderCoverPreview(urls = state.formCovers) {
    renderMediaPreview("#pCoverPreview", urls, false, "formCovers");
  }

  function renderMediaPreview(selector, urls = [], isVideo = false, listKey = "") {
    const box = $(selector);
    if (!box) return;
    box.innerHTML = urls
      .filter(Boolean)
      .map((url) => `
        <div class="media-thumb">
          ${
            isVideo
              ? `<video src="${escapeHtml(url)}" muted playsinline></video>`
              : `<img src="${escapeHtml(url)}" alt="">`
          }
          <button type="button" data-remove-media="${listKey}" data-url="${encodeURIComponent(url)}" aria-label="حذف">×</button>
        </div>
      `)
      .join("");
  }

  function setPreview(url) {
    const preview = $("#pPreview");
    if (!url) {
      preview.removeAttribute("src");
      preview.classList.add("hidden");
      return;
    }
    preview.src = url;
    preview.classList.remove("hidden");
  }

  function fillProductForm(product) {
    $("#editId").value = product.id;
    $("#pName").value = product.name;
    if ($("#pCategory")) $("#pCategory").value = product.category || "";
    $("#pPrice").value = product.price;
    if ($("#pSale")) $("#pSale").value = product.sale || "";
    if ($("#pFreeShip")) $("#pFreeShip").checked = !!product.freeShip;
    $("#pDesc").value = product.desc;
    $("#pSpecs").value = product.specs;
    $("#pImage").value = product.image || product.gallery?.[0] || "";
    $("#pCover").value = product.covers[0] || "";
    state.formCovers = [...(product.covers || [])];
    state.formImages = [...(product.gallery || [])];
    if (product.image && !state.formImages.includes(product.image) && product.image !== product.covers[0]) {
      state.formImages.unshift(product.image);
    }
    state.formVideos = [...(product.videos || [])].slice(0, 3);
    if ($("#pVideo")) $("#pVideo").value = "";
    renderCoverPreview();
    renderMediaPreview("#pImagePreview", state.formImages, false, "formImages");
    renderMediaPreview("#pVideoPreview", state.formVideos, true, "formVideos");
    $("#pStock").value = product.stock;
    $("#formTitle").textContent = "ویرایش محصول";
    $("#saveBtn").textContent = "ذخیره تغییرات";
    setPreview(product.image || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function productPath(product) {
    return `/products/${productSlug(product)}`;
  }

  function setMeta(selector, attr, value) {
    const tag = document.querySelector(selector);
    if (tag && value) tag.setAttribute(attr, value);
  }

  function applyProductSeo(product) {
    const origin = window.location.origin;
    const url = origin + productPath(product);
    const title = `${product.name} | دراپ شاپ`;
    const desc = String(product.desc || product.specs || product.name).replace(/\s+/g, " ").trim().slice(0, 160);
    const image = product.image || product.covers[0] || origin + "/assets/img/site-bg.jpg";
    document.title = title;
    setMeta('meta[name="description"]', "content", desc);
    setMeta("#canonicalUrl", "href", url);
    setMeta('meta[property="og:type"]', "content", "product");
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", desc);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:image"]', "content", image);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="twitter:description"]', "content", desc);
    setMeta('meta[name="twitter:image"]', "content", image);

    const data = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      url,
    };
    if (product.desc) data.description = product.desc;
    if (product.image || product.covers[0]) data.image = product.image || product.covers[0];
    if (product.code) data.sku = formatCode(product.code);
    if (product.price) {
      data.offers = {
        "@type": "Offer",
        price: String(product.price),
        priceCurrency: "IRR",
        availability:
          product.stock === "in"
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        url,
      };
    }
    let node = document.getElementById("productJsonLd");
    if (!node) {
      node = document.createElement("script");
      node.type = "application/ld+json";
      node.id = "productJsonLd";
      document.head.appendChild(node);
    }
    node.textContent = JSON.stringify(data);
  }

  function clearProductSeo() {
    document.title = "دراپ شاپ | خرید آنلاین گجت و محصولات منتخب";
    const node = document.getElementById("productJsonLd");
    if (node) node.remove();
    setMeta('meta[property="og:type"]', "content", "website");
  }

  function findProductFromLocation() {
    const params = new URLSearchParams(window.location.search);
    const byId = params.get("product");
    if (byId) {
      return state.products.find((item) => String(item.id) === String(byId));
    }
    const match = window.location.pathname.match(/\/products\/([^/]+)\/?$/);
    if (!match) return null;
    const slug = decodeURIComponent(match[1]);
    return state.products.find((item) => {
      const current = productSlug(item);
      return current === slug || String(item.code) === slug || String(item.id) === slug;
    });
  }

  function openProductDetail(product) {
    state.returnView =
      $("#productsPage") && !$("#productsPage").classList.contains("hidden") ? "products" : "";
    state.returnScroll = window.scrollY;
    state.returnPage = state.page;
    state.returnSearch = $("#publicSearch")?.value || "";
    const path = productPath(product);
    if (window.location.pathname !== path) {
      history.pushState({ page: "product", id: product.id }, "", path);
    }
    showProductPage(product);
  }

  function setStorefrontVisible(show) {
    $("main.storefront")?.classList.toggle("hidden", !show);
    $("footer.storefront")?.classList.toggle("hidden", !show);
    $("#productPage")?.classList.add("hidden");
    $("#reviewsPage")?.classList.add("hidden");
    $("#accountPage")?.classList.add("hidden");
    $("#productsPage")?.classList.add("hidden");
    $("#infoPage")?.classList.add("hidden");
    $("#customersPage")?.classList.add("hidden");
    $("#aiPage")?.classList.add("hidden");
    $("#ordersPage")?.classList.add("hidden");
    $("#orderDetailPage")?.classList.add("hidden");
    $("#signupPage")?.classList.add("hidden");
    $("#orderPage")?.classList.add("hidden");
    $("#userOrdersPage")?.classList.add("hidden");
    $("#cartPage")?.classList.add("hidden");
    syncFloatCartVisibility();
  }

  function showReviewsPage() {
    setStorefrontVisible(false);
    $("#reviewsPage")?.classList.remove("hidden");
    renderReviews();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function closeProductPage() {
    const stage = $("#galleryStage");
    const video = stage?.querySelector("video");
    if (video) {
      video.pause();
      video.removeAttribute("src");
    }
    $("#productPage")?.classList.add("hidden");
    $("main.storefront")?.classList.remove("hidden");
    $("footer.storefront")?.classList.remove("hidden");
    clearProductSeo();
  }

  function productGalleryItems(product) {
    const cover = product.covers[0] || "";
    const images = [...(product.gallery || []), product.image].filter(
      (url, index, list) => url && url !== cover && list.indexOf(url) === index
    );
    const videos = (product.videos || []).slice(0, 3);
    const items = [
      ...images.map((src) => ({ type: "image", src })),
      ...videos.map((src) => ({ type: "video", src })),
    ];
    if (!items.length) items.push({ type: "image", src: fallbackImage(product.name) });
    return items;
  }

  const galleryCache = new Map();

  // the other pictures of the open product are fetched in advance, so switching between them is instant
  function preloadGallery() {
    state.gallery.forEach((entry) => {
      if (entry.type !== "image" || galleryCache.has(entry.src)) return;
      const img = new Image();
      img.decoding = "async";
      img.onerror = () => galleryCache.delete(entry.src);
      img.src = entry.src;
      galleryCache.set(entry.src, img);
      if (galleryCache.size > 24) galleryCache.delete(galleryCache.keys().next().value);
    });
  }

  function renderGallery() {
    const item = state.gallery[state.galleryIndex];
    const stage = $("#galleryStage");
    if (!item || !stage) return;
    const src = escapeHtml(item.src);
    stage.innerHTML =
      item.type === "video"
        ? `<video src="${src}" controls playsinline preload="metadata"></video>`
        : `<img src="${src}" alt="${escapeHtml(state.galleryAlt || "تصویر محصول دراپ شاپ")}" fetchpriority="high" decoding="async" data-fb="${escapeHtml(fallbackImage(state.galleryAlt || ""))}" onerror="drupImgRetry(this)">`;
    stage.classList.toggle("is-loading", item.type !== "video");
    const shown = stage.querySelector("img");
    if (shown) {
      const ready = () => stage.classList.remove("is-loading");
      if (shown.complete && shown.naturalWidth) ready();
      else shown.addEventListener("load", ready, { once: true });
    }
    preloadGallery();
    $$("#galleryDots button").forEach((dot, index) => {
      dot.classList.toggle("active", index === state.galleryIndex);
    });
  }


  function currentUser() {
    try {
      if (localStorage.getItem("drup-shop-authenticated") !== "1") {
        localStorage.removeItem("drup-shop-user");
        return null;
      }
      const user = JSON.parse(localStorage.getItem("drup-shop-user") || "null");
      if (!user) return null;
      // Never retain legacy password hashes in browser storage.
      delete user.password_hash;
      delete user.password_salt;
      localStorage.setItem("drup-shop-user", JSON.stringify(user));
      return user;
    } catch {
      localStorage.removeItem("drup-shop-user");
      return null;
    }
  }

  function isRegistered() {
    return Boolean(currentUser()?.phone);
  }

  // The admin panel and the customer account share ONE Supabase browser session. Signing in to the admin
  // panel replaces the customer's session and signing out of it deletes it, which made "my orders" fail with
  // "session expired". So the customer's tokens are kept in a separate key and restored afterwards.
  const CUSTOMER_SESSION_KEY = "drup-customer-session";
  let restoringCustomerSession = null;

  function rememberCustomerSession(session) {
    try {
      if (session?.access_token && session?.refresh_token) {
        localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        }));
      }
    } catch {}
  }

  function forgetCustomerSession() {
    try { localStorage.removeItem(CUSTOMER_SESSION_KEY); } catch {}
  }

  function restoreCustomerSession() {
    if (restoringCustomerSession) return restoringCustomerSession;
    restoringCustomerSession = (async () => {
      try {
        if (!isRegistered()) return false;
        let saved = null;
        try { saved = JSON.parse(localStorage.getItem(CUSTOMER_SESSION_KEY) || "null"); } catch {}
        if (!saved?.access_token || !saved?.refresh_token) return false;
        const { data, error } = await db.auth.setSession(saved);
        if (error || !data?.session) {
          forgetCustomerSession();
          return false;
        }
        return true;
      } catch (err) {
        console.error("customer session restore failed", err);
        return false;
      } finally {
        restoringCustomerSession = null;
      }
    })();
    return restoringCustomerSession;
  }

  function syncFloatCartVisibility() {
    const floatCart = $("#floatCart");
    if (!floatCart) return;
    const cartPageVisible = Boolean(
      $("#cartPage") && !$("#cartPage").classList.contains("hidden")
    );
    floatCart.classList.toggle("hidden", !isRegistered() || cartPageVisible);
  }

  function updateAuthUI() {
    const user = currentUser();
    const signupBtn = $("#signupOpen");
    const ordersBtn = $("#userOrdersNav");
    syncFloatCartVisibility();
    if (user && user.name) {
      if (signupBtn) signupBtn.classList.add("hidden");
      if (ordersBtn) ordersBtn.classList.remove("hidden");
      $("#signupFloat")?.classList.add("hidden");
    } else {
      if (signupBtn) signupBtn.classList.remove("hidden");
      if (ordersBtn) ordersBtn.classList.add("hidden");
      syncFloatCartVisibility();
    }
  }

  function savedOrderQty(code) {
    try {
      return JSON.parse(localStorage.getItem("drup-order-qty") || "{}")[String(code)] || "";
    } catch {
      return "";
    }
  }

  function unitPrice(product) {
    const price = Number(product.price) || 0;
    const sale = Number(product.sale) || 0;
    return sale > 0 && sale !== price ? Math.min(price, sale) : price;
  }

  function getCart() {
    try { return JSON.parse(localStorage.getItem("drup-cart") || "[]"); } catch { return []; }
  }
  function saveCart(cart) {
    localStorage.setItem("drup-cart", JSON.stringify(cart));
    updateCartBadge();
  }
  // Guests cannot add to the cart: every add/quantity path goes through this check.
  const CART_LOGIN_MESSAGE = "برای افزودن محصول به سبد خرید، ابتدا ثبت‌نام کنید یا وارد حساب شوید.";
  let openAuthPage = null;
  function requireRegistrationForCart(product) {
    state.pendingCartProduct = product && product.id != null ? { id: product.id, ts: Date.now() } : null;
    showToast(CART_LOGIN_MESSAGE, "error", 4500);
    $("#cartPage")?.classList.add("hidden");
    if (typeof openAuthPage === "function") openAuthPage();
    else $("#signupOpen")?.click();
  }
  function addPendingCartProduct() {
    const pending = state.pendingCartProduct;
    state.pendingCartProduct = null;
    if (!pending || Date.now() - pending.ts > 30 * 60 * 1000 || !isRegistered()) return;
    const product = state.products.find((item) => String(item.id) === String(pending.id));
    if (product) addToCart(product);
  }
  function addToCart(product, qty = 1) {
    if (!isRegistered()) {
      requireRegistrationForCart(product);
      return false;
    }
    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id);
    if (existing) existing.qty = Math.min(99, existing.qty + qty);
    else cart.push({ id: product.id, code: product.code, name: product.name, price: unitPrice(product), image: product.image || "", qty });
    saveCart(cart);
    showToast("به سبد خرید اضافه شد ✓", "success");
    return true;
  }
  function updateCartBadge() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const badge = $("#floatCartBadge");
    if (badge) {
      badge.textContent = count;
      badge.classList.toggle("hidden", count === 0);
    }
  }
  function showCartPage() {
    if (!isRegistered()) {
      requireRegistrationForCart(null);
      return;
    }
    setStorefrontVisible(false);
    $("#productPage")?.classList.add("hidden");
    $("#orderPage")?.classList.add("hidden");
    $("#signupPage")?.classList.add("hidden");
    $("#userOrdersPage")?.classList.add("hidden");
    $("#cartPage")?.classList.remove("hidden");
    syncFloatCartVisibility();
    renderCart();
    history.pushState({ page: "cart" }, "", "/?view=cart");
  }
  function cartCover(item) {
    const found = state.products.find((product) => String(product.id) === String(item.id));
    return (found && (found.covers[0] || found.image)) || item.image || fallbackImage(item.name);
  }

  function renderCart() {
    const cart = getCart();
    const list = $("#cartList");
    if (!list) return;
    if (!cart.length) {
      list.innerHTML = `<div class="empty">سبد خرید خالی است.</div>`;
      if ($("#cartTotal")) $("#cartTotal").textContent = "۰ تومان";
      return;
    }
    list.innerHTML = cart.map((item) => `
      <article class="cart-item">
        <img src="${escapeHtml(cartCover(item))}" alt="" loading="lazy" decoding="async">
        <div class="cart-item-info">
          <div class="cart-item-heading">
            <b>${escapeHtml(item.name)}</b>
            <div class="cart-item-actions">
              <div class="lux-qty">
                <button type="button" data-cart-minus="${item.id}" aria-label="کاهش تعداد">−</button>
                <input type="number" value="${item.qty}" min="1" max="99" data-cart-qty="${item.id}" aria-label="تعداد محصول">
                <button type="button" data-cart-plus="${item.id}" aria-label="افزایش تعداد">+</button>
              </div>
              <button class="btn danger cart-item-remove" type="button" data-cart-remove="${item.id}">حذف</button>
            </div>
          </div>
          <small>کد: ${escapeHtml(formatCode(item.code))}</small>
          <span class="cart-item-price">${formatPrice(item.price)} تومان</span>
        </div>
      </article>
    `).join("");
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    if ($("#cartTotal")) $("#cartTotal").textContent = formatPrice(total) + " تومان";
  }

  function openOrderWindow(product) {
    state.pendingOrderProduct = product;
    state.orderQty = 1;
    showOrderPage(product);
  }

  function showOrderPage(product) {
    if (!product) return;
    setStorefrontVisible(false);
    $("#productPage")?.classList.add("hidden");
    $("#signupPage")?.classList.add("hidden");
    $("#userOrdersPage")?.classList.add("hidden");
    $("#orderPage")?.classList.remove("hidden");
    const cart = getCart();
    const cartTotal = cart.reduce((sum, item) => {
      const p = state.products.find((x) => x.id === item.id);
      const price = p ? unitPrice(p) : (Number(item.price) || 0);
      return sum + price * item.qty;
    }, 0);
    const cartItemsEl = $("#orderCartItems");
    if (cartItemsEl && cart.length) {
      cartItemsEl.innerHTML = cart.map((item) => {
        const p = state.products.find((x) => x.id === item.id);
        const price = p ? unitPrice(p) : (Number(item.price) || 0);
        return `<div class="order-cart-row"><span>${escapeHtml(item.name)}</span><small>کد: ${escapeHtml(formatCode(item.code))}</small><b>${formatPrice(price * item.qty)} تومان</b></div>`;
      }).join("");
    } else if (cartItemsEl) {
      cartItemsEl.innerHTML = `<div class="order-cart-row"><span>${escapeHtml(product.name || "")}</span><small>کد: ${escapeHtml(formatCode(product.code))}</small><b>${formatPrice(unitPrice(product))} تومان</b></div>`;
    }
    if ($("#orderTotalPrice")) $("#orderTotalPrice").textContent = formatPrice(cartTotal || unitPrice(product)) + " تومان";
    const pay = state.pay || {};
    $("#orderPayCard").textContent = formatCardNumber(pay.cardNumber || "");
    $("#orderPayHolder").textContent = pay.cardHolder || "";
    $("#addressChoice")?.classList.remove("hidden");
    $("#orderForm")?.setAttribute("hidden", "");
    $("#orderForm")?.reset();
    $("#orderReceiptPreview")?.classList.add("hidden");
    $("#orderLat").value = "";
    $("#orderLng").value = "";
    updateOrderTotal(product);
    history.pushState({ page: "order" }, "", `/?view=order&product=${encodeURIComponent(product.id || product.code)}`);
    window.scrollTo({ top: 0, behavior: "instant" });
    setTimeout(() => initOrderMap(), 100);
  }

  function chartBuckets(range) {
    const now = new Date();
    if (range === "year") {
      const labels = ["ف", "اُ", "خ", "ت", "م", "ش", "مه", "آ", "آذ", "د", "ب", "اس"];
      const fmt = new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric" });
      const partsOf = (date) => Object.fromEntries(fmt.formatToParts(date).map((part) => [part.type, Number(part.value)]));
      const py = partsOf(now).year;
      const cursor = new Date(now.getFullYear() - 1, 2, 1);
      let farvardin = cursor;
      for (let i = 0; i < 420; i++) {
        const date = new Date(cursor);
        date.setDate(cursor.getDate() + i);
        const parts = partsOf(date);
        if (parts.year === py && parts.month === 1 && parts.day === 1) {
          farvardin = date;
          break;
        }
      }
      const buckets = [];
      let start = new Date(farvardin);
      for (let month = 1; month <= 12; month++) {
        let end = new Date(start);
        end.setDate(end.getDate() + 31);
        for (let i = 28; i <= 32; i++) {
          const date = new Date(start);
          date.setDate(start.getDate() + i);
          const parts = partsOf(date);
          if (parts.month !== month || parts.year !== py) {
            end = date;
            break;
          }
        }
        buckets.push({ label: labels[month - 1], start: new Date(start), end });
        start = end;
      }
      return buckets;
    }
    if (range === "month") {
      return Array.from({ length: 4 }, (_, index) => {
        const end = new Date(now);
        end.setHours(0, 0, 0, 0);
        end.setDate(end.getDate() - (3 - index) * 7);
        const start = new Date(end);
        start.setDate(start.getDate() - 7);
        return { label: `هفته ${index + 1}`, start, end };
      });
    }
    const names = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
    const startDay = new Date(now);
    startDay.setHours(0, 0, 0, 0);
    startDay.setDate(startDay.getDate() - ((startDay.getDay() + 1) % 7));
    return names.map((label, index) => {
      const start = new Date(startDay);
      start.setDate(startDay.getDate() + index);
      const end = new Date(start);
      end.setDate(start.getDate() + 1);
      return { label, start, end };
    });
  }

  // ---- Luxury line charts: week / month / year, pinch-zoom, drag-pan, tap tooltip ----
  function lcSmooth(pts, lo, hi) {
    if (pts.length < 2) return "";
    const clamp = (y) => Math.max(lo, Math.min(hi, y));
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = clamp(p1[1] + (p2[1] - p0[1]) / 6);
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = clamp(p2[1] - (p3[1] - p1[1]) / 6);
      d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }

  function drawLuxChart(box, key, title, buckets, counts, legendText, accent) {
    state.chartZoom = state.chartZoom || {};
    const range = (key === "order" ? state.orderRange : state.userRange) || "week";
    const seg = [["week", "هفته"], ["month", "ماه"], ["year", "سال"]]
      .map(([value, label]) => `<button type="button" class="${value === range ? "active" : ""}" data-${key}-range="${value}">${label}</button>`)
      .join("");
    box.innerHTML = `<div class="stat-card lux-chart" style="--lc:${accent}"><div class="stat-card-header"><div class="stat-card-title">${title}</div><div class="lc-seg" role="group" aria-label="بازهٔ زمانی">${seg}</div></div><div class="lc-kpi">${escapeHtml(legendText)}</div><div class="lc-scroll"></div><div class="lc-foot"><div class="lc-zoom" role="group" aria-label="زوم نمودار"><button type="button" data-lcz="out" aria-label="کوچک‌نمایی">−</button><span class="lc-zval"></span><button type="button" data-lcz="in" aria-label="بزرگ‌نمایی">+</button><button type="button" data-lcz="reset">بازنشانی</button></div><span class="lc-hint">برای زوم، با دو انگشت بکشید</span></div></div>`;
    const card = $(".lux-chart", box);
    const sc = $(".lc-scroll", card);
    const view = { n: 0, padL: 0, span: 0, show: null, hide: null };
    const fa = new Intl.NumberFormat("fa-IR");

    function paint(animate, scrollMode) {
      const zoom = state.chartZoom[key] || 1;
      const n = buckets.length, padL = 36, padR = 20, top = 22, bottom = 34, H = 230, base = H - bottom;
      const colW = { week: 58, month: 86, year: 54 }[range] || 58;
      const avail = sc.clientWidth || 320;
      const W = Math.max(avail, Math.round(padL + padR + (n - 1) * colW * zoom + 30));
      const span = n > 1 ? (W - padL - padR) / (n - 1) : 0;
      const max = Math.max(4, Math.ceil(Math.max(1, ...counts) / 4) * 4);
      const xAt = (i) => (n === 1 ? padL + (W - padL - padR) / 2 : padL + i * span);
      const yAt = (v) => base - (v / max) * (base - top);
      const pts = counts.map((v, i) => [xAt(i), yAt(v)]);
      const grid = [0, 1, 2, 3, 4].map((i) => {
        const y = base - (i * (base - top)) / 4;
        return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(160,195,245,.10)" ${i ? 'stroke-dasharray="3 6"' : ""}></line><text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#7f93b3" font-size="10.5">${fa.format(Math.round((max * i) / 4))}</text>`;
      }).join("");
      const labels = buckets.map((b, i) => `<text x="${xAt(i).toFixed(1)}" y="${base + 22}" text-anchor="middle" fill="#9fb2ce" font-size="10.5">${escapeHtml(b.label)}</text>`).join("");
      const dots = pts.map((q, i) => `<g class="lc-dot" style="--d:${Math.min(i, 20)}"><circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="7" fill="${accent}" opacity=".16"></circle><circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4" fill="#0a1020" stroke="${accent}" stroke-width="2.2"></circle></g>`).join("");
      const line = n > 1
        ? `<path class="lc-area" d="${lcSmooth(pts, top - 6, base)} L${pts[n - 1][0].toFixed(1)} ${base} L${pts[0][0].toFixed(1)} ${base} Z" fill="url(#lcA-${key})"></path><path class="lc-line" pathLength="1" d="${lcSmooth(pts, top - 6, base)}" stroke="url(#lcL-${key})"></path>`
        : "";
      card.classList.toggle("lc-static", !animate);
      $(".lc-zval", card).textContent = `${fa.format(Math.round(zoom * 100))}٪`;
      sc.innerHTML = `<svg class="lc-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="نمودار ${title}"><defs><linearGradient id="lcA-${key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${accent}" stop-opacity=".30"></stop><stop offset="1" stop-color="${accent}" stop-opacity="0"></stop></linearGradient><linearGradient id="lcL-${key}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfe0ff"></stop><stop offset="1" stop-color="${accent}"></stop></linearGradient></defs>${grid}${line}<line class="lc-guide" x1="0" y1="${top - 8}" x2="0" y2="${base}"></line>${dots}${labels}</svg><div class="lc-tip" role="status"></div>`;
      const tip = $(".lc-tip", sc), guide = $(".lc-guide", sc);
      view.n = n; view.padL = padL; view.span = span;
      view.show = (i) => {
        const x = xAt(i);
        tip.innerHTML = `<strong>${escapeHtml(buckets[i].label)}</strong><span>${fa.format(counts[i])}</span>`;
        const w = tip.offsetWidth || 90;
        tip.style.left = `${Math.max(4, Math.min(x - w / 2, W - w - 4))}px`;
        guide.setAttribute("x1", x); guide.setAttribute("x2", x); guide.style.opacity = 1;
        tip.classList.add("is-on");
      };
      view.hide = () => { tip.classList.remove("is-on"); guide.style.opacity = 0; };
      if (scrollMode === "latest") sc.scrollLeft = sc.scrollWidth;
      else if (scrollMode && typeof scrollMode === "object") sc.scrollLeft = Math.max(0, scrollMode.ratio * sc.scrollWidth - scrollMode.mid);
    }

    function setZoom(z, mid) {
      const m = mid == null ? sc.clientWidth / 2 : mid;
      const ratio = sc.scrollWidth ? (sc.scrollLeft + m) / sc.scrollWidth : 1;
      state.chartZoom[key] = Math.max(0.5, Math.min(8, z));
      paint(false, { mid: m, ratio });
    }

    // buttons
    $$("[data-lcz]", card).forEach((btn) => btn.addEventListener("click", () => {
      const z = state.chartZoom[key] || 1;
      if (btn.dataset.lcz === "reset") setZoom(1);
      else setZoom(z * (btn.dataset.lcz === "in" ? 1.35 : 1 / 1.35));
    }));
    // gestures: pinch (two fingers), drag to pan, tap for tooltip, Ctrl+wheel
    const pointers = new Map();
    let pinch = null, pan = null, tap = null, raf = 0;
    const localX = (e) => e.clientX - sc.getBoundingClientRect().left;
    const nearest = (e) => {
      if (!view.n) return -1;
      const x = localX(e) + sc.scrollLeft;
      return view.n === 1 ? 0 : Math.max(0, Math.min(view.n - 1, Math.round((x - view.padL) / (view.span || 1))));
    };
    sc.addEventListener("wheel", (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      setZoom((state.chartZoom[key] || 1) * (e.deltaY < 0 ? 1.12 : 1 / 1.12), localX(e));
    }, { passive: false });
    sc.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [p, q] = [...pointers.values()];
        pinch = { d: Math.hypot(p.x - q.x, p.y - q.y) || 1, z: state.chartZoom[key] || 1 };
        pan = null; tap = null;
      } else if (pointers.size === 1) {
        pan = { x: e.clientX, left: sc.scrollLeft };
        tap = { x: e.clientX, y: e.clientY, t: Date.now() };
      }
    });
    sc.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) {
        if (e.pointerType === "mouse") { const i = nearest(e); if (i >= 0 && view.show) view.show(i); }
        return;
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2 && pinch) {
        const [p, q] = [...pointers.values()];
        const d = Math.hypot(p.x - q.x, p.y - q.y) || 1;
        const mid = (p.x + q.x) / 2 - sc.getBoundingClientRect().left;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => { if (pinch) setZoom(pinch.z * d / pinch.d, mid); });
      } else if (pointers.size === 1 && pan) {
        const dx = e.clientX - pan.x;
        if (tap && Math.abs(dx) > 6) tap = null;
        sc.scrollLeft = pan.left - dx;
      }
    });
    const endPointer = (e) => {
      if (!pointers.has(e.pointerId)) return;
      const wasTap = e.type === "pointerup" && tap && pointers.size === 1 &&
        Math.abs(e.clientX - tap.x) < 6 && Math.abs(e.clientY - tap.y) < 6 && Date.now() - tap.t < 450;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (pointers.size === 1) { const [p] = [...pointers.values()]; pan = { x: p.x, left: sc.scrollLeft }; tap = null; }
      else if (!pointers.size) pan = null;
      if (wasTap) { const i = nearest(e); if (i >= 0 && view.show) view.show(i); }
    };
    sc.addEventListener("pointerup", endPointer);
    sc.addEventListener("pointercancel", endPointer);
    sc.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && view.hide) view.hide(); });

    paint(true, "latest");
  }

  function renderOrderChart() {
    const range = state.orderRange || "week";
    const buckets = chartBuckets(range);
    const counts = buckets.map((bucket) => (state.orderGroups || []).filter((row) => {
      const time = new Date(row.createdAtRaw || row.created_at || 0).getTime();
      return Number.isFinite(time) && time >= bucket.start.getTime() && time < bucket.end.getTime();
    }).length);
    const box = $("#orderChart");
    if (box) drawLuxChart(box, "order", "سفارش‌ها", buckets, counts, `مجموع این بازه: ${counts.reduce((a, b) => a + b, 0)}`, "#3b9bff");
  }
  function renderCustomerChart() {
    const range = state.userRange || "week";
    const buckets = chartBuckets(range);
    const counts = buckets.map((bucket) => state.customers.filter((row) => {
      const time = new Date(row.created_at || 0).getTime();
      return time >= bucket.start.getTime() && time < bucket.end.getTime();
    }).length);
    const box = $("#customerChart");
    if (box) drawLuxChart(box, "user", "کاربران", buckets, counts, `کاربران جدید: ${counts.reduce((a, b) => a + b, 0)} | همه کاربران: ${state.customers.length}`, "#22d3ee");
  }

  const VOTER_KEY = "drup-shop-voter";
  const LIKED_KEY = "drup-shop-liked";
  const LIKES_LOCAL_KEY = "drup-shop-like-counts";

  function voterId() {
    let id = "";
    try {
      id = localStorage.getItem(VOTER_KEY) || "";
    } catch {}
    if (!id) {
      id = window.crypto?.randomUUID ? crypto.randomUUID() : `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
      try {
        localStorage.setItem(VOTER_KEY, id);
      } catch {}
    }
    return id;
  }

  function likedSet() {
    try {
      return new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || "[]"));
    } catch {
      return new Set();
    }
  }

  function saveLiked(set) {
    try {
      localStorage.setItem(LIKED_KEY, JSON.stringify([...set]));
    } catch {}
  }

  function realLikes(productId) {
    return Number(state.likes[productId]) || 0;
  }

  // visitors' likes + the amount added by the admin
  function likeCount(productId) {
    const added = state.products.find((item) => String(item.id) === String(productId))?.likeBoost || 0;
    return realLikes(productId) + added;
  }

  function renderLikeBox(productId) {
    const button = $("#likeBtn");
    if (!button || String(button.dataset.like) !== String(productId)) return;
    const liked = likedSet().has(productId);
    const count = likeCount(productId);
    // the button shows the count without this visitor's like and the count with it, and slides between them
    const withoutMine = liked ? Math.max(0, count - 1) : count;
    button.classList.toggle("liked", liked);
    button.setAttribute("aria-pressed", String(liked));
    const sr = $("#likeSr");
    if (sr) sr.textContent = count.toLocaleString("en-US");
    const one = $("#likeCountOne");
    const two = $("#likeCountTwo");
    if (one) one.textContent = withoutMine.toLocaleString("en-US");
    if (two) two.textContent = (withoutMine + 1).toLocaleString("en-US");
  }

  let likeLock = false;


  async function loadLikes() {
    try {
      state.likes = JSON.parse(localStorage.getItem(LIKES_LOCAL_KEY) || "{}") || {};
    } catch {
      state.likes = {};
    }
    const { data, error } = await db.rpc("get_product_like_counts");
    if (error) {
      state.likesRemote = false;
      return;
    }
    state.likesRemote = true;
    state.likes = {};
    (data || []).forEach((row) => {
      state.likes[row.product_id] = Number(row.total) || 0;
    });
    const open = $("#likeBtn")?.dataset.like;
    if (open) renderLikeBox(open);
    renderAdmin();
  }

  async function toggleLike(productId) {
    if (likeLock) return;
    likeLock = true;
    setTimeout(() => {
      likeLock = false;
    }, 450);
    const set = likedSet();
    const was = set.has(productId);
    if (was) set.delete(productId);
    else set.add(productId);
    saveLiked(set);
    state.likes[productId] = Math.max(0, realLikes(productId) + (was ? -1 : 1));
    renderLikeBox(productId);
    const { data, error } = await db.rpc("toggle_product_like", { p_product: productId, p_voter: voterId() });
    if (error) {
      state.likesRemote = false;
      try {
        localStorage.setItem(LIKES_LOCAL_KEY, JSON.stringify(state.likes));
      } catch {}
      return;
    }
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return;
    state.likesRemote = true;
    state.likes[productId] = Number(row.total) || 0;
    const synced = likedSet();
    if (row.liked) synced.add(productId);
    else synced.delete(productId);
    saveLiked(synced);
    renderLikeBox(productId);
    if ($("#adminShell")?.classList.contains("open")) renderAdmin();
  }

  function showProductPage(product) {
    const isAvailable = product.stock === "in";
    state.gallery = productGalleryItems(product);
    state.galleryIndex = 0;
    state.galleryAlt = `تصویر ${product.name} در فروشگاه دراپ شاپ`;
    applyProductSeo(product);

    $("main.storefront")?.classList.add("hidden");
    $("footer.storefront")?.classList.add("hidden");
    $("#productPage")?.classList.remove("hidden");
    syncFloatCartVisibility();

    $("#pageName").textContent = product.name;
    const likeButton = $("#likeBtn");
    if (likeButton) {
      likeButton.dataset.like = product.id;
      renderLikeBox(product.id);
      loadLikes();
    }
    const cat = $("#pageCategory");
    if (cat) {
      cat.innerHTML = product.category
        ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7a1 1 0 0 1 .7.3l7.3 7.3a1.5 1.5 0 0 1 0 2.1l-6.2 6.2a1.5 1.5 0 0 1-2.1 0L3.8 12.9a1 1 0 0 1-.3-.7z"/><circle cx="8.2" cy="8.2" r="1.4"/></svg><span>${escapeHtml(product.category)}</span>`
        : "";
      cat.classList.toggle("hidden", !product.category);
    }
    {
      const nowPrice = Number(product.price) || 0;
      const salePrice = Number(product.sale) || 0;
      if (salePrice > 0 && salePrice !== nowPrice) {
        const pay = Math.min(nowPrice, salePrice);
        const old = Math.max(nowPrice, salePrice);
        const pct = discountPercent(old, pay);
        $("#pagePrice").innerHTML = `<div class="pp-now"><b>${formatPrice(pay)}</b><small>تومان</small></div><div class="pp-old-row"><s class="pp-old">${formatPrice(old)} تومان</s><span class="pp-off">${toFaDigits(String(pct))}٪ تخفیف</span></div>`;
      } else {
        $("#pagePrice").innerHTML = `<div class="pp-now"><b>${formatPrice(nowPrice)}</b><small>تومان</small></div>`;
      }
    }
    $("#pageFree")?.classList.toggle("hidden", !product.freeShip);
    $("#pageCodeRow")?.classList.toggle("hidden", !product.code);
    if ($("#pageCode")) $("#pageCode").textContent = formatCode(product.code);
    if ($("#pageCopy")) {
      $("#pageCopy").dataset.code = formatCode(product.code);
      $("#pageCopy").classList.remove("copied");
    }
    $("#pageDesc").textContent = product.desc || "";
    $("#pageSpecs").textContent = product.specs || "";
    state.orderQty = 1;
    const qtyValue = $("#qtyValue");
    if (qtyValue) qtyValue.textContent = "1";
    const stock = $("#pageStock");
    stock.className = `badge ${isAvailable ? "in" : "out"}`;
    stock.textContent = isAvailable ? "موجود" : "ناموجود";
    const orderBtn = $("#pageOrder");
    orderBtn.dataset.order = product.id;
    orderBtn.disabled = !isAvailable;
    orderBtn.textContent = isAvailable ? "افزودن به سبد خرید+" : "فعلاً ناموجود";

    $("#galleryDots").innerHTML = state.gallery
      .map((_, index) => `<button type="button" data-gallery="${index}"></button>`)
      .join("");
    renderGallery();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const DEFAULT_REVIEWS = [
    { id: "r1", name: "سارا محمدی", text: "سفارش سریع رسید و کیفیت محصول دقیقاً مطابق عکس بود.", rate: 5 },
    { id: "r2", name: "علی رضایی", text: "پشتیبانی خوب بود و کد محصول را راحت از سایت برداشتم.", rate: 5 },
    { id: "r3", name: "نگار احمدی", text: "بسته‌بندی مرتب بود. خرید بعدی را هم از دراپ شاپ می‌گیرم.", rate: 4 },
    { id: "r4", name: "حسین کاظمی", text: "قیمت شفاف بود و بدون سبد خرید پیچیده سفارش دادم.", rate: 5 },
  ];

  function renderReviews() {
    const grid = $("#reviewGrid");
    const adminList = $("#reviewAdminList");
    if (grid) {
      grid.innerHTML = state.reviews
        .map(
          (item) => `
            <article class="review-card">
              <strong>${escapeHtml(item.name)}</strong>
              <div class="stars">${"★".repeat(Number(item.rate) || 5)}${"☆".repeat(Math.max(0, 5 - (Number(item.rate) || 5)))}</div>
              <p>${escapeHtml(item.text)}</p>
            </article>
          `
        )
        .join("");
    }
    if (adminList && state.session) {
      adminList.innerHTML = state.reviews
        .map(
          (item) => `
            <div class="item">
              <div></div>
              <div>
                <h4>${escapeHtml(item.name)}</h4>
                <small>${escapeHtml(item.text)}</small>
              </div>
              <div class="actions">
                <button class="btn ghost tiny" type="button" data-review-edit="${item.id}">ویرایش</button>
                <button class="btn danger tiny" type="button" data-review-delete="${item.id}">حذف</button>
              </div>
            </div>
          `
        )
        .join("");
    }
  }

  async function loadReviews() {
    try {
      const local = JSON.parse(localStorage.getItem("drup-shop-reviews") || "null");
      state.reviews = Array.isArray(local) && local.length ? local : DEFAULT_REVIEWS;
    } catch {
      state.reviews = DEFAULT_REVIEWS;
    }
    const { data } = await db.from("shop_reviews").select("*").order("id", { ascending: true });
    if (data?.length) {
      state.reviews = data.map((row) => ({
        id: String(row.id),
        name: row.name,
        text: row.text,
        rate: Number(row.rate) || 5,
      }));
    }
    renderReviews();
  }

  function resetReviewForm() {
    $("#reviewForm")?.reset();
    if ($("#reviewId")) $("#reviewId").value = "";
  }

  async function addReview(name, text, rate, id = "") {
    const reviewId = id || `r${Date.now()}`;
    const current = state.reviews.find((item) => item.id === reviewId);
    if (current) {
      current.name = name;
      current.text = text;
      current.rate = rate;
    } else {
      state.reviews.unshift({ id: reviewId, name, text, rate });
    }
    localStorage.setItem("drup-shop-reviews", JSON.stringify(state.reviews));
    await db.from("shop_reviews").insert({ name, text, rate });
    renderReviews();
  }

  async function savePublicReview(event) {
    event.preventDefault();
    const name = $("#publicReviewName").value.trim();
    const text = $("#publicReviewText").value.trim();
    const rate = Number($("#publicReviewRate").value);
    if (!name || !text) {
      showToast("نام و متن نظر را کامل کنید.", "error");
      return;
    }
    if (!rate) {
      showToast("امتیاز ستاره‌ای را انتخاب کنید.", "error");
      return;
    }
    await addReview(name, text, rate);
    $("#publicReviewForm").reset();
    $("#publicReviewRate").value = "0";
    $$("#publicStars [data-star]").forEach((star) => {
      star.textContent = "☆";
      star.classList.remove("on");
    });
    showToast("نظر شما ثبت شد.", "success");
  }

  async function saveReview(event) {
    event.preventDefault();
    if (!state.session) return;
    const id = $("#reviewId").value || `r${Date.now()}`;
    const name = $("#reviewName").value.trim();
    const text = $("#reviewText").value.trim();
    const rate = Number($("#reviewRate").value) || 5;
    if (!name || !text) {
      showToast("نام و متن نظر را کامل کنید.", "error");
      return;
    }
    await addReview(name, text, rate, id);
    resetReviewForm();
    showToast("نظر ذخیره شد.", "success");
  }

  function normalizePhone(value) {
    return String(value || "")
      .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
      .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
      .replace(/[^\d]/g, "");
  }

  function isValidPhone(value) {
    return /^09\d{9}$/.test(normalizePhone(value));
  }

  function renderCustomers() {
    const list = $("#customerList");
    if (!list) return;
    if (!state.customers.length) {
      list.innerHTML = `<div class="empty">هنوز مشتری ثبت نشده است.</div>`;
      return;
    }
    list.innerHTML = state.customers
      .map(
        (item) => `
          <div class="item customer-row" data-customer="${escapeHtml(item.id)}" role="button" tabindex="0" aria-label="مشاهده مشخصات ${escapeHtml(item.name)}">
            <div>
              <h4>${escapeHtml(item.name)}</h4>
              <small dir="ltr">${escapeHtml(item.phone)}</small>
            </div>
            <button class="copy" type="button" data-copy-phone="${escapeHtml(item.phone)}" aria-label="کپی شماره">
              <span class="tooltip" data-text-initial="کپی شماره" data-text-end="کپی شد"></span>
              <span>
                <svg class="clipboard" width="20" height="20" viewBox="0 0 6.35 6.35" aria-hidden="true"><path d="M2.43.265c-.3 0-.548.236-.573.53h-.328a.74.74 0 0 0-.735.734v3.822a.74.74 0 0 0 .735.734H4.82a.74.74 0 0 0 .735-.734V1.529a.74.74 0 0 0-.735-.735h-.328a.58.58 0 0 0-.573-.53zm0 .529h1.49c.032 0 .049.017.049.049v.431c0 .032-.017.049-.049.049H2.43c-.032 0-.05-.017-.05-.049V.843c0-.032.018-.05.05-.05zm-.901.53h.328c.026.292.274.528.573.528h1.49a.58.58 0 0 0 .573-.529h.328a.2.2 0 0 1 .206.206v3.822a.2.2 0 0 1-.206.205H1.53a.2.2 0 0 1-.206-.205V1.529a.2.2 0 0 1 .206-.206z" fill="currentColor"></path></svg>
                <svg class="checkmark" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.707 19.121a.997.997 0 0 1-1.414 0l-5.646-5.647a1.5 1.5 0 0 1 0-2.121l.707-.707a1.5 1.5 0 0 1 2.121 0L9 14.171l9.525-9.525a1.5 1.5 0 0 1 2.121 0l.707.707a1.5 1.5 0 0 1 0 2.121z" fill="currentColor"></path></svg>
              </span>
            </button>
          </div>
        `
      )
      .join("");
  }

  function openCustomerDetail(id) {
    try {
      showCustomerDetail(id);
    } catch (error) {
      console.error("customer details failed", error);
      showToast("نمایش مشخصات مشتری انجام نشد.", "error");
    }
  }

  function showCustomerDetail(id) {
    const c = state.customers.find((item) => String(item.id) === String(id));
    const box = $("#customerDetail");
    if (!c || !box) return;
    const row = (label, value) => `<div class="cd-row"><span>${label}</span><b>${value}</b></div>`;
    const dash = "—";
    const hasLoc = c.location_lat != null && c.location_lng != null;
    const when = c.created_at ? new Date(c.created_at).toLocaleString("fa-IR") : dash;
    $("#customerTitle").textContent = c.name || "مشخصات مشتری";
    box.innerHTML =
      row("نام و نام خانوادگی", escapeHtml(c.name || dash)) +
      row("شماره تماس", `<span dir="ltr">${escapeHtml(c.phone || dash)}</span>`) +
      row("ایمیل", c.email ? `<span dir="ltr">${escapeHtml(c.email)}</span>` : dash) +
      row("شهر", escapeHtml(c.city || dash)) +
      row("آدرس", escapeHtml(c.address || dash)) +
      row("پلاک", escapeHtml(c.plaque || dash)) +
      row("واحد", escapeHtml(c.unit || dash)) +
      row("کدپستی", c.postal_code ? `<span dir="ltr">${escapeHtml(c.postal_code)}</span>` : dash) +
      row("لوکیشن", hasLoc ? `<a class="od-link" href="https://www.google.com/maps?q=${encodeURIComponent(c.location_lat + "," + c.location_lng)}" target="_blank" rel="noopener">مشاهده روی نقشه</a>` : dash) +
      row("زمان ثبت‌نام", escapeHtml(when));
    openOverlay("customerOverlay");
  }

  async function loadCustomers() {
    // Keep only non-secret fields in the browser cache. Authentication data stays server-side.
    const publicFields = (row) => ({
      id: String(row.id),
      name: row.name || "",
      phone: row.phone || "",
      email: row.email || "",
      city: row.city || "",
      address: row.address || "",
      plaque: row.plaque || "",
      unit: row.unit || "",
      postal_code: row.postal_code || "",
      location_lat: row.location_lat ?? null,
      location_lng: row.location_lng ?? null,
      created_at: row.created_at || "",
    });
    try {
      const local = JSON.parse(localStorage.getItem("drup-shop-customers") || "[]");
      state.customers = Array.isArray(local) ? local.map(publicFields) : [];
      localStorage.setItem("drup-shop-customers", JSON.stringify(state.customers));
    } catch {
      state.customers = [];
    }
    let { data, error } = await db
      .from("shop_customers")
      .select("id,name,phone,email,city,address,location_lat,location_lng,created_at,plaque,unit,postal_code")
      .order("id", { ascending: false });
    if (error) {
      // the new columns are added by supabase-account-profile.sql; until then use the old column list
      ({ data, error } = await db
        .from("shop_customers")
        .select("id,name,phone,email,city,address,location_lat,location_lng,created_at")
        .order("id", { ascending: false }));
    }
    if (!error && Array.isArray(data)) {
      state.customers = data.map(publicFields);
      localStorage.setItem("drup-shop-customers", JSON.stringify(state.customers));
    }
    renderCustomers();
    renderCustomerChart();
  }

  async function callPhonePasswordAuth(action, payload) {
    const { data, error } = await db.functions.invoke("phone-password-auth", {
      body: { action, ...payload },
    });
    if (error) {
      console.error("Phone/password authentication request failed", error);
      let code = "AUTH_SERVICE_UNAVAILABLE";
      try {
        const body = await error.context?.json?.();
        if (body?.error) code = body.error;
      } catch {
        // Keep the generic service error if the response body is unavailable.
      }
      throw new Error(code);
    }
    if (!data || data.error) throw new Error(data?.error || "AUTH_SERVICE_UNAVAILABLE");
    if (!data.session?.access_token || !data.session?.refresh_token || !data.customer) {
      throw new Error("AUTH_INVALID_RESPONSE");
    }
    const { error: sessionError } = await db.auth.setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    });
    if (sessionError) {
      console.error("Could not establish customer auth session", sessionError);
      throw new Error("AUTH_SESSION_FAILED");
    }
    rememberCustomerSession(data.session);
    const customer = {
      id: String(data.customer.id),
      name: data.customer.name || "",
      phone: data.customer.phone || "",
      email: data.customer.email || "",
      city: data.customer.city || "",
      address: data.customer.address || "",
      location_lat: data.customer.location_lat ?? null,
      location_lng: data.customer.location_lng ?? null,
      created_at: data.customer.created_at || "",
    };
    localStorage.setItem("drup-shop-authenticated", "1");
    localStorage.setItem("drup-shop-user", JSON.stringify(customer));
    return customer;
  }

  function showCustomerAuthError(error) {
    const code = error?.message || "";
    const messages = {
      PHONE_ALREADY_REGISTERED: "این شماره قبلاً ثبت شده است. وارد حساب خود شوید.",
      INVALID_CREDENTIALS: "شماره تماس یا رمز عبور نادرست است.",
      INVALID_PHONE_OR_PASSWORD: "شماره تماس یا رمز عبور معتبر نیست.",
      AUTH_SERVICE_UNAVAILABLE: "ارتباط با سرویس ورود برقرار نشد. چند لحظه دیگر دوباره تلاش کنید.",
      AUTH_SESSION_FAILED: "ورود انجام نشد. دوباره تلاش کنید.",
      AUTH_INVALID_RESPONSE: "پاسخ سرویس ورود معتبر نیست. دوباره تلاش کنید.",
      PROFILE_CREATE_FAILED: "ثبت اطلاعات حساب انجام نشد. دوباره تلاش کنید.",
      AUTH_CREATE_FAILED: "ساخت حساب کاربری انجام نشد. دوباره تلاش کنید.",
      TOO_MANY_ATTEMPTS: "تعداد تلاش‌ها زیاد است. کمی بعد دوباره امتحان کنید.",
      NAME_REQUIRED: "نام و نام خانوادگی را وارد کنید.",
    };
    showToast(messages[code] || "عملیات ورود یا ثبت‌نام انجام نشد. دوباره تلاش کنید.", "error");
  }

  async function hashPassword(password, salt) {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const saltBytes = salt ? Uint8Array.from(atob(salt), (c) => c.charCodeAt(0)) : crypto.getRandomValues(new Uint8Array(16));
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: saltBytes, iterations: 100000, hash: "SHA-256" },
      keyMaterial,
      256
    );
    const hashArray = Array.from(new Uint8Array(bits));
    const hash = btoa(String.fromCharCode(...hashArray));
    const saltB64 = salt || btoa(String.fromCharCode(...saltBytes));
    return { hash, salt: saltB64 };
  }

  async function saveCustomer(event) {
    event.preventDefault();
    const name = $("#signupName").value.trim();
    const phone = normalizePhone($("#signupPhone").value);
    const email = ($("#signupEmail")?.value || "").trim();
    const city = ($("#signupCity")?.value || "").trim();
    const address = ($("#signupAddress")?.value || "").trim();
    const plaque = ($("#signupPlaque")?.value || "").trim();
    const unit = ($("#signupUnit")?.value || "").trim();
    const postalDigits = normalizePhone($("#signupPostal")?.value || "");
    const lat = $("#signupLat")?.value || "";
    const lng = $("#signupLng")?.value || "";
    const password = $("#signupPassword")?.value || "";
    const passwordConfirm = $("#signupPasswordConfirm")?.value || "";
    $("#signupPhone").value = phone;
    if (!name) {
      showToast("نام و نام خانوادگی را وارد کنید.", "error");
      return;
    }
    if (!isValidPhone(phone)) {
      $("#signupPhoneError")?.classList.remove("hidden");
      showToast("شماره تماس باید ۱۱ رقم و مثل 09918760129 باشد.", "error");
      return;
    }
    if (postalDigits && postalDigits.length !== 10) {
      showToast("کدپستی باید ۱۰ رقم باشد (یا خالی بماند).", "error");
      return;
    }
    if (password.length < 6 || password.length > 128) {
      showToast("رمز عبور باید حداقل ۶ و حداکثر ۱۲۸ نویسه باشد.", "error");
      return;
    }
    if (password !== passwordConfirm) {
      showToast("رمز عبور و تکرار آن یکسان نیست.", "error");
      return;
    }
    const latValue = lat ? Number(lat) : null;
    const lngValue = lng ? Number(lng) : null;
    if ((latValue !== null && !Number.isFinite(latValue)) || (lngValue !== null && !Number.isFinite(lngValue))) {
      showToast("موقعیت مکانی معتبر نیست.", "error");
      return;
    }
    try {
      const customer = await callPhonePasswordAuth("register", {
        name, phone, email, city, address,
        location_lat: latValue,
        location_lng: lngValue,
        password,
      });
      if (plaque || unit || postalDigits) {
        // extra address details are stored right after the account exists (needs supabase-account-profile.sql)
        try {
          const { error: extraError } = await db.rpc("update_customer_profile", {
            p_phone: phone, p_name: name, p_email: email, p_city: city, p_address: address,
            p_lat: latValue, p_lng: lngValue, p_plaque: plaque, p_unit: unit, p_postal: postalDigits,
          });
          const stored = currentUser();
          if (stored) {
            localStorage.setItem("drup-shop-user", JSON.stringify({ ...stored, plaque, unit, postal_code: postalDigits }));
          }
          if (!extraError) Object.assign(customer, { plaque, unit, postal_code: postalDigits });
        } catch (extraErr) {
          console.error("extra address details were not saved", extraErr);
        }
      }
      state.customers = [customer, ...state.customers.filter((item) => normalizePhone(item.phone) !== phone)];
      localStorage.setItem("drup-shop-customers", JSON.stringify(state.customers));
      $("#signupFormPage")?.reset();
      $("#signupPage")?.classList.add("hidden");
      setStorefrontVisible(true);
      updateAuthUI();
      renderCustomers();
      showToast("ثبت‌نام با موفقیت انجام شد.", "success");
      history.replaceState({}, "", "./");
      if (state.pendingOrderProduct) {
        openOrderWindow(state.pendingOrderProduct);
        state.pendingOrderProduct = null;
      }
      addPendingCartProduct();
    } catch (error) {
      showCustomerAuthError(error);
      if (error?.message === "PHONE_ALREADY_REGISTERED") $("#showLogin")?.click();
    }
  }

  async function doLogin(event) {
    event.preventDefault();
    const phone = normalizePhone($("#loginPhone")?.value || "");
    const password = $("#loginPassword")?.value || "";
    if (!isValidPhone(phone) || !password) {
      showToast("شماره و رمز را درست وارد کنید.", "error");
      return;
    }
    try {
      await callPhonePasswordAuth("login", { phone, password });
      $("#loginFormPage")?.reset();
      $("#signupPage")?.classList.add("hidden");
      setStorefrontVisible(true);
      updateAuthUI();
      showToast("ورود با موفقیت انجام شد.", "success");
      history.replaceState({}, "", "./");
      if (state.pendingOrderProduct) {
        openOrderWindow(state.pendingOrderProduct);
        state.pendingOrderProduct = null;
      }
      addPendingCartProduct();
    } catch (error) {
      showCustomerAuthError(error);
    }
  }

  const ORDER_STATUS_LABELS = {
    pending: "در حال بررسی",
    confirmed: "تایید شده و در حال آماده‌سازی",
    shipped: "ارسال شده ✓",
    rejected: "رد شده",
  };

  function orderStatusKey(status) {
    const value = String(status || "").toLowerCase();
    if (value === "confirmed" || value === "processing") return "confirmed";
    if (value === "shipped" || value === "delivered") return "shipped";
    if (value === "rejected" || value === "cancelled") return "rejected";
    return "pending";
  }

  function orderStatusText(status) {
    return ORDER_STATUS_LABELS[orderStatusKey(status)];
  }

  function orderStatusIcon(key) {
    if (key === "confirmed") return '<span class="ost-dots"><u></u><u></u><u></u></span>';
    if (key === "shipped") {
      return '<svg class="ost-truck" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5h11v9.5h-11z"/><path d="M13.5 9.5h4.2l3 3.2V16h-7.2z"/><circle cx="7" cy="17.6" r="1.9"/><circle cx="17" cy="17.6" r="1.9"/></svg>';
    }
    if (key === "rejected") {
      return '<svg class="ost-x" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>';
    }
    return '<span class="ost-spin"></span>';
  }

  function orderStatusBadge(status) {
    const key = orderStatusKey(status);
    return `<span class="ost ost-${key}"><span class="ost-ico" aria-hidden="true">${orderStatusIcon(key)}</span><b>${escapeHtml(ORDER_STATUS_LABELS[key])}</b></span>`;
  }

  function orderImageOf(order) {
    const product = state.products.find((item) => String(item.id) === String(order.product_id));
    return (product && (product.covers?.[0] || product.image)) || fallbackImage(order.product_name || "محصول");
  }

  function showOrdersError(message) {
    const box = $("#ordersError");
    if (!box) return;
    box.textContent = message || "";
    box.classList.toggle("hidden", !message);
  }

  // One checkout (one group_id) = one order card. Rows of the same group share one overall status.
  function groupOrderRows(rows) {
    const map = new Map();
    (rows || []).forEach((row) => {
      const key = String(row.group_id || row.id);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(row);
    });
    return [...map.entries()].map(([key, items]) => {
      items.sort((x, y) => Number(x.order_no) - Number(y.order_no));
      const first = items[0];
      const latest = items.reduce(
        (best, row) => (new Date(row.updated_at || 0) > new Date(best.updated_at || 0) ? row : best),
        first
      );
      return {
        id: key,
        rows: items,
        first,
        order_no: first.order_no,
        status: latest.status,
        reject_reason: latest.reject_reason || "",
        delivered_at: (items.find((row) => row.delivered_at) || {}).delivered_at || "",
        total: items.reduce((sum, row) => sum + Number(row.total_price || 0), 0),
        buyer_name: first.buyer_name || "",
        created_at: first.created_at,
        createdAtRaw: first.created_at,
        created_text: first.created_at ? new Date(first.created_at).toLocaleString("fa-IR") : "",
      };
    }).sort((x, y) => new Date(y.created_at || 0) - new Date(x.created_at || 0));
  }

  function renderOrders() {
    const list = $("#orderList");
    if (!list) return;
    if (!state.orderGroups.length) {
      list.innerHTML = `<div class="empty">سفارشی برای نمایش نیست.</div>`;
      return;
    }
    list.innerHTML = state.orderGroups.map((g) => {
      const shown = g.rows.slice(0, 4);
      const more = g.rows.length - shown.length;
      return `
      <article class="ao-card${g.delivered_at ? " ao-done" : ""}" data-order-open="${escapeHtml(g.id)}" role="button" tabindex="0">
        ${g.delivered_at ? `<div class="ao-delivered"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><b>تحویل داده شد</b></div>` : ""}
        <div class="ao-head">
          <div class="ao-no"><span>سفارش شماره</span><b>${escapeHtml(formatPrice(g.order_no))}</b></div>
          ${orderStatusBadge(g.status)}
        </div>
        <div class="ao-buyer"><span>خریدار</span><b>${escapeHtml(g.buyer_name || g.first.customer_name || "-")}</b></div>
        <ul class="ao-items">
          ${shown.map((r) => `<li><span>${escapeHtml(r.product_name || "محصول")}</span><em>× ${escapeHtml(formatPrice(r.quantity))}</em></li>`).join("")}
          ${more > 0 ? `<li class="ao-more">و ${escapeHtml(formatPrice(more))} محصول دیگر</li>` : ""}
        </ul>
        <div class="ao-foot">
          <time>${escapeHtml(g.created_text || "")}</time>
          <div class="ao-total"><span>مبلغ کل</span><strong>${formatPrice(g.total)} <small>تومان</small></strong></div>
        </div>
      </article>`;
    }).join("");
  }

  function mapOrderRow(row) {
    const buyer = row.shop_customers || {};
    return {
      ...row,
      buyer_name: buyer.name || "",
      buyer_phone: buyer.phone || "",
      buyer_email: buyer.email || "",
      created_text: row.created_at ? new Date(row.created_at).toLocaleString("fa-IR") : "",
      createdAtRaw: row.created_at || "",
    };
  }

  const ORDER_COLUMNS = "id, group_id, order_no, customer_id, product_id, product_code, product_name, unit_price, quantity, total_price, customer_name, customer_phone, city, address, lat, lng, address_mode, receipt_storage_path, status, reject_reason, created_at, updated_at";

  async function loadOrders(options) {
    const force = !!(options && options.force === true);
    showOrdersError("");
    let { data, error } = await db
      .from("orders")
      .select(`${ORDER_COLUMNS}, shop_customers(name, phone, email)`)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("orders join failed", error);
      const plain = await db.from("orders").select(ORDER_COLUMNS).order("created_at", { ascending: false });
      data = plain.data;
      error = plain.error;
    }
    if (error) {
      console.error("orders read failed", error);
      showOrdersError(error.code === "42501" || /permission|rls/i.test(error.message || "")
        ? "دسترسی خواندن سفارش‌ها بسته است. با حساب مدیر وارد شوید."
        : "خواندن سفارش‌ها انجام نشد. اتصال یا دسترسی Supabase را بررسی کنید.");
      return;
    }
    state.orders = (data || []).map(mapOrderRow);
    try {
      const done = await db.from("orders").select("id, delivered_at").not("delivered_at", "is", null);
      if (!done.error && Array.isArray(done.data)) {
        const map = new Map(done.data.map((item) => [String(item.id), item.delivered_at]));
        state.orders.forEach((row) => {
          if (map.has(String(row.id))) row.delivered_at = map.get(String(row.id));
        });
      }
    } catch {}
    const groups = groupOrderRows(state.orders);
    // The panel polls every few seconds: only redraw the list and the chart when something really changed.
    const signature = JSON.stringify(groups.map((g) => [g.id, g.status, g.reject_reason, g.delivered_at, g.total, g.rows.length]));
    if (!force && signature === state.ordersSignature && state.orderGroups) return;
    state.ordersSignature = signature;
    state.orderGroups = groups;
    renderOrders();
    renderOrderChart();
  }

  function odRow(label, value) {
    return `<div class="od-row"><span>${escapeHtml(label)}</span><b>${value}</b></div>`;
  }

  function renderOrderDetail(g) {
    const body = $("#orderDetailBody");
    if (!body) return;
    const first = g.first;
    const key = orderStatusKey(g.status);
    state.odPick = key;
    const hasLocation = first.lat !== null && first.lat !== undefined && first.lng !== null && first.lng !== undefined;
    const mapLink = hasLocation
      ? `<a class="od-link" href="https://www.google.com/maps?q=${encodeURIComponent(first.lat + "," + first.lng)}" target="_blank" rel="noopener">مشاهده روی نقشه</a>`
      : "-";
    const itemsHtml = g.rows.map((r, index) => {
      const product = state.products.find((item) => String(item.id) === String(r.product_id));
      return `
        <div class="od-product od-item">
          <img src="${escapeHtml(orderImageOf(r))}" alt="${escapeHtml(r.product_name || "")}">
          <div class="od-rows">
            <div class="od-item-no">محصول ${escapeHtml(formatPrice(index + 1))} از ${escapeHtml(formatPrice(g.rows.length))}</div>
            ${odRow("نام محصول", escapeHtml(r.product_name || "-"))}
            ${odRow("کد محصول", `<span dir="ltr">${escapeHtml(formatCode(r.product_code))}</span>`)}
            ${odRow("قیمت هر عدد", `${formatPrice(r.unit_price)} تومان`)}
            ${odRow("تعداد", escapeHtml(formatPrice(r.quantity)))}
            ${odRow("جمع این محصول", `${formatPrice(r.total_price)} تومان`)}
            ${product && product.category ? odRow("دسته‌بندی", escapeHtml(product.category)) : ""}
            ${product ? odRow("موجودی فعلی فروشگاه", product.stock === "in" ? "موجود" : "ناموجود") : odRow("وضعیت محصول", "این محصول از فروشگاه حذف شده است")}
          </div>
        </div>`;
    }).join("");
    body.innerHTML = `
      <div class="od-head">
        <div>
          <span class="od-over">ORDER</span>
          <h2>سفارش شماره ${escapeHtml(formatPrice(g.order_no))}</h2>
          <time>${escapeHtml(g.created_text || "")}</time>
        </div>
        ${orderStatusBadge(g.status)}
      </div>

      <section class="od-panel od-final">
        <span>مبلغ کل (مبلغی که مشتری باید پرداخت کرده باشد)</span>
        <strong>${formatPrice(g.total)} <small>تومان</small></strong>
      </section>

      <section class="od-panel">
        <h3>محصولات سفارش‌داده‌شده (${escapeHtml(formatPrice(g.rows.length))})</h3>
        <div class="od-items">${itemsHtml}</div>
      </section>

      <section class="od-panel">
        <h3>مشخصات خریدار و تحویل</h3>
        <div class="od-rows">
          ${odRow("نام حساب کاربری", escapeHtml(g.buyer_name || "-"))}
          ${odRow("شماره حساب کاربری", `<span dir="ltr">${escapeHtml(first.buyer_phone || "-")}</span>`)}
          ${first.buyer_email ? odRow("ایمیل", `<span dir="ltr">${escapeHtml(first.buyer_email)}</span>`) : ""}
          ${odRow("نوع آدرس", first.address_mode === "other" ? "آدرس دیگر" : "آدرس خود خریدار")}
          ${odRow("نام تحویل‌گیرنده", escapeHtml(first.customer_name || "-"))}
          ${odRow("شماره تحویل‌گیرنده", `<span dir="ltr">${escapeHtml(first.customer_phone || "-")}</span>`)}
          ${odRow("شهر", escapeHtml(first.city || "-"))}
          ${odRow("آدرس", escapeHtml(first.address || "-"))}
          ${odRow("موقعیت روی نقشه", mapLink)}
        </div>
      </section>

      <section class="od-panel">
        <h3>عکس رسید پرداخت</h3>
        <div class="od-receipt" id="odReceiptBox"><p class="od-note">در حال دریافت رسید...</p></div>
      </section>

      <section class="od-panel">
        <h3>وضعیت کلی سفارش</h3>
        <div class="od-pick-grid">
          ${["pending", "confirmed", "shipped", "rejected"].map((k) => `
            <button type="button" class="od-pick ost-${k}${k === key ? " active" : ""}" data-od-status="${k}">
              <span class="ost-ico" aria-hidden="true">${orderStatusIcon(k)}</span><b>${escapeHtml(ORDER_STATUS_LABELS[k])}</b>
            </button>`).join("")}
        </div>
        <div id="odReasonBox" class="od-reason${key === "rejected" ? "" : " hidden"}">
          <label for="odReason">پیام برای مشتری؛ دلیل رد شدن سفارش</label>
          <textarea id="odReason" rows="3" maxlength="500" placeholder="مثلاً: رسید پرداخت خوانا نبود یا مبلغ واریزی با مبلغ سفارش یکی نیست.">${escapeHtml(g.reject_reason || "")}</textarea>
        </div>
        <div class="od-actions">
          <button class="btn primary" type="button" id="odSave">ثبت وضعیت</button>
          <button class="btn ghost" type="button" data-order-copy="${escapeHtml(g.id)}">کپی مشخصات</button>
          <button class="btn filter-clear" type="button" data-order-delete="${escapeHtml(g.id)}">حذف سفارش</button>
        </div>
      </section>`;
  }

  async function loadOrderReceipt(g) {
    const box = $("#odReceiptBox");
    if (!box) return;
    const path = (g.rows.find((row) => row.receipt_storage_path) || {}).receipt_storage_path;
    if (!path) {
      box.innerHTML = `<p class="od-note">برای این سفارش رسیدی ثبت نشده است.</p>`;
      return;
    }
    const signed = await db.storage.from("order-receipts").createSignedUrl(path, 600);
    if (String(state.orderDetailId) !== String(g.id) || !$("#odReceiptBox")) return;
    if (signed.error || !signed.data?.signedUrl) {
      console.error("receipt signed url failed", signed.error);
      $("#odReceiptBox").innerHTML = `<p class="od-note">دریافت رسید انجام نشد. دوباره تلاش کنید.</p>`;
      return;
    }
    $("#odReceiptBox").innerHTML = `<a href="${escapeHtml(signed.data.signedUrl)}" target="_blank" rel="noopener"><img src="${escapeHtml(signed.data.signedUrl)}" alt="رسید پرداخت"></a><small>برای مشاهده در اندازهٔ کامل روی عکس بزنید.</small>`;
  }

  function showOrderDetail(id) {
    const g = state.orderGroups.find((item) => String(item.id) === String(id));
    if (!g) return;
    state.orderDetailId = g.id;
    $("#ordersPage")?.classList.add("hidden");
    $("#orderDetailPage")?.classList.remove("hidden");
    renderOrderDetail(g);
    window.scrollTo({ top: 0, behavior: "instant" });
    loadOrderReceipt(g);
  }

  function closeOrderDetail() {
    state.orderDetailId = "";
    $("#orderDetailPage")?.classList.add("hidden");
    if (state.session && state.session.user.email === ADMIN_EMAIL) {
      $("#ordersPage")?.classList.remove("hidden");
      renderOrders();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  async function saveOrderDetailStatus() {
    const g = state.orderGroups.find((item) => String(item.id) === String(state.orderDetailId));
    if (!g) return;
    const status = state.odPick || orderStatusKey(g.status);
    const reason = ($("#odReason")?.value || "").trim();
    if (status === "rejected" && reason.length < 3) {
      showToast("برای «رد شده» پیام دلیل را برای مشتری بنویسید.", "error");
      $("#odReason")?.focus();
      return;
    }
    const button = $("#odSave");
    if (button) button.disabled = true;
    // One overall status for the whole order: update every product row of this checkout at once.
    const { data, error } = await db
      .from("orders")
      .update({ status, reject_reason: status === "rejected" ? reason : null })
      .eq("group_id", g.id)
      .select("id");
    if (button) button.disabled = false;
    if (error || !data?.length) {
      console.error(error);
      showToast("تغییر وضعیت انجام نشد. با حساب مدیر وارد شوید و دوباره تلاش کنید.", "error");
      return;
    }
    g.rows.forEach((row) => {
      row.status = status;
      row.reject_reason = status === "rejected" ? reason : null;
    });
    g.status = status;
    g.reject_reason = status === "rejected" ? reason : "";
    showToast("وضعیت سفارش به‌روز شد ✓", "success");
    renderOrderDetail(g);
    loadOrderReceipt(g);
  }

  async function showOrdersPage() {
    if (!state.session || state.session.user.email !== ADMIN_EMAIL) return;
    showAdmin(false);
    setStorefrontVisible(false);
    $("#orderDetailPage")?.classList.add("hidden");
    $("#ordersPage")?.classList.remove("hidden");
    await loadOrders({ force: true });
    clearInterval(state.ordersTimer);
    state.ordersTimer = setInterval(loadOrders, 12000);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  async function showCustomersPage() {
    if (!state.session || state.session.user.email !== ADMIN_EMAIL) return;
    showAdmin(false);
    setStorefrontVisible(false);
    $("#customersPage")?.classList.remove("hidden");
    await loadCustomers();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const chats = { page: 0, query: "" };
  const CHAT_PAGE = 30;
  const chatDate = (value) => new Date(value).toLocaleString("fa-IR", { dateStyle: "short", timeStyle: "short" });

  async function showAiPage() {
    if (!state.session || state.session.user.email !== ADMIN_EMAIL) return;
    showAdmin(false);
    setStorefrontVisible(false);
    $("#aiPage")?.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
    const box = $("#chatbotKnowledge");
    if (box && !box.value) box.value = state.info?.chatbotKnowledge || "";
    await loadThreads(true);
  }

  async function loadThreads(reset) {
    const list = $("#chatThreads");
    if (reset) {
      chats.page = 0;
      list.innerHTML = "";
    }
    let request = db.from("chat_threads").select("*").order("last_at", { ascending: false });
    const q = chats.query.replace(/[,()%*"\\]/g, "").trim();
    if (q) request = request.or(`name.ilike.%${q}%,phone.ilike.%${q}%`);
    const from = chats.page * CHAT_PAGE;
    const { data, error } = await request.range(from, from + CHAT_PAGE - 1);
    if (error) {
      console.error(error);
      list.innerHTML = `<div class="empty">دریافت مکالمات انجام نشد.</div>`;
      return;
    }
    list.insertAdjacentHTML("beforeend", data.map((row) => `
      <details class="chat-thread" data-visitor="${escapeHtml(row.visitor_id)}">
        <summary>
          <b>${escapeHtml(row.name || "کاربر مهمان")}</b>
          <span dir="ltr">${escapeHtml(row.phone || "—")}</span>
          <small>${Number(row.total).toLocaleString("fa-IR")} پیام · ${chatDate(row.last_at)}</small>
        </summary>
        <div class="chat-msgs"></div>
        <button class="btn danger tiny" type="button" data-chat-delete>حذف این مکالمه</button>
      </details>`).join(""));
    if (!list.children.length) list.innerHTML = `<div class="empty">مکالمه‌ای پیدا نشد.</div>`;
    $("#chatMore").classList.toggle("hidden", data.length < CHAT_PAGE);
  }

  async function openThread(thread) {
    const box = thread.querySelector(".chat-msgs");
    box.textContent = "در حال دریافت...";
    const { data, error } = await db.from("chat_logs").select("role,content,created_at")
      .eq("visitor_id", thread.dataset.visitor).order("id", { ascending: false }).limit(500);
    box.innerHTML = error
      ? "دریافت پیام‌ها انجام نشد."
      : data.reverse().map((m) => `<p class="${m.role === "user" ? "from-user" : "from-bot"}">${escapeHtml(m.content)}<small>${chatDate(m.created_at)}</small></p>`).join("");
  }

  // deleting asks for a second tap; it only removes the database copy
  async function deleteChats(button, visitor) {
    if (!button.dataset.sure) {
      const label = button.textContent;
      button.dataset.sure = "1";
      button.textContent = "مطمئنید؟ دوباره بزنید";
      setTimeout(() => { delete button.dataset.sure; button.textContent = label; }, 3500);
      return;
    }
    button.disabled = true;
    const request = db.from("chat_logs").delete();
    const { error } = await (visitor ? request.eq("visitor_id", visitor) : request.gt("id", 0));
    button.disabled = false;
    if (error) {
      console.error(error);
      showToast("حذف انجام نشد.", "error");
      return;
    }
    showToast("از دیتابیس حذف شد.", "success");
    await loadThreads(true);
  }

  function bindAiPage() {
    $("#aiOpen")?.addEventListener("click", () => {
      clearInterval(state.ordersTimer);
      history.replaceState({}, "", "?view=ai");
      showAiPage();
    });
    $("#aiBack")?.addEventListener("click", (event) => {
      event.preventDefault();
      history.replaceState({}, "", "./");
      $("#aiPage").classList.add("hidden");
      showAdmin(true);
    });
    const list = $("#chatThreads");
    list?.addEventListener("toggle", (event) => {
      if (event.target.open) openThread(event.target);
    }, true);
    list?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-chat-delete]");
      if (button) deleteChats(button, button.closest(".chat-thread").dataset.visitor);
    });
    $("#chatDeleteAll")?.addEventListener("click", (event) => deleteChats(event.currentTarget));
    $("#chatMore")?.addEventListener("click", () => { chats.page += 1; loadThreads(false); });
    let typing = 0;
    $("#chatSearch")?.addEventListener("input", (event) => {
      clearTimeout(typing);
      typing = setTimeout(() => { chats.query = event.target.value; loadThreads(true); }, 350);
    });
  }

  function applyPriceBox(which) {
    const minInput = $("#priceMin");
    const maxInput = $("#priceMax");
    const minBox = $("#priceMinBox");
    const maxBox = $("#priceMaxBox");
    if (!minInput || !maxInput || !minBox || !maxBox) return;

    const raw = which === "min" ? minBox.value : maxBox.value;
    const value = Number(String(raw).replace(/[^\d]/g, ""));
    if (!value && value !== 0) return;

    const clamped = Math.min(
      Number(maxInput.max),
      Math.max(Number(minInput.min), value)
    );

    if (which === "min") minInput.value = String(clamped);
    else maxInput.value = String(clamped);

    syncPriceAxis();
    state.page = 1;
    renderStore();
  }

  function showAdmin(show) {
    const storefrontItems = $$(".storefront");
    const adminShell = $("#adminShell");
    storefrontItems.forEach((element) => {
      element.classList.toggle("locked", show);
    });
    adminShell.classList.toggle("open", show);
    try {
      if (show) sessionStorage.setItem("drup-admin-open", "1");
      else sessionStorage.removeItem("drup-admin-open");
    } catch {}
    if (show) {
      renderAdmin();
      loadPriceMonitors();
      // the storefront was scrolled (e.g. footer logo): the panel must start at its top
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
    }
  }

  function fileExtension(file) {
    return String(file?.name || "").split(".").pop()?.toLowerCase() || "";
  }

  function isVideoFile(file) {
    const ext = fileExtension(file);
    return file.type.startsWith("video/") || ["mp4", "webm", "ogg", "ogv", "mov", "m4v", "mkv"].includes(ext);
  }

  function isImageFile(file) {
    const ext = fileExtension(file);
    return file.type.startsWith("image/") || ["jpg", "jpeg", "png", "webp", "gif"].includes(ext);
  }

  /* Shrinks a picture (longest side <= maxSide) and converts it to WebP in the browser.
     Returns a WebP Blob, or null when the original should be uploaded as it is
     (animated GIF, browser without WebP encoding, already a smaller WebP, or any error). */
  async function imageToWebp(file, maxSide = 1600, quality = 0.82) {
    try {
      if (file.type === "image/gif" || fileExtension(file) === "gif") return null;
      let source;
      let width;
      let height;
      if (typeof createImageBitmap === "function") {
        try {
          source = await createImageBitmap(file, { imageOrientation: "from-image" });
        } catch {
          source = await createImageBitmap(file);
        }
        width = source.width;
        height = source.height;
      } else {
        const url = URL.createObjectURL(file);
        try {
          source = await new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = url;
          });
        } finally {
          URL.revokeObjectURL(url);
        }
        width = source.naturalWidth;
        height = source.naturalHeight;
      }
      if (!width || !height) return null;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      // transparent PNGs keep their transparency: WebP supports it
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      if (typeof source.close === "function") source.close();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
      if (!blob || blob.type !== "image/webp" || !blob.size) return null;
      if (file.type === "image/webp" && file.size <= blob.size && scale === 1) return null;
      return blob;
    } catch (err) {
      console.error("image conversion failed", err);
      return null;
    }
  }

  async function uploadProductImage(file) {
    if (!file) return null;

    const isVideo = isVideoFile(file);
    const isImage = isImageFile(file);
    if (!isImage && !isVideo) {
      throw new Error("لطفاً فقط فایل تصویر یا ویدیو انتخاب کنید.");
    }

    if (isImage && file.size > 25 * 1024 * 1024) {
      throw new Error("حجم تصویر خیلی زیاد است (حداکثر ۲۵ مگابایت).");
    }

    if (isVideo && file.size > 120 * 1024 * 1024) {
      throw new Error("حجم ویدیو خیلی زیاد است.");
    }

    let extension = fileExtension(file) || (isVideo ? "mp4" : "jpg");
    const allowedExtensions = ["jpg", "jpeg", "png", "webp", "gif", "mp4", "webm", "ogg", "ogv", "mov", "m4v"];
    if (!allowedExtensions.includes(extension)) extension = isVideo ? "mp4" : "jpg";

    const types = {
      mp4: "video/mp4",
      webm: "video/webm",
      ogg: "video/ogg",
      ogv: "video/ogg",
      mov: "video/quicktime",
      m4v: "video/mp4",
    };
    if (file.type === "video/quicktime" && !fileExtension(file)) extension = "mov";
    let body = file;
    let contentType = file.type || types[extension] || (isVideo ? "video/mp4" : "image/jpeg");
    if (isImage) {
      // every product picture is shrunk and saved as WebP automatically (animated GIFs and unsupported browsers keep the original)
      const webp = await imageToWebp(file);
      if (webp) {
        body = webp;
        extension = "webp";
        contentType = "image/webp";
      } else if (file.size > 5 * 1024 * 1024) {
        throw new Error("حجم تصویر باید کمتر از ۵ مگابایت باشد.");
      }
    }
    const filePath = `products/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await db.storage
      .from("product-images")
      .upload(filePath, body, {
        cacheControl: "31536000",
        upsert: false,
        contentType,
      });

    if (uploadError) {
      console.error(uploadError);
      const raw = String(uploadError.message || "");
      if (/mime|not allowed|invalid/i.test(raw)) {
        throw new Error("سطل تصاویر ویدیو را قبول نمی‌کند. video/mp4 را در Storage مجاز کنید.");
      }
      throw new Error(raw || "آپلود ویدیو انجام نشد.");
    }

    const { data } = db.storage.from("product-images").getPublicUrl(filePath);
    return data.publicUrl;
  }

  async function saveProduct(event) {
    event.preventDefault();

    if (!state.session) {
      showToast("ابتدا وارد پنل مدیریت شوید.", "error");
      return;
    }

    const editId = $("#editId").value;
    const saveButton = $("#saveBtn");
    const name = $("#pName").value.trim();
    let price = Number(toAsciiDigits($("#pPrice").value));
    let saleInput = Number(toAsciiDigits($("#pSale")?.value)) || 0;
    // the higher number is always the original price
    if (saleInput > price && price > 0) [price, saleInput] = [saleInput, price];
    if (saleInput === price) saleInput = 0;
    const description = $("#pDesc").value.trim();
    const specs = $("#pSpecs").value.trim();
    let imageUrl = $("#pImage").value.trim();
    let coverUrl = $("#pCover")?.value.trim() || "";
    const videoUrl = $("#pVideo")?.value.trim() || "";
    const stock = $("#pStock").value;

    if (!name || !price || !description || !specs) {
      showToast("همه فیلدهای ضروری را کامل کنید.", "error");
      return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "در حال ذخیره...";

    try {
      async function resolveList(list) {
        const next = [];
        for (const url of list) {
          const file = state.pendingMedia[url];
          if (file) {
            showToast("در حال آپلود رسانه...", "success");
            const uploaded = await uploadProductImage(file);
            if (uploaded) next.push(uploaded);
            delete state.pendingMedia[url];
          } else if (url && !url.startsWith("blob:")) {
            next.push(url);
          }
        }
        return next;
      }

      state.formImages = await resolveList(state.formImages);
      state.formCovers = await resolveList(state.formCovers);
      state.formVideos = (await resolveList(state.formVideos)).slice(0, 3);

      if (coverUrl && !state.formCovers.includes(coverUrl)) state.formCovers.unshift(coverUrl);
      if (imageUrl && !state.formImages.includes(imageUrl)) state.formImages.unshift(imageUrl);
      if (videoUrl && !state.formVideos.includes(videoUrl)) {
        state.formVideos = [videoUrl, ...state.formVideos].slice(0, 3);
      }

      const covers = [...new Set(state.formCovers.filter((url) => url && !url.startsWith("blob:")))];
      const gallery = [...new Set(state.formImages.filter((url) => url && !url.startsWith("blob:")))];
      const videos = [...new Set(state.formVideos.filter((url) => url && !url.startsWith("blob:")))].slice(0, 3);
      imageUrl = gallery[0] || "";
      const coverValue = covers[0] || null;

      const payload = {
        name,
        price,
        description,
        specs: withLikes(editId, embedCovers(
          specs,
          covers,
          videos,
          gallery,
          productSlug({
            id: editId,
            code: editId
              ? state.products.find((item) => item.id === editId)?.code
              : "",
            slug: editId
              ? state.products.find((item) => item.id === editId)?.slug
              : "",
          }),
          ($("#pCategory")?.value || "").trim(),
          saleInput ? String(saleInput) : "",
          (() => {
            const current = editId ? state.products.find((item) => item.id === editId) : null;
            return current && current.urgentUntil > Date.now() ? current.urgentRaw : "";
          })(),
          (() => {
            const current = editId ? state.products.find((item) => item.id === editId) : null;
            return current && current.specialAt > 0 ? current.specialRaw : "";
          })(),
          !!$("#pFreeShip")?.checked
        )),
        image_url: imageUrl || null,
        cover_url: coverValue,
        stock,
      };

      let error;
      if (editId) {
        ({ error } = await db.from("products").update(payload).eq("id", editId));
      } else {
        ({ error } = await db.from("products").insert({
          ...payload,
          product_code: createProductCode(),
        }));
      }

      if (error && /cover_url|PGRST204|42703/.test(`${error.code || ""} ${error.message || ""}`)) {
        const { cover_url, ...rest } = payload;
        if (editId) {
          ({ error } = await db.from("products").update(rest).eq("id", editId));
        } else {
          ({ error } = await db.from("products").insert({
            ...rest,
            product_code: createProductCode(),
          }));
        }
        if (!error) {
          showToast(editId ? "تغییرات محصول ذخیره شد." : "محصول با کد ۱۰ رقمی ثبت شد.", "success");
        }
      }

      if (error) {
        console.error(error);
        if (error.code === "23505") {
          showToast("کد محصول تکراری است. دوباره تلاش کنید.", "error");
          return;
        }
        throw new Error("ذخیره محصول انجام نشد.");
      }

      showToast(
        editId ? "تغییرات محصول ذخیره شد." : "محصول با کد ۱۰ رقمی ثبت شد.",
        "success"
      );
      resetProductForm();
      await loadProducts();
    } catch (error) {
      console.error(error);
      showToast(error.message || "عملیات ذخیره‌سازی انجام نشد.", "error");
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = editId ? "ذخیره تغییرات" : "ثبت محصول";
    }
  }

  function browserAdminEmail() {
    return String(localStorage.getItem("drup-browser-admin") || "").trim().toLowerCase();
  }

  // After email + password + code the admin login is remembered for one hour.
  const ADMIN_REMEMBER_MS = 60 * 60 * 1000;
  const ADMIN_UNTIL_KEY = "drup-admin-until";
  let adminExpiryTimer = 0;

  function adminRememberLeft() {
    return Number(localStorage.getItem(ADMIN_UNTIL_KEY) || 0) - Date.now();
  }

  function adminRememberValid() {
    return (
      Boolean(state.session) &&
      String(state.session.user?.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      adminRememberLeft() > 0
    );
  }

  function scheduleAdminExpiry() {
    clearTimeout(adminExpiryTimer);
    const left = adminRememberLeft();
    if (left > 0) adminExpiryTimer = setTimeout(() => expireAdminSession(false), Math.min(left, 2147000000));
  }

  async function expireAdminSession(silent) {
    clearTimeout(adminExpiryTimer);
    localStorage.removeItem(ADMIN_UNTIL_KEY);
    if (!state.session) return;
    await db.auth.signOut();
    state.session = null;
    clearInterval(state.ordersTimer);
    ["#ordersPage", "#orderDetailPage", "#customersPage", "#aiPage"].forEach((id) => $(id)?.classList.add("hidden"));
    setStorefrontVisible(true);
    showAdmin(false);
    resetProductForm();
    if (!silent) showToast("یک ساعت از ورود شما گذشت؛ برای ورود به مدیریت دوباره اطلاعات را وارد کنید.", "error");
  }

  function showLoginError(message) {
    const errorBox = $("#loginError");
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
  }


  /* ---- Authenticator code: six boxes (looks only; the value is copied into the hidden #mfaCode that loginAdmin reads) ---- */
  const otp = {
    cells: [],
    sending: false,
    busyTimer: 0,
    get box() {
      return $("#otpBoxes");
    },
    digit(value) {
      const ascii = String(value || "")
        .replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d))
        .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
        .replace(/\D/g, "");
      return ascii.slice(-1);
    },
    code() {
      return otp.cells.map((cell) => cell.dataset.d || "").join("");
    },
    sync() {
      const source = $("#mfaCode");
      if (source) source.value = otp.code();
      otp.cells.forEach((cell) => cell.classList.toggle("is-filled", !!cell.dataset.d));
    },
    set(cell, d) {
      cell.dataset.d = d;
      cell.value = d ? FA_DIGITS[Number(d)] : "";
    },
    focus(index) {
      const cell = otp.cells[index == null ? Math.max(0, otp.cells.findIndex((c) => !c.dataset.d)) : index];
      if (cell) {
        cell.focus();
        cell.select();
      }
    },
    clear() {
      otp.cells.forEach((cell) => otp.set(cell, ""));
      otp.sync();
    },
    reset() {
      clearTimeout(otp.busyTimer);
      otp.sending = false;
      const box = otp.box;
      if (!box) return;
      box.classList.remove("is-busy", "is-err", "is-ok", "is-merge", "is-seal");
      otp.cells.forEach((cell) => {
        cell.disabled = false;
        cell.style.removeProperty("--dx");
      });
      otp.clear();
    },
    busy(on) {
      clearTimeout(otp.busyTimer);
      otp.box?.classList.toggle("is-busy", on);
      if (!on) otp.sending = false;
      // never stay in the "checking" look forever (e.g. when the network fails)
      if (on)
        otp.busyTimer = setTimeout(() => {
          otp.box?.classList.remove("is-busy");
          otp.sending = false;
        }, 15000);
    },
    fail() {
      const box = otp.box;
      if (!box) return;
      otp.busy(false);
      box.classList.remove("is-err");
      void box.offsetWidth;
      box.classList.add("is-err");
      setTimeout(() => {
        box.classList.remove("is-err");
        otp.clear();
        otp.focus(0);
      }, 650);
    },
    success() {
      const box = otp.box;
      if (!box) return Promise.resolve();
      otp.busy(false);
      const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const mid = box.getBoundingClientRect();
      const centre = mid.left + mid.width / 2;
      otp.cells.forEach((cell) => {
        const r = cell.getBoundingClientRect();
        cell.style.setProperty("--dx", `${Math.round(centre - (r.left + r.width / 2))}px`);
        cell.blur();
      });
      box.classList.add("is-ok");
      return new Promise((resolve) => {
        if (quick) return setTimeout(resolve, 300);
        setTimeout(() => box.classList.add("is-merge"), 520);
        setTimeout(() => box.classList.add("is-seal"), 1200);
        setTimeout(resolve, 2150);
      });
    },
    init() {
      const box = otp.box;
      if (!box || otp.cells.length) return;
      otp.cells = Array.from(box.querySelectorAll(".otp-cell"));
      const form = $("#loginForm");
      const submit = () => {
        if (otp.code().length === 6 && form && !otp.sending) {
          form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true }));
        }
      };
      otp.cells.forEach((cell, index) => {
        cell.style.setProperty("--n", index);
        cell.addEventListener("focus", () => cell.select());
        cell.addEventListener("input", () => {
          const typed = String(cell.value || "");
          const d = otp.digit(typed);
          // several digits at once (paste / autofill) are spread over the boxes
          const all = typed.replace(/[۰-۹٠-٩]/g, (c) => String(FA_DIGITS.indexOf(c) >= 0 ? FA_DIGITS.indexOf(c) : "٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, "");
          if (all.length > 1) {
            otp.fill(all, index);
            return;
          }
          otp.set(cell, d);
          otp.sync();
          if (d && index < 5) otp.focus(index + 1);
          if (d) submit();
        });
        cell.addEventListener("keydown", (event) => {
          if (event.key === "Backspace") {
            if (cell.dataset.d) {
              otp.set(cell, "");
              otp.sync();
            } else if (index > 0) {
              otp.set(otp.cells[index - 1], "");
              otp.sync();
              otp.focus(index - 1);
            }
            event.preventDefault();
          } else if (event.key === "ArrowLeft" && index > 0) {
            event.preventDefault();
            otp.focus(index - 1);
          } else if (event.key === "ArrowRight" && index < 5) {
            event.preventDefault();
            otp.focus(index + 1);
          }
        });
        cell.addEventListener("paste", (event) => {
          const text = (event.clipboardData || window.clipboardData)?.getData("text") || "";
          const all = text.replace(/[۰-۹]/g, (c) => FA_DIGITS.indexOf(c)).replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/\D/g, "");
          if (!all) return;
          event.preventDefault();
          otp.fill(all, index);
        });
      });
      // the form can also be sent with Enter / the button: show the "checking" look and ignore a second send meanwhile
      form?.addEventListener(
        "submit",
        (event) => {
          if ($("#mfaBox")?.classList.contains("hidden")) return;
          if (otp.sending) {
            event.stopImmediatePropagation();
            event.preventDefault();
            return;
          }
          if (otp.code().length === 6) {
            otp.sending = true;
            otp.busy(true);
            otp.sending = true;
          }
        },
        true
      );
    },
    fill(digits, from) {
      const chars = digits.slice(0, 6 - from).split("");
      chars.forEach((d, i) => otp.set(otp.cells[from + i], d));
      otp.sync();
      const next = from + chars.length;
      if (otp.code().length === 6) {
        otp.cells[5].focus();
        if (!otp.sending) $("#loginForm")?.requestSubmit?.();
      } else otp.focus(Math.min(next, 5));
    },
  };

  async function prepareMfa() {
    const listed = await db.auth.mfa.listFactors();
    const verified = (listed.data?.totp || []).find((item) => item.status === "verified");
    let factorId = verified?.id;
    const qr = $("#mfaQr");
    const secret = $("#mfaSecret");
    if (!factorId) {
      const enrolled = await db.auth.mfa.enroll({ factorType: "totp", friendlyName: "Drup Shop" });
      if (enrolled.error) throw enrolled.error;
      factorId = enrolled.data.id;
      const image = enrolled.data.totp?.qr_code || "";
      if (qr) {
        qr.src = image.startsWith("<svg") ? `data:image/svg+xml;utf8,${encodeURIComponent(image)}` : image;
        qr.classList.remove("hidden");
      }
      if (secret) secret.textContent = enrolled.data.totp?.secret || "";
    } else {
      qr?.classList.add("hidden");
      if (secret) secret.textContent = "";
    }
    const challenge = await db.auth.mfa.challenge({ factorId });
    if (challenge.error) throw challenge.error;
    state.mfaFactorId = factorId;
    state.mfaChallengeId = challenge.data.id;
    otp.init();
    otp.reset();
    $("#mfaBox")?.classList.remove("hidden");
    $("#loginSubmit").textContent = "تأیید کد";
    otp.focus(0);
  }

  async function finishAdminLogin() {
    localStorage.setItem("drup-browser-admin", ADMIN_EMAIL.toLowerCase());
    localStorage.setItem(ADMIN_UNTIL_KEY, String(Date.now() + ADMIN_REMEMBER_MS));
    scheduleAdminExpiry();
    const { data } = await db.auth.getSession();
    state.session = data.session;
    closeOverlay("loginOverlay");
    showAdmin(true);
    showToast("ورود موفق به پنل مدیریت", "success");
  }

  async function loginAdmin(event) {
    event.preventDefault();
    const errorBox = $("#loginError");
    errorBox.classList.add("hidden");
    if (state.mfaFactorId) {
      const code = ($("#mfaCode")?.value || "").replace(/\D/g, "");
      if (code.length !== 6) {
        showLoginError("کد ۶ رقمی اپ را وارد کن.");
        return;
      }
      const verified = await db.auth.mfa.verify({
        factorId: state.mfaFactorId,
        challengeId: state.mfaChallengeId,
        code,
      });
      if (verified.error) {
        otp.fail();
        showLoginError("کد درست نیست. کد تازه اپ را وارد کن.");
        return;
      }
      state.mfaFactorId = "";
      await otp.success();
      await finishAdminLogin();
      return;
    }

    const email = $("#adminEmail").value.trim();
    const password = $("#adminPass").value;
    const bound = browserAdminEmail();
    if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase() || (bound && bound !== email.toLowerCase())) {
      showLoginError("ایمیل این مرورگر با ایمیل واردشده یکی نیست.");
      return;
    }

    const { data, error } = await db.auth.signInWithPassword({ email, password });
    if (error || !data.session || data.user.email !== ADMIN_EMAIL) {
      if (data?.session) await db.auth.signOut();
      showLoginError("ایمیل یا رمز عبور نادرست است.");
      return;
    }

    try {
      await prepareMfa();
    } catch (mfaError) {
      console.error(mfaError);
      showLoginError("اتصال Authenticator انجام نشد. در Supabase گزینه MFA را روشن کن.");
    }
  }

  async function logoutAdmin() {
    const left = adminRememberLeft();
    if (state.session && left > 0) {
      // The login is remembered for one hour: leaving the panel keeps it, the logo opens the panel again.
      setStorefrontVisible(true);
      showAdmin(false);
      resetProductForm();
      showToast(`از پنل مدیریت خارج شدید. تا ${Math.ceil(left / 60000).toLocaleString("fa-IR")} دقیقهٔ دیگر بدون ورود مجدد وارد می‌شوید.`, "success");
      return;
    }
    await db.auth.signOut();
    state.session = null;
    setStorefrontVisible(true);
    showAdmin(false);
    resetProductForm();
    showToast("از پنل مدیریت خارج شدید.", "success");
  }

  const URGENT_ICON = `<svg class="urgent-ico" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M4.5 10v4a1 1 0 0 0 1 1H8l8 4V5L8 9H5.5a1 1 0 0 0-1 1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path><path d="M19.5 9.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg>`;

  async function toggleUrgent(productId, button) {
    const product = state.products.find((item) => item.id === productId);
    if (!product) return;
    const active = product.urgentUntil > Date.now();
    if (button) button.disabled = true;
    try {
      const { data, error } = await db.from("products").select("specs").eq("id", productId).single();
      if (error) throw error;
      let specs = String(data?.specs || "")
        .replace(/\[\[URGENT\]\][\s\S]*?\[\[\/URGENT\]\]\s*/g, "")
        .trim();
      if (!active) {
        const until = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
        specs = `[[URGENT]]\n${until}\n[[/URGENT]]\n${specs}`;
      }
      const { error: updateError } = await db.from("products").update({ specs }).eq("id", productId);
      if (updateError) throw updateError;
      showToast(
        active ? "فوری بودن محصول لغو شد." : "محصول به مدت ۲۴ ساعت در اول لیست قرار گرفت.",
        "success"
      );
      await loadProducts();
    } catch (error) {
      console.error(error);
      showToast("تغییر وضعیت فوری انجام نشد.", "error");
    } finally {
      if (button) button.disabled = false;
    }
  }

  const SPECIAL_ICON = `<svg class="special-ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M19 5 5 19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"></path><circle cx="7.5" cy="7.5" r="2.4" fill="none" stroke="currentColor" stroke-width="2"></circle><circle cx="16.5" cy="16.5" r="2.4" fill="none" stroke="currentColor" stroke-width="2"></circle></svg>`;

  function toAsciiDigits(value) {
    return String(value || "")
      .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
      .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
      .replace(/[^\d]/g, "");
  }

  function isSpecial(product) {
    const price = Number(product.price) || 0;
    const sale = Number(product.sale) || 0;
    if (!(sale > 0 && sale < price)) return false;
    // added by hand, or discounted by more than 35% (unless the admin removed it)
    return product.specialAt > 0 || (!product.noSpecial && (price - sale) * 100 > price * 35);
  }

  function specialOrder(product) {
    return product.specialAt || new Date(product.createdAt).getTime() || 0;
  }

  function specialItems() {
    return state.products.filter(isSpecial).sort((a, b) => specialOrder(b) - specialOrder(a));
  }

  function formatClock(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(total / 86400);
    const two = (n) => n.toLocaleString("fa-IR", { minimumIntegerDigits: 2, useGrouping: false });
    const clock = `${two(Math.floor((total % 86400) / 3600))}:${two(Math.floor((total % 3600) / 60))}:${two(total % 60)}`;
    return days ? `${days.toLocaleString("fa-IR")} روز و ${clock}` : clock;
  }

  const SPECIAL_DEFS = `<svg class="sp-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="spPaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ee2b2f"/><stop offset=".55" stop-color="#d71920"/><stop offset="1" stop-color="#b30f17"/></linearGradient>
    <linearGradient id="spShine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="spRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e5262c"/><stop offset="1" stop-color="#8f0b12"/></linearGradient>
    <linearGradient id="spWhite" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ffe6ec"/><stop offset="1" stop-color="#fff"/></linearGradient>
  </defs></svg>`;

  const SPECIAL_PCT = `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="url(#spWhite)" stroke-width="6" stroke-linecap="round"><path d="M50 10 14 54"/><circle cx="18.5" cy="18.5" r="8"/><circle cx="45.5" cy="45.5" r="8"/></g></svg>`;

  const stampCache = new Map();

  function spStamp(percent) {
    const pct = percent.toLocaleString("fa-IR");
    return `<img class="sp-stamp" data-pct="${pct}" alt="تخفیف ویژه ${pct} درصد" width="200" height="140">`;
  }

  function drawStamp(pct) {
    if (stampCache.has(pct)) return stampCache.get(pct);
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 280;
    const c = canvas.getContext("2d");
    c.scale(2, 2);
    c.strokeStyle = c.fillStyle = "#cf0a16";
    const frame = (x, y, w, h, r, line) => {
      c.lineWidth = line;
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.stroke();
    };
    frame(6, 6, 188, 128, 11, 7);
    frame(14.5, 14.5, 171, 111, 6, 1.6);
    c.textAlign = "center";
    c.direction = "rtl";
    c.font = "800 30px Vazirmatn, sans-serif";
    c.fillText("تخفیف ویژه", 100, 55);
    c.direction = "ltr";
    c.font = "800 62px Vazirmatn, sans-serif";
    c.fillText(`${pct}٪`, 100, 116);
    // worn ink: small holes punched at fixed pseudo-random places
    c.globalCompositeOperation = "destination-out";
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) {
      c.beginPath();
      c.arc(rand() * 200, rand() * 140, 0.35 + rand() * rand() * 1.8, 0, 7);
      c.fill();
    }
    const url = canvas.toDataURL("image/png");
    stampCache.set(pct, url);
    return url;
  }

  function paintStamps() {
    const paint = () => $$("#specialTrack img[data-pct]").forEach((img) => { img.src = drawStamp(img.dataset.pct); });
    if (document.fonts?.load) document.fonts.load("800 62px Vazirmatn", "تخفیف ۰۱۲۳۴۵۶۷۸۹").then(paint, paint);
    else paint();
  }

  // decorative animations rest while the row is being scrolled
  function restWhileScrolling(track) {
    let timer = 0;
    document.documentElement.classList.remove("sp-busy");
    track?.addEventListener("scroll", () => {
      if (!timer) document.documentElement.classList.add("sp-busy");
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = 0;
        document.documentElement.classList.remove("sp-busy");
      }, 220);
    }, { passive: true });
  }

  function spCard(product, index) {
    const price = Number(product.price) || 0;
    const sale = Number(product.sale) || 0;
    const percent = discountPercent(price, sale);
    const fallback = fallbackImage(product.name);
    const cover = escapeHtml(product.covers[0] || product.image || fallback);
    const timer = product.specialEnd > 0
      ? `<div class="sp-timer" data-sp-end="${product.specialEnd}"><span>${formatClock(product.specialEnd - Date.now())}</span></div>`
      : "";
    return `
      <article class="sp-card" data-detail="${product.id}" tabindex="0" role="button" aria-label="${escapeHtml(product.name)}" style="--i:${Math.min(index, 8)}">
        <div class="sp-media">
          <img src="${cover}" alt="${escapeHtml(product.name)}" width="232" height="232" loading="eager" decoding="async" data-fb="${fallback}" onerror="drupImgRetry(this)">
          ${spStamp(percent)}
        </div>
        <div class="sp-body">
          <h3>${escapeHtml(product.name)}</h3>
          ${timer}
          <div class="sp-prices">
            <span class="price-old">${formatPrice(price)} تومان</span>
            <span class="price-now">${formatPrice(sale)} <small class="price-unit">تومان</small></span>
          </div>
        </div>
      </article>`;
  }

  let specialClock = 0;

  function startSpecialClock() {
    clearInterval(specialClock);
    specialClock = 0;
    if (!$("[data-sp-end]")) return;
    specialClock = setInterval(() => {
      const now = Date.now();
      let finished = false;
      $$("[data-sp-end]").forEach((box) => {
        const left = Number(box.dataset.spEnd) - now;
        if (left <= 0) {
          finished = true;
          return;
        }
        const label = box.firstElementChild;
        if (label) label.textContent = formatClock(left);
      });
      if (finished) {
        clearInterval(specialClock);
        specialClock = 0;
        expireSpecials();
      }
    }, 1000);
  }

  function expireSpecials() {
    const now = Date.now();
    let changed = false;
    state.products.forEach((product) => {
      if (product.specialAt > 0 && product.specialEnd > 0 && product.specialEnd <= now) {
        if (product.specialPrevPrice) product.price = product.specialPrevPrice;
        product.sale = product.specialPrevSale;
        product.specialAt = 0;
        product.specialEnd = 0;
        product.specialExpired = true;
        changed = true;
      }
    });
    if (!changed) return;
    renderStore($("#publicSearch")?.value || "");
    renderSpecial();
    renderAdmin();
    settleExpiredSpecials();
  }

  function isAdminSession() {
    return !!state.session && String(state.session.user?.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase();
  }

  let settling = false;

  async function settleExpiredSpecials() {
    if (settling || !isAdminSession()) return;
    const stale = state.products.filter((product) => product.specialExpired);
    if (!stale.length) return;
    settling = true;
    for (const product of stale) {
      try {
        const sale = Number(product.sale) || 0;
        await rewriteSpecs(
          product.id,
          (clean) => (sale > 0 ? `[[SALE]]\n${sale}\n[[/SALE]]\n${clean}` : clean),
          product.specialPrevPrice ? { price: product.specialPrevPrice } : null
        );
        product.specialExpired = false;
        product.specialRaw = "";
      } catch (error) {
        console.error(error);
      }
    }
    settling = false;
  }

  function renderSpecial() {
    const wrap = $("#specialWrap");
    if (!wrap) return;
    const items = specialItems();
    if (!items.length) {
      clearInterval(specialClock);
      specialClock = 0;
      wrap.classList.add("hidden");
      wrap.innerHTML = "";
      return;
    }
    wrap.classList.remove("hidden");
    wrap.innerHTML = `
      <section class="special" aria-label="تخفیف ویژه">
        ${SPECIAL_DEFS}
        <span class="special-pct" aria-hidden="true">${SPECIAL_PCT}</span>
        <div class="special-head"><h2>تخفیف ویژه</h2></div>
        <div class="special-track" id="specialTrack">${items.map((item, index) => spCard(item, index)).join("")}</div>
      </section>`;
    paintStamps();
    restWhileScrolling($("#specialTrack"));
    startSpecialClock();
  }

  function openSpecialDialog(product) {
    state.specialTarget = product.id;
    $("#specialName").textContent = product.name;
    $("#specialOrigPrice").value = Number(product.price) ? String(Number(product.price)) : "";
    const input = $("#specialPrice");
    input.value = isSpecial(product) ? String(Number(product.sale)) : "";
    const left = product.specialEnd - Date.now();
    const minutes = left > 0 ? Math.ceil(left / 60000) : 0;
    $("#specialDays").value = minutes >= 1440 ? String(Math.floor(minutes / 1440)) : "";
    $("#specialHours").value = minutes % 1440 >= 60 ? String(Math.floor((minutes % 1440) / 60)) : "";
    $("#specialMins").value = minutes % 60 ? String(minutes % 60) : "";
    $("#specialRemove").classList.toggle("hidden", !isSpecial(product));
    updateSpecialPreview();
    openOverlay("specialOverlay");
    setTimeout(() => input.focus(), 80);
  }

  function readSpecialForm() {
    const num = (selector) => Number(toAsciiDigits($(selector).value)) || 0;
    return {
      price: num("#specialOrigPrice"),
      sale: num("#specialPrice"),
      duration: (num("#specialDays") * 1440 + num("#specialHours") * 60 + num("#specialMins")) * 60000,
    };
  }

  function specialFormError({ price, sale }) {
    if (!price) return "قیمت اصلی را وارد کنید.";
    if (!sale) return "قیمت تخفیف‌خورده را وارد کنید.";
    if (sale >= price) return "قیمت تخفیف‌خورده باید کمتر از قیمت اصلی باشد.";
    return "";
  }

  function updateSpecialPreview() {
    const form = readSpecialForm();
    const box = $("#specialPreview");
    const error = $("#specialError");
    const problem = specialFormError(form);
    error.textContent = form.sale ? problem : "";
    if (problem) {
      box.innerHTML = `درصد تخفیف: <b>—</b>`;
      return;
    }
    const percent = discountPercent(form.price, form.sale);
    const ends = form.duration
      ? ` · پایان: <b>${new Date(Date.now() + form.duration).toLocaleString("fa-IR", { dateStyle: "medium", timeStyle: "short" })}</b>`
      : " · بدون زمان پایان";
    box.innerHTML = `قیمت جدید: <b>${formatPrice(form.sale)} تومان</b> · درصد تخفیف: <b class="sm-pct">${percent.toLocaleString("fa-IR")}٪</b>${ends}`;
  }

  async function rewriteSpecs(productId, mutate, extra = null) {
    const { data, error } = await db.from("products").select("specs").eq("id", productId).single();
    if (error) throw error;
    const clean = String(data?.specs || "")
      .replace(/\[\[(SALE|SPECIAL)\]\][\s\S]*?\[\[\/\1\]\]\s*/g, "")
      .trim();
    const { error: updateError } = await db
      .from("products")
      .update({ specs: mutate(clean), ...(extra || {}) })
      .eq("id", productId);
    if (updateError) throw updateError;
  }

  async function saveSpecial() {
    const product = state.products.find((item) => item.id === state.specialTarget);
    if (!product) return;
    const form = readSpecialForm();
    const problem = specialFormError(form);
    if (problem) {
      $("#specialError").textContent = problem;
      return;
    }
    const button = $("#specialSave");
    button.disabled = true;
    try {
      const active = product.specialAt > 0;
      const prevPrice = active
        ? product.specialPrevPrice || Number(product.price) || form.price
        : Number(product.price) || form.price;
      const prevSale = active ? product.specialPrevSale : Number(product.sale) || 0;
      const now = Date.now();
      const record = JSON.stringify({
        at: active && product.specialAtIso ? product.specialAtIso : new Date(now).toISOString(),
        end: form.duration ? new Date(now + form.duration).toISOString() : "",
        p: prevPrice,
        s: prevSale,
      });
      await rewriteSpecs(
        product.id,
        (clean) => `[[SALE]]\n${form.sale}\n[[/SALE]]\n[[SPECIAL]]\n${record}\n[[/SPECIAL]]\n${clean.replace(/\[\[NOSPECIAL\]\][\s\S]*?\[\[\/NOSPECIAL\]\]\s*/g, "")}`,
        { price: form.price }
      );
      closeOverlay("specialOverlay");
      showToast("محصول در بخش تخفیف ویژه قرار گرفت.", "success");
      await loadProducts();
    } catch (error) {
      console.error(error);
      showToast("ثبت در بخش تخفیف ویژه انجام نشد.", "error");
    } finally {
      button.disabled = false;
    }
  }

  async function removeSpecial() {
    const product = state.products.find((item) => item.id === state.specialTarget);
    if (!product) return;
    const button = $("#specialRemove");
    button.disabled = true;
    try {
      const sale = Number(product.specialAt > 0 ? product.specialPrevSale : product.sale) || 0;
      await rewriteSpecs(
        product.id,
        (clean) => {
          const rest = clean.replace(/\[\[NOSPECIAL\]\][\s\S]*?\[\[\/NOSPECIAL\]\]\s*/g, "");
          const next = `[[NOSPECIAL]]\n1\n[[/NOSPECIAL]]\n${rest}`;
          return sale > 0 ? `[[SALE]]\n${sale}\n[[/SALE]]\n${next}` : next;
        },
        product.specialPrevPrice ? { price: product.specialPrevPrice } : null
      );
      closeOverlay("specialOverlay");
      showToast("محصول از بخش تخفیف ویژه حذف شد و قیمت‌های قبلی برگشت.", "success");
      await loadProducts();
    } catch (error) {
      console.error(error);
      showToast("حذف از بخش تخفیف ویژه انجام نشد.", "error");
    } finally {
      button.disabled = false;
    }
  }

  async function deleteProduct() {
    const productId = state.pendingDeleteId;
    if (!productId) return;

    const { error } = await db.from("products").delete().eq("id", productId);

    if (error) {
      console.error(error);
      showToast("حذف محصول انجام نشد.", "error");
      return;
    }

    if ($("#editId").value === productId) resetProductForm();

    state.pendingDeleteId = null;
    closeOverlay("confirmOverlay");
    showToast("محصول حذف شد.", "success");
    await loadProducts();
  }

  function searchByCode() {
    const productCode = $("#codeSearch").value.trim();
    const result = $("#codeResult");

    if (!productCode) {
      result.innerHTML = "";
      return;
    }

    const product = state.products.find((item) => {
      return item.code === productCode || formatCode(item.code) === formatCode(productCode);
    });

    if (!product) {
      result.innerHTML = `
        <div class="empty" style="margin-bottom:12px">
          محصولی با این کد ۱۰ رقمی پیدا نشد.
        </div>
      `;
      return;
    }

    result.innerHTML = `
      <div class="item" style="margin-bottom:12px">
        <img src="${escapeHtml(product.image || fallbackImage(product.name))}" alt="">
        <div>
          <h4>${escapeHtml(product.name)}</h4>
          <small>
            کد ${formatCode(product.code)}
            · ${formatPrice(product.price)} تومان
            · ${product.stock === "in" ? "موجود" : "ناموجود"}
          </small>
          ${likeAdder(product)}
        </div>
        <button class="btn ghost tiny" type="button" data-edit="${product.id}">ویرایش</button>
      </div>
    `;
  }

  let signupMap, orderMap, signupMarker, orderMarker;

  function destroyMap(map) {
    if (!map) return;
    try { map.off(); map.remove(); } catch (e) {}
  }

  // Leaflet (script + css) is only downloaded when a map is actually opened, not on every page view.
  let leafletPromise = null;
  function ensureLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    if (leafletPromise) return leafletPromise;
    leafletPromise = new Promise((resolve, reject) => {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      css.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
      css.crossOrigin = "";
      document.head.appendChild(css);
      const js = document.createElement("script");
      js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      js.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
      js.crossOrigin = "";
      js.onload = () => resolve(window.L);
      js.onerror = () => {
        leafletPromise = null;
        reject(new Error("LEAFLET_LOAD_FAILED"));
      };
      document.head.appendChild(js);
    });
    return leafletPromise;
  }

  async function initSignupMap() {
    const el = document.getElementById("signupMap");
    if (!el) return;
    try { await ensureLeaflet(); } catch (e) { console.error(e); return; }
    destroyMap(signupMap);
    signupMap = null;
    signupMarker = null;
    el.innerHTML = "";
    if (el._leaflet_id) delete el._leaflet_id;
    signupMap = L.map(el, { preferCanvas: true, zoomControl: true }).setView([35.6892, 51.3890], 11);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
      detectRetina: true
    }).addTo(signupMap);
    signupMap.on("click", onMapClick("signup"));
    setTimeout(() => signupMap?.invalidateSize(), 150);
  }

  async function initOrderMap(lat, lng) {
    const el = document.getElementById("orderMap");
    if (!el) return;
    try { await ensureLeaflet(); } catch (e) { console.error(e); return; }
    destroyMap(orderMap);
    orderMap = null;
    orderMarker = null;
    el.innerHTML = "";
    if (el._leaflet_id) delete el._leaflet_id;
    const viewLat = Number(lat) || 35.6892;
    const viewLng = Number(lng) || 51.3890;
    const zoom = lat && lng ? 15 : 11;
    orderMap = L.map(el, { preferCanvas: true, zoomControl: true }).setView([viewLat, viewLng], zoom);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
      detectRetina: true
    }).addTo(orderMap);
    orderMap.on("click", onMapClick("order"));
    if (lat && lng) {
      orderMarker = L.marker([viewLat, viewLng]).addTo(orderMap);
    }
    setTimeout(() => orderMap?.invalidateSize(), 150);
  }

  function onMapClick(which) {
    return async function (e) {
      const { lat, lng } = e.latlng;
      const map = which === "signup" ? signupMap : orderMap;
      const markerRef = which === "signup" ? signupMarker : orderMarker;
      if (markerRef) markerRef.remove();
      const marker = L.marker([lat, lng]).addTo(map);
      if (which === "signup") signupMarker = marker;
      else orderMarker = marker;
      const latInput = which === "signup" ? $("#signupLat") : $("#orderLat");
      const lngInput = which === "signup" ? $("#signupLng") : $("#orderLng");
      if (latInput) latInput.value = lat;
      if (lngInput) lngInput.value = lng;
      if (which === "order") {
        const addr = await reverseGeocode(lat, lng);
        if (addr && $("#orderAddressInput")) $("#orderAddressInput").value = addr;
      }
      if (which === "signup") {
        const addr = await reverseGeocode(lat, lng);
        if (addr && $("#signupAddress")) $("#signupAddress").value = addr;
      }
    };
  }

  function placeSignupMarker(lat, lng) {
    if (!signupMap || !window.L) return;
    if (signupMarker) signupMarker.remove();
    signupMarker = L.marker([lat, lng]).addTo(signupMap);
    if ($("#signupLat")) $("#signupLat").value = lat;
    if ($("#signupLng")) $("#signupLng").value = lng;
  }

  // «موقعیت من» in the signup page: shows the user's current position on the map and writes it into the address field
  async function locateSignup() {
    const button = $("#signupLocate");
    if (!navigator.geolocation) {
      showToast("مرورگر شما موقعیت‌یابی را پشتیبانی نمی‌کند.", "error");
      return;
    }
    if (button) button.disabled = true;
    try {
      let position;
      try {
        position = await window.DrupGeo.getPosition();
      } catch (error) {
        showToast(window.DrupGeo.positionErrorText(error), "error");
        return;
      }
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      if (!signupMap) await initSignupMap();
      if (!signupMap) {
        showToast("نقشه بارگذاری نشد. دوباره تلاش کنید.", "error");
        return;
      }
      placeSignupMarker(lat, lng);
      signupMap.setView([lat, lng], 17);
      const addr = await reverseGeocode(lat, lng);
      if (addr && $("#signupAddress")) $("#signupAddress").value = addr;
      else showToast("موقعیت روی نقشه ثبت شد؛ آدرس را خودتان بنویسید.", "success");
    } catch (error) {
      showToast("خطا در گرفتن موقعیت؛ دوباره تلاش کنید.", "error");
    } finally {
      if (button) button.disabled = false;
    }
  }

  function scrollToSignupMap() {
    $("#signupMapField")?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => signupMap?.invalidateSize(), 350);
  }

  function placeOrderMarker(lat, lng) {
    if (!orderMap || !window.L) return;
    if (orderMarker) orderMarker.remove();
    orderMarker = L.marker([lat, lng]).addTo(orderMap);
    if ($("#orderLat")) $("#orderLat").value = lat;
    if ($("#orderLng")) $("#orderLng").value = lng;
  }

  function setOrderAddressError(on) {
    $("#orderAddressInput")?.classList.toggle("is-invalid", on);
    $("#orderAddrErr")?.classList.toggle("hidden", !on);
  }

  // «یافتن آدرس روی نقشه» in the order page: finds the typed exact address on the map
  async function orderFindOnMap() {
    const input = $("#orderAddressInput");
    const address = (input?.value || "").trim();
    if (!address) {
      setOrderAddressError(true);
      input?.focus();
      return;
    }
    setOrderAddressError(false);
    const button = $("#orderFindOnMap");
    if (button) button.disabled = true;
    try {
      if (!orderMap) await initOrderMap();
      if (!orderMap) {
        showToast("نقشه بارگذاری نشد. دوباره تلاش کنید.", "error");
        return;
      }
      const point = window.DrupGeo ? await window.DrupGeo.forward("", address) : null;
      if (!point) {
        showToast("این آدرس روی نقشه پیدا نشد؛ روی نقشه بزنید تا موقعیت را انتخاب کنید.", "error");
        return;
      }
      placeOrderMarker(point.lat, point.lng);
      orderMap.setView([point.lat, point.lng], point.approx ? 15 : 17);
    } finally {
      if (button) button.disabled = false;
    }
  }

  // «موقعیت من» in the order page: shows the user's current position on the map
  async function orderLocate() {
    const button = $("#orderLocate");
    if (!navigator.geolocation) {
      showToast("مرورگر شما موقعیت‌یابی را پشتیبانی نمی‌کند.", "error");
      return;
    }
    if (button) button.disabled = true;
    try {
      let position;
      try {
        position = await window.DrupGeo.getPosition();
      } catch (error) {
        showToast(window.DrupGeo.positionErrorText(error), "error");
        return;
      }
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      if (!orderMap) await initOrderMap();
      if (!orderMap) {
        showToast("نقشه بارگذاری نشد. دوباره تلاش کنید.", "error");
        return;
      }
      placeOrderMarker(lat, lng);
      orderMap.setView([lat, lng], 17);
      setOrderAddressError(false);
      const addr = await reverseGeocode(lat, lng);
      if (addr && $("#orderAddressInput")) $("#orderAddressInput").value = addr;
    } catch (error) {
      showToast("خطا در گرفتن موقعیت؛ دوباره تلاش کنید.", "error");
    } finally {
      if (button) button.disabled = false;
    }
  }

  async function reverseGeocode(lat, lng) {
    if (window.DrupGeo) return window.DrupGeo.reverse(lat, lng);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=fa`);
      if (!res.ok) return "";
      const data = await res.json();
      return data.display_name || "";
    } catch {
      return "";
    }
  }

  function updateOrderTotal(product) {
    const cart = getCart();
    let total = 0;
    if (cart.length) {
      total = cart.reduce((sum, item) => {
        const p = state.products.find((x) => x.id === item.id);
        const price = p ? unitPrice(p) : (Number(item.price) || 0);
        return sum + price * item.qty;
      }, 0);
    } else if (product) {
      total = unitPrice(product);
    }
    if ($("#orderTotalPrice")) $("#orderTotalPrice").textContent = formatPrice(total) + " تومان";
  }

  async function submitOrder(event) {
    event.preventDefault();
    const product = state.pendingOrderProduct;
    if (!product) {
      showToast("محصول انتخاب نشده.", "error");
      return;
    }
    const qty = Math.max(1, Number($("#orderQtyInput")?.value) || 1);
    const name = $("#orderNameInput")?.value.trim() || "";
    const phone = normalizePhone($("#orderPhoneInput")?.value || "");
    const email = ($("#orderEmailInput")?.value || "").trim();
    const city = ($("#orderCityInput")?.value || "").trim();
    const addressBase = ($("#orderAddressInput")?.value || "").trim();
    const orderPlaque = ($("#orderPlaque")?.value || "").trim();
    const orderUnit = ($("#orderUnit")?.value || "").trim();
    const orderPostal = normalizePhone($("#orderPostal")?.value || "");
    if (orderPostal && orderPostal.length !== 10) {
      showToast("کدپستی باید ۱۰ رقم باشد (یا خالی بماند).", "error");
      return;
    }
    const addressExtra = [
      orderPlaque && `پلاک ${orderPlaque}`,
      orderUnit && `واحد ${orderUnit}`,
      orderPostal && `کدپستی ${orderPostal}`,
    ]
      .filter(Boolean)
      .filter((part) => !addressBase.includes(part))
      .join("، ");
    const address = (addressBase && addressExtra ? `${addressBase}، ${addressExtra}` : addressBase).slice(0, 400);
    const lat = $("#orderLat")?.value || "";
    const lng = $("#orderLng")?.value || "";
    const file = $("#orderReceipt")?.files?.[0];
    if (!name || !isValidPhone(phone) || !city || !address || !file) {
      showToast("لطفاً همه فیلدهای لازم و عکس رسید را وارد کنید.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("حجم عکس باید حداکثر ۵ مگابایت باشد.", "error");
      return;
    }
    const customer = currentUser();
    const customerPhone = normalizePhone(customer?.phone || "");
    if (!isValidPhone(customerPhone)) {
      showToast("برای ثبت سفارش ابتدا وارد حساب کاربری شوید.", "error");
      return;
    }
    const allowedReceiptTypes = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
    const receiptExt = allowedReceiptTypes[file.type];
    if (!receiptExt) {
      showToast("عکس رسید باید با فرمت JPG، PNG یا WEBP باشد.", "error");
      return;
    }
    const cart = getCart();
    const items = cart.length
      ? cart.map((item) => ({ id: item.id, qty: Math.max(1, Math.min(99, Number(item.qty) || 1)) }))
      : [{ id: product.id, qty }];
    const addrMode = state.orderAddrMode === "self" ? "self" : "other";
    const latNum = lat !== "" && lng !== "" && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) ? Number(lat) : null;
    const lngNum = latNum === null ? null : Number(lng);
    const orderErrors = {
      INVALID_PHONE: "شماره تماس معتبر نیست.",
      INVALID_QUANTITY: "تعداد محصول معتبر نیست.",
      INVALID_NAME: "نام باید بین ۲ تا ۶۰ حرف باشد.",
      INVALID_CITY: "نام شهر باید بین ۲ تا ۶۰ حرف باشد.",
      INVALID_ADDRESS: "آدرس باید حداقل ۵ حرف باشد.",
      INVALID_LOCATION: "موقعیت روی نقشه معتبر نیست.",
      INVALID_RECEIPT: "آپلود رسید معتبر نبود. دوباره تلاش کنید.",
      NOT_REGISTERED: "حساب کاربری شما پیدا نشد. دوباره وارد شوید.",
      PRODUCT_NOT_FOUND: "این محصول دیگر موجود نیست.",
      OUT_OF_STOCK: "موجودی این محصول تمام شده است.",
      RECEIPT_NOT_FOUND: "رسید آپلود نشد. دوباره تلاش کنید.",
      INVALID_GROUP: "ثبت گروهی سفارش معتبر نبود. دوباره تلاش کنید.",
      FORBIDDEN: "نشست ورود شما منقضی شده است. از حساب خارج و دوباره وارد شوید.",
      RATE_LIMITED: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
    };
    const submitBtn = event.submitter || $("#orderForm button[type='submit']");
    if (submitBtn) submitBtn.disabled = true;
    setOrderLoading(true);
    const doneIds = [];
      const createdRows = [];
    let failure = "";
    try {
      // the order is only accepted for a signed-in customer, so the customer's own session is made sure of first
      const { data: currentSession } = await db.auth.getSession();
      if (!currentSession?.session) await restoreCustomerSession();
      // the receipt becomes a small WebP picture; if the browser cannot convert it the original is sent
      const webp = await receiptToWebp(file);
      const uploadBody = webp || file;
      const uploadType = webp ? "image/webp" : file.type;
      const uploadExt = webp ? "webp" : receiptExt;
      // One checkout = one group_id and one receipt upload shared by all its products.
      const groupId = crypto.randomUUID();
      const receiptPath = `receipts/${crypto.randomUUID()}/receipt-${Date.now()}.${uploadExt}`;
      const up = await db.storage.from("order-receipts").upload(receiptPath, uploadBody, {
        contentType: uploadType,
        cacheControl: "3600",
        upsert: false,
      });
      if (up.error) {
        console.error(up.error);
        failure = "آپلود رسید انجام نشد. دوباره تلاش کنید.";
      } else {
        for (const item of items) {
          const { data: created, error } = await db.rpc("create_order", {
            p_phone: customerPhone,
            p_product_id: item.id,
            p_quantity: item.qty,
            p_name: name,
            p_recipient_phone: phone,
            p_city: city,
            p_address: address,
            p_lat: latNum,
            p_lng: lngNum,
            p_mode: addrMode,
            p_receipt_path: receiptPath,
            p_group: groupId,
          });
          if (error) {
            console.error(error);
            const code = Object.keys(orderErrors).find((key) => String(error.message || "").includes(key));
            failure = code ? orderErrors[code] : "ثبت سفارش در سرور انجام نشد. دوباره تلاش کنید.";
            break;
          }
          doneIds.push(item.id);
        createdRows.push(created);
        }
      }
    } catch (err) {
      console.error(err);
      failure = "ثبت سفارش انجام نشد. اتصال اینترنت را بررسی کنید.";
    }
    setOrderLoading(false);
    if (submitBtn) submitBtn.disabled = false;
    if (failure) {
      if (doneIds.length && cart.length) {
        saveCart(cart.filter((item) => !doneIds.includes(item.id)));
        failure += " (بخشی از سفارش‌ها ثبت شد؛ محصولات ثبت‌شده از سبد حذف شدند.)";
      }
      showToast(failure, "error");
      return;
    }
    try {
        const mailCustomer = currentUser() || {};
        const mailItems = (cart.length ? cart : [{ name: product.name, code: product.code, price: unitPrice(product), qty }]).map((it) => ({
          name: it.name,
          code: it.code,
          qty: it.qty,
          price: it.price,
        }));
        window.DrupOrderNotify?.send({
          to: (state.info && state.info.email) || INFO_DEFAULTS.email,
          customerName: mailCustomer.name || name,
          customerPhone: mailCustomer.phone || phone,
          customerEmail: mailCustomer.email || email,
          recipientName: name,
          recipientPhone: phone,
          city,
          address,
          items: mailItems,
          orderNos: createdRows.map((row) => row && row.order_no).filter(Boolean).join("، "),
        });
      } catch (mailErr) {
        console.error("order notification failed", mailErr);
      }
      localStorage.removeItem("drup-cart");
    updateCartBadge();
    // after a successful order the customer leaves the order page and lands on the main page
    $("#orderPage")?.classList.add("hidden");
    if (isRegistered()) $("#floatCart")?.classList.remove("hidden");
    setStorefrontVisible(true);
    history.replaceState({}, "", "./");
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    $("#orderSuccess")?.classList.add("open");
    showToast("سفارش شما با موفقیت ثبت شد ✓", "success");
  }

  async function doLogout() {
    $("#logoutConfirm")?.classList.add("hidden");
    forgetCustomerSession();
    localStorage.removeItem("drup-shop-authenticated");
    localStorage.removeItem("drup-shop-user");
    await db.auth.signOut();
    closeAccountModal();
    updateAuthUI();
    $("#userOrdersPage")?.classList.add("hidden");
    setStorefrontVisible(true);
    history.replaceState({}, "", "./");
    showToast("از حساب کاربری خارج شدید.", "success");
  }

  function askLogout() {
    $("#logoutConfirm")?.classList.remove("hidden");
  }

  // The payment receipt is shrunk and converted to WebP in the browser before it is uploaded.
  // Returns a WebP Blob, or null when the browser cannot do it (the original file is then uploaded).
  async function receiptToWebp(file, maxSide = 1600, quality = 0.8) {
    try {
      let source;
      let width;
      let height;
      if (typeof createImageBitmap === "function") {
        try {
          source = await createImageBitmap(file, { imageOrientation: "from-image" });
        } catch {
          source = await createImageBitmap(file);
        }
        width = source.width;
        height = source.height;
      } else {
        const url = URL.createObjectURL(file);
        try {
          source = await new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = url;
          });
        } finally {
          URL.revokeObjectURL(url);
        }
        width = source.naturalWidth;
        height = source.naturalHeight;
      }
      if (!width || !height) return null;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      if (typeof source.close === "function") source.close();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
      if (!blob || blob.type !== "image/webp" || !blob.size) return null;
      // an original that is already a smaller WebP stays as it is
      if (file.type === "image/webp" && file.size <= blob.size) return null;
      return blob;
    } catch (err) {
      console.error("receipt conversion failed", err);
      return null;
    }
  }

  function setOrderLoading(on) {
    const box = $("#orderLoading");
    if (!box) return;
    box.classList.toggle("hidden", !on);
    document.body.setAttribute("aria-busy", on ? "true" : "false");
  }

  async function compressImage(file, maxW = 1600, quality = 0.82) {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        let w = img.width, h = img.height;
        if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob((blob) => {
          if (!blob) return resolve(file);
          const out = new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
          resolve(out);
        }, "image/jpeg", quality);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }

  function openAccountModal() {
    const user = currentUser();
    if (!user) return;
    $("#accountAvatarLetter").textContent = (user.name || "م").trim().charAt(0);
    $("#accountName").textContent = user.name || "";
    const modal = $("#accountModal");
    if (modal) {
      modal.classList.remove("hidden");
      modal.classList.add("open");
    }
  }

  function closeAccountModal() {
    const modal = $("#accountModal");
    if (modal) {
      modal.classList.remove("open");
    }
  }

  async function showUserOrders() {
    const user = currentUser();
    if (!user) return;
    setStorefrontVisible(false);
    $("#orderPage")?.classList.add("hidden");
    $("#signupPage")?.classList.add("hidden");
    $("#userOrdersPage")?.classList.remove("hidden");
    history.pushState({ page: "my-orders" }, "", "/?view=my-orders");
    const list = $("#userOrderList");
    if (!list) return;
    list.innerHTML = `<div class="empty">در حال بارگذاری...</div>`;
    const render = (rows) => {
      const groups = groupOrderRows(rows);
      if (!groups.length) {
        list.innerHTML = `<div class="empty">هنوز سفارشی ثبت نکرده‌اید.</div>`;
        return;
      }
      list.innerHTML = groups.map((g) => {
        const open = state.openUserOrders.has(String(g.id));
        const rejected = orderStatusKey(g.status) === "rejected" && g.reject_reason;
        return `
        <article class="uo-card${open ? " open" : ""}" data-uo-toggle="${escapeHtml(g.id)}" role="button" tabindex="0" aria-expanded="${open}">
          <div class="uo-head">
            <div class="uo-title"><span>سفارش شماره</span><b>${escapeHtml(formatPrice(g.order_no))}</b></div>
            <span class="uo-chevron" aria-hidden="true"></span>
          </div>
          <div class="uo-summary">
            <div class="uo-row"><span>تعداد محصولات</span><b>${escapeHtml(formatPrice(g.rows.length))}</b></div>
            <div class="uo-row"><span>تاریخ ثبت</span><b>${g.created_at ? escapeHtml(new Date(g.created_at).toLocaleString("fa-IR")) : "-"}</b></div>
            <div class="uo-row uo-total"><span>مبلغ کل</span><b>${formatPrice(g.total)} تومان</b></div>
          </div>
          <div class="uo-status">
            ${orderStatusBadge(g.status)}
            ${orderStatusKey(g.status) === "shipped" && !state.deliveredGroups.has(String(g.id)) ? `<button class="uo-deliver" type="button" data-deliver="${escapeHtml(g.id)}">سفارش رو تحویل گرفتی؟</button>` : orderStatusKey(g.status) === "shipped" ? `<div class="uo-received"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><b>تحویل گرفته شد✓</b></div>` : ""}
          </div>
          ${rejected ? `<div class="uo-reject"><b>پیام فروشگاه</b><p>${escapeHtml(g.reject_reason)}</p></div>` : ""}
          <div class="uo-hint">${open ? "بستن مشخصات محصولات" : "مشاهده مشخصات محصولات"}</div>
          <div class="uo-details">
            ${g.rows.map((o) => `
              <div class="uo-item">
                <img src="${escapeHtml(orderImageOf(o))}" alt="${escapeHtml(o.product_name || "")}" loading="lazy">
                <div class="uo-item-info">
                  <h4>${escapeHtml(o.product_name || "محصول")}</h4>
                  <div class="uo-row"><span>کد محصول</span><b dir="ltr">${escapeHtml(formatCode(o.product_code))}</b></div>
                  <div class="uo-row"><span>تعداد</span><b>${escapeHtml(formatPrice(o.quantity))}</b></div>
                  <div class="uo-row"><span>قیمت هر عدد</span><b>${formatPrice(o.unit_price)} تومان</b></div>
                  <div class="uo-row"><span>جمع این محصول</span><b>${formatPrice(o.total_price)} تومان</b></div>
                </div>
              </div>`).join("")}
          </div>
        </article>`;
      }).join("");
    };
    const load = async (first) => {
      const { data: current } = await db.auth.getSession();
      if (!current?.session) await restoreCustomerSession();
      const phoneArg = { p_phone: normalizePhone(user.phone) };
      let { data, error } = await db.rpc("get_customer_orders", phoneArg);
      if (error && /FORBIDDEN/.test(error.message || "") && (await restoreCustomerSession())) {
        ({ data, error } = await db.rpc("get_customer_orders", phoneArg));
      }
      if (error) {
        console.error("my orders failed", error);
        if (first) {
          list.innerHTML = `<div class="empty">${/FORBIDDEN/.test(error.message || "")
            ? "نشست ورود شما منقضی شده است. از حساب خارج و دوباره وارد شوید."
            : "دریافت سفارش‌ها انجام نشد. اتصال اینترنت را بررسی کنید."}</div>`;
        }
        return;
      }
      try {
        const done = await db.rpc("get_delivered_groups", phoneArg);
        if (!done.error && Array.isArray(done.data)) {
          done.data.forEach((item) => state.deliveredGroups.add(String(item && typeof item === "object" ? item.group_id ?? Object.values(item)[0] : item)));
        }
      } catch {}
      render(Array.isArray(data) ? data : []);
    };
    await load(true);
    clearInterval(state.userOrdersTimer);
    state.userOrdersTimer = setInterval(() => {
      const page = $("#userOrdersPage");
      if (!page || page.classList.contains("hidden")) {
        clearInterval(state.userOrdersTimer);
        return;
      }
      load(false);
    }, 30000);
  }

  function openDeliveryAsk(groupId) {
    state.pendingDeliveryId = String(groupId);
    $("#deliveryAsk")?.classList.remove("hidden");
    $("#deliveryNotice")?.classList.add("hidden");
    const yes = $("#deliveryYes");
    if (yes) yes.disabled = false;
    openOverlay("deliveryOverlay");
  }

  async function confirmDelivery() {
    const groupId = state.pendingDeliveryId;
    const user = currentUser();
    if (!groupId || !user) return;
    const yes = $("#deliveryYes");
    if (yes) yes.disabled = true;
    const args = { p_phone: normalizePhone(user.phone), p_group: groupId };
    let { data, error } = await db.rpc("confirm_order_delivery", args);
    if (error && /FORBIDDEN/.test(error.message || "") && (await restoreCustomerSession())) {
      ({ data, error } = await db.rpc("confirm_order_delivery", args));
    }
    if (yes) yes.disabled = false;
    if (error || data === false) {
      console.error("delivery confirm failed", error);
      showToast("ثبت تحویل سفارش انجام نشد. دوباره تلاش کنید.", "error");
      return;
    }
    state.deliveredGroups.add(groupId);
    document.querySelectorAll("[data-deliver]").forEach((btn) => {
      if (btn.dataset.deliver === groupId) btn.remove();
    });
    closeOverlay("deliveryOverlay");
    showToast("ممنون! تحویل سفارش ثبت شد ✓", "success");
  }

  function toggleUserOrderCard(card) {
    const id = String(card.dataset.uoToggle);
    const open = !state.openUserOrders.has(id);
    if (open) state.openUserOrders.add(id);
    else state.openUserOrders.delete(id);
    card.classList.toggle("open", open);
    card.setAttribute("aria-expanded", String(open));
    const hint = card.querySelector(".uo-hint");
    if (hint) hint.textContent = open ? "بستن مشخصات محصولات" : "مشاهده مشخصات محصولات";
  }

  function bindEvents() {
    document.querySelectorAll(".admin-col .box.luxury-form").forEach((box) => {
      const h3 = box.querySelector("h3");
      if (!h3) return;
      if (h3.parentNode === box && !box.querySelector(":scope > .lf-body")) {
        const body = document.createElement("div");
        const inner = document.createElement("div");
        body.className = "lf-body";
        inner.className = "lf-inner";
        while (h3.nextSibling) inner.appendChild(h3.nextSibling);
        body.appendChild(inner);
        box.appendChild(body);
      }
      box.classList.add("collapsed");
      h3.setAttribute("role", "button");
      h3.setAttribute("tabindex", "0");
      h3.setAttribute("aria-expanded", "false");
      const toggleBox = () => {
        const body = box.querySelector(":scope > .lf-body");
        const opening = box.classList.contains("collapsed");
        if (!body || !body.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          box.classList.toggle("collapsed");
          h3.setAttribute("aria-expanded", String(opening));
          return;
        }
        if (body._anim) body._anim.cancel();
        const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
        if (opening) {
          box.classList.remove("collapsed");
          h3.setAttribute("aria-expanded", "true");
          const full = body.scrollHeight;
          body.style.overflow = "hidden";
          body._anim = body.animate([{ height: "0px", opacity: 0 }, { height: full + "px", opacity: 1 }], { duration: 340, easing: ease });
          body._anim.onfinish = body._anim.oncancel = () => {
            body.style.overflow = "";
            body._anim = null;
          };
        } else {
          const full = body.offsetHeight;
          h3.setAttribute("aria-expanded", "false");
          body.style.overflow = "hidden";
          body._anim = body.animate([{ height: full + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 280, easing: ease });
          body._anim.onfinish = () => {
            box.classList.add("collapsed");
            body.style.overflow = "";
            body._anim = null;
          };
        }
      };
      h3.addEventListener("click", toggleBox);
      h3.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        toggleBox();
      });
    });

    window.addEventListener("popstate", () => {
      const product = findProductFromLocation();
      const params = new URLSearchParams(window.location.search);
      if (product) {
        showProductPage(product);
      } else if (params.get("view") === "order") {
        const p = state.products.find((x) => String(x.id) === params.get("product") || String(x.code) === params.get("product"));
        if (p) showOrderPage(p); else setStorefrontVisible(true);
      } else if (params.get("view") === "signup") {
        setStorefrontVisible(false);
        $("#signupPage")?.classList.remove("hidden");
      } else if (["account", "products", "terms", "privacy"].includes(params.get("view"))) {
        window.DrupNav?.openView?.(params.get("view"), { push: false });
      } else if (params.get("view") === "my-orders") {
        showUserOrders();
      } else {
        $("#productPage")?.classList.add("hidden");
        $("#orderPage")?.classList.add("hidden");
        $("#signupPage")?.classList.add("hidden");
        $("#userOrdersPage")?.classList.add("hidden");
        $("#cartPage")?.classList.add("hidden");
        if (isRegistered()) $("#floatCart")?.classList.remove("hidden");
        setStorefrontVisible(true);
        if (state.returnScroll) window.scrollTo(0, state.returnScroll);
      }
    });

    $("#year").textContent = new Date().getFullYear();
    if (isRegistered() || localStorage.getItem("drup-shop-hide-signup-float") === "1") {
      $("#signupFloat")?.classList.add("hidden");
    }
    if (isRegistered()) $("#signupOpen")?.classList.add("hidden");
    const openSignup = () => {
      $("#signupPhoneError")?.classList.add("hidden");
      setStorefrontVisible(false);
      $("#productPage")?.classList.add("hidden");
      $("#orderPage")?.classList.add("hidden");
      $("#userOrdersPage")?.classList.add("hidden");
      $("#signupPage")?.classList.remove("hidden");
      $("#signupFormPage")?.setAttribute("hidden", "");
      $("#loginFormPage")?.removeAttribute("hidden");
      $("#showLogin")?.classList.add("active");
      $("#showSignup")?.classList.remove("active");
      history.pushState({ page: "signup" }, "", "/?view=signup");
      window.scrollTo({ top: 0, behavior: "instant" });
      setTimeout(() => initSignupMap(), 100);
    };
    openAuthPage = openSignup;
    $("#signupOpen")?.addEventListener("click", openSignup);
    $("#signupFloatOpen")?.addEventListener("click", openSignup);
    $("#signupFloatClose")?.addEventListener("click", (event) => {
      event.stopPropagation();
      $("#signupFloat")?.classList.add("hidden");
      localStorage.setItem("drup-shop-hide-signup-float", "1");
    });
    $("#signupFormPage")?.addEventListener("submit", saveCustomer);
    $("#loginFormPage")?.addEventListener("submit", doLogin);
    $("#showLogin")?.addEventListener("click", () => {
      $("#signupFormPage")?.setAttribute("hidden", "");
      $("#loginFormPage")?.removeAttribute("hidden");
      $("#showLogin")?.classList.add("active");
      $("#showSignup")?.classList.remove("active");
      const title = $("#authTitle");
      const sub = $("#authSubtitle");
      if (title) title.textContent = "خوش برگشتی";
      if (sub) sub.textContent = "برای ورود، شماره موبایل و رمز عبورت را وارد کن.";
    });
    $("#showSignup")?.addEventListener("click", () => {
      $("#loginFormPage")?.setAttribute("hidden", "");
      $("#signupFormPage")?.removeAttribute("hidden");
      $("#showSignup")?.classList.add("active");
      $("#showLogin")?.classList.remove("active");
      const title = $("#authTitle");
      const sub = $("#authSubtitle");
      if (title) title.textContent = "به دراپ شاپ بپیوند";
      if (sub) sub.textContent = "برای ساخت حساب، اطلاعات زیر را تکمیل کن.";
    });
    $("#signupBack")?.addEventListener("click", (event) => {
      event.preventDefault();
      state.pendingCartProduct = null;
      $("#signupPage")?.classList.add("hidden");
      setStorefrontVisible(true);
      history.replaceState({}, "", "./");
    });
    document.querySelectorAll("[data-toggle-password]").forEach((button) => {
      button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.togglePassword);
        if (!input) return;
        input.type = input.type === "password" ? "text" : "password";
        button.setAttribute("aria-label", input.type === "password" ? "نمایش رمز عبور" : "مخفی‌کردن رمز عبور");
      });
    });
    $("#signupPhone")?.addEventListener("input", () => {
      const phone = normalizePhone($("#signupPhone").value);
      $("#signupPhone").value = phone.slice(0, 11);
      $("#signupPhoneError")?.classList.toggle("hidden", !phone || isValidPhone(phone));
    });
    $("#customerList")?.addEventListener("click", (event) => {
      if (event.target.closest("[data-copy-phone]")) return;
      const card = event.target.closest("[data-customer]");
      if (card) openCustomerDetail(card.dataset.customer);
    });
    $("#customerList")?.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const card = event.target.closest("[data-customer]");
      if (!card || event.target.closest("[data-copy-phone]")) return;
      event.preventDefault();
      openCustomerDetail(card.dataset.customer);
    });
    bindAiPage();
    $("#customersOpen")?.addEventListener("click", () => {
      clearInterval(state.ordersTimer);
      history.replaceState({}, "", "?view=customers");
      showCustomersPage();
    });
    $("#ordersOpen")?.addEventListener("click", () => {
      history.replaceState({}, "", "?view=orders");
      showOrdersPage();
    });
    $("#ordersRefresh")?.addEventListener("click", () => loadOrders({ force: true }));

    // Address choice on order page
    document.addEventListener("click", (event) => {
      const choice = event.target.closest("[data-addr]");
      if (!choice) return;
      const mode = choice.dataset.addr;
      state.orderAddrMode = mode === "self" ? "self" : "other";
      const user = currentUser();
      $("#addressChoice")?.classList.add("hidden");
      $("#orderForm")?.removeAttribute("hidden");
      if (mode === "self" && user) {
        if ($("#orderNameInput")) $("#orderNameInput").value = user.name || "";
        if ($("#orderPhoneInput")) $("#orderPhoneInput").value = user.phone || "";
        if ($("#orderEmailInput")) $("#orderEmailInput").value = user.email || "";
        if ($("#orderCityInput")) $("#orderCityInput").value = user.city || "";
        if ($("#orderAddressInput")) $("#orderAddressInput").value = user.address || "";
        if ($("#orderPlaque")) $("#orderPlaque").value = user.plaque || "";
        if ($("#orderUnit")) $("#orderUnit").value = user.unit || "";
        if ($("#orderPostal")) $("#orderPostal").value = user.postal_code || "";
        if ($("#orderLat")) $("#orderLat").value = user.location_lat || "";
        if ($("#orderLng")) $("#orderLng").value = user.location_lng || "";
        setTimeout(async () => {
          initOrderMap(user.location_lat, user.location_lng);
          if ((!user.address || !String(user.address).trim()) && user.location_lat && user.location_lng) {
            const addr = await reverseGeocode(user.location_lat, user.location_lng);
            if (addr && $("#orderAddressInput")) $("#orderAddressInput").value = addr;
          }
          document.getElementById("orderReceipt")?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 100);
      } else {
        setTimeout(() => initOrderMap(), 100);
      }
    });

    $("#signupLocate")?.addEventListener("click", locateSignup);
    $("#signupFindOnMap")?.addEventListener("click", scrollToSignupMap);
    // while the page is scrolling the decorative endless animations are paused (CSS: html.is-scrolling) so scrolling stays smooth
    {
      const root = document.documentElement;
      let scrollTimer = 0;
      window.addEventListener(
        "scroll",
        () => {
          if (!scrollTimer) root.classList.add("is-scrolling");
          clearTimeout(scrollTimer);
          scrollTimer = setTimeout(() => {
            scrollTimer = 0;
            root.classList.remove("is-scrolling");
          }, 160);
        },
        { passive: true }
      );
    }
    $("#orderFindOnMap")?.addEventListener("click", orderFindOnMap);
    $("#orderLocate")?.addEventListener("click", orderLocate);
    $("#orderAddressInput")?.addEventListener("input", () => setOrderAddressError(false));
    $("#orderForm")?.addEventListener("submit", submitOrder);
    $("#orderQtyInput")?.addEventListener("input", () => updateOrderTotal(state.pendingOrderProduct));
    $("#qtyPlus")?.addEventListener("click", () => {
      const input = $("#orderQtyInput");
      if (!input) return;
      input.value = Math.min(99, (Number(input.value) || 1) + 1);
      updateOrderTotal(state.pendingOrderProduct);
    });
    $("#qtyMinus")?.addEventListener("click", () => {
      const input = $("#orderQtyInput");
      if (!input) return;
      input.value = Math.max(1, (Number(input.value) || 1) - 1);
      updateOrderTotal(state.pendingOrderProduct);
    });
    $("#orderReceipt")?.addEventListener("change", (event) => {
      const file = event.target.files?.[0];
      const preview = $("#orderReceiptPreview");
      if (!file || !preview) return;
      preview.src = URL.createObjectURL(file);
      preview.classList.remove("hidden");
    });
    $("#orderBack")?.addEventListener("click", (event) => {
      event.preventDefault();
      $("#orderPage")?.classList.add("hidden");
      if (isRegistered()) $("#floatCart")?.classList.remove("hidden");
      if (state.pendingOrderProduct) {
        showProductPage(state.pendingOrderProduct);
      } else {
        setStorefrontVisible(true);
      }
      history.replaceState({}, "", "./");
    });
    $("#successClose")?.addEventListener("click", () => {
      $("#orderSuccess")?.classList.remove("open");
      $("#orderPage")?.classList.add("hidden");
      if (isRegistered()) $("#floatCart")?.classList.remove("hidden");
      setStorefrontVisible(true);
      history.replaceState({}, "", "./");
    });

    // Account modal
    $("#floatCart")?.addEventListener("click", showCartPage);
    $("#userOrdersNav")?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      showUserOrders();
    });
    $("#ordersCartBtn")?.addEventListener("click", showCartPage);
    $("#cartBack")?.addEventListener("click", (event) => {
      event.preventDefault();
      $("#cartPage")?.classList.add("hidden");
      if (isRegistered()) $("#floatCart")?.classList.remove("hidden");
      setStorefrontVisible(true);
      history.replaceState({}, "", "./");
    });
    $("#cartCheckout")?.addEventListener("click", () => {
      const cart = getCart();
      if (!cart.length) { showToast("سبد خرید خالی است.", "error"); return; }
      if (!isRegistered()) { openSignup(); return; }
      state.pendingOrderProduct = state.products.find((p) => p.id === cart[0].id) || { name: "سبد خرید", code: "CART", price: 0 };
      showOrderPage(state.pendingOrderProduct);
    });
    document.addEventListener("click", (event) => {
      const minus = event.target.closest("[data-cart-minus]");
      const plus = event.target.closest("[data-cart-plus]");
      const remove = event.target.closest("[data-cart-remove]");
      if (plus && !isRegistered()) {
        requireRegistrationForCart(null);
        return;
      }
      if (minus || plus || remove) {
        const id = (minus || plus || remove).dataset.cartMinus || (minus || plus || remove).dataset.cartPlus || (minus || plus || remove).dataset.cartRemove;
        const cart = getCart();
        const item = cart.find((x) => x.id === id);
        if (!item) return;
        if (remove) cart.splice(cart.indexOf(item), 1);
        else if (minus) item.qty = Math.max(1, item.qty - 1);
        else if (plus) item.qty = Math.min(99, item.qty + 1);
        saveCart(cart);
        renderCart();
      }
    });
    document.addEventListener("change", (event) => {
      const qtyInput = event.target.closest("[data-cart-qty]");
      if (!qtyInput) return;
      if (!isRegistered()) {
        requireRegistrationForCart(null);
        return;
      }
      const cart = getCart();
      const item = cart.find((x) => x.id === qtyInput.dataset.cartQty);
      if (item) { item.qty = Math.max(1, Math.min(99, Number(qtyInput.value) || 1)); saveCart(cart); renderCart(); }
    });
    updateCartBadge();
    $("#accountClose")?.addEventListener("click", closeAccountModal);
    $("#accountBackdrop")?.addEventListener("click", closeAccountModal);
    $("#accountOrders")?.addEventListener("click", () => {
      closeAccountModal();
      showUserOrders();
    });
    $("#accountLogout")?.addEventListener("click", askLogout);
    $("#userOrdersLogout")?.addEventListener("click", askLogout);
    $("#logoutCancel")?.addEventListener("click", () => $("#logoutConfirm")?.classList.add("hidden"));
    $("#logoutConfirmYes")?.addEventListener("click", doLogout);
    $("#userOrdersBack")?.addEventListener("click", (event) => {
      event.preventDefault();
      $("#userOrdersPage")?.classList.add("hidden");
      setStorefrontVisible(true);
      history.replaceState({}, "", "./");
    });

    // Admin: order cards, detail page, status
    document.addEventListener("click", (event) => {
      const card = event.target.closest("[data-order-open]");
      if (card) {
        showOrderDetail(card.dataset.orderOpen);
        return;
      }
      const pick = event.target.closest("[data-od-status]");
      if (pick) {
        state.odPick = pick.dataset.odStatus;
        $$("[data-od-status]").forEach((item) => item.classList.toggle("active", item === pick));
        $("#odReasonBox")?.classList.toggle("hidden", state.odPick !== "rejected");
        return;
      }
      if (event.target.closest("#odSave")) saveOrderDetailStatus();
      const userCard = event.target.closest("[data-uo-toggle]");
      if (userCard && !event.target.closest(".uo-details") && !event.target.closest("[data-deliver]")) toggleUserOrderCard(userCard);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      const card = event.target.closest?.("[data-order-open]");
      if (card) showOrderDetail(card.dataset.orderOpen);
      const userCard = event.target.closest?.("[data-uo-toggle]");
      if (userCard && event.target === userCard) toggleUserOrderCard(userCard);
    });
    document.addEventListener("click", (event) => {
      const deliverBtn = event.target.closest("[data-deliver]");
      if (!deliverBtn) return;
      event.preventDefault();
      event.stopPropagation();
      openDeliveryAsk(deliverBtn.dataset.deliver);
    });
    $("#deliveryYes")?.addEventListener("click", confirmDelivery);
    $("#deliveryNo")?.addEventListener("click", () => {
      const tg = $("#deliveryTelegram");
      const handle = state.social.telegram || state.social.orderBot;
      if (tg) tg.href = `https://t.me/${handle}`;
      $("#deliveryAsk")?.classList.add("hidden");
      $("#deliveryNotice")?.classList.remove("hidden");
    });
    $("#orderDetailBack")?.addEventListener("click", (event) => {
      event.preventDefault();
      closeOrderDetail();
    });
    document.addEventListener("click", (event) => {
      const deleteBtn = event.target.closest("[data-order-delete]");
      if (deleteBtn) {
        state.pendingOrderDeleteId = deleteBtn.dataset.orderDelete;
        openOverlay("orderDeleteOverlay");
      }
      const copyBtn = event.target.closest("[data-order-copy]");
      if (copyBtn) {
        const g = state.orderGroups.find((item) => String(item.id) === copyBtn.dataset.orderCopy);
        if (!g) return;
        const first = g.first;
        const text = [
          `سفارش شماره: ${g.order_no}`,
          `خریدار: ${g.buyer_name || first.customer_name || "-"}`,
          `تحویل‌گیرنده: ${first.customer_name || "-"} - ${first.customer_phone || "-"}`,
          `شهر: ${first.city || "-"}`,
          `آدرس: ${first.address || "-"}`,
          "محصولات:",
          ...g.rows.map((r) => `- ${r.product_name || "-"} | کد ${formatCode(r.product_code)} | تعداد ${r.quantity} | ${formatPrice(r.total_price)} تومان`),
          `مبلغ کل: ${formatPrice(g.total)} تومان`,
          `وضعیت سفارش: ${orderStatusText(g.status)}`,
          `تاریخ ثبت: ${g.created_text || "-"}`,
        ].join("\n");
        navigator.clipboard.writeText(text).then(() => showToast("مشخصات کپی شد ✓", "success"));
      }
    });
    $("#confirmOrderDelete")?.addEventListener("click", async () => {
      const id = state.pendingOrderDeleteId;
      if (!id) return;
      const g = state.orderGroups.find((item) => String(item.id) === String(id));
      const { data, error } = await db.from("orders").delete().eq("group_id", id).select("id");
      if (error || !data?.length) {
        console.error(error);
        showToast("حذف سفارش انجام نشد.", "error");
        return;
      }
      const paths = [...new Set((g?.rows || []).map((row) => row.receipt_storage_path).filter(Boolean))];
      if (paths.length) db.storage.from("order-receipts").remove(paths).catch(() => {});
      state.pendingOrderDeleteId = "";
      closeOverlay("orderDeleteOverlay");
      showToast("سفارش حذف شد ✓", "success");
      if (String(state.orderDetailId) === String(id)) closeOrderDetail();
      await loadOrders();
    });
    document.addEventListener("click", async (event) => {
      const receiptBtn = event.target.closest("[data-receipt]");
      if (!receiptBtn) return;
      const order = state.orders.find((item) => String(item.id) === receiptBtn.dataset.receipt);
      if (!order) return;
      const image = $("#receiptImage");
      const file = $("#receiptFile");
      const note = $("#receiptNote");
      image.classList.add("hidden");
      file.classList.add("hidden");
      openOverlay("receiptOverlay");
      if (!state.session || state.session.user.email !== ADMIN_EMAIL) {
        note.textContent = "فقط مدیر می‌تواند رسید را ببیند.";
        return;
      }
      if (!order.receipt_storage_path) {
        note.textContent = "رسید هنوز در Storage منتقل نشده";
        return;
      }
      note.textContent = "در حال دریافت لینک امن رسید...";
      const signed = await db.storage.from("order-receipts").createSignedUrl(order.receipt_storage_path, 300);
      if (signed.error || !signed.data?.signedUrl) {
        console.error("receipt signed url failed", signed.error);
        note.textContent = signed.error?.message || "لینک امن رسید ساخته نشد.";
        return;
      }
      note.textContent = "";
      if (order.receipt_type === "document") {
        file.href = signed.data.signedUrl;
        file.classList.remove("hidden");
      } else {
        image.src = signed.data.signedUrl;
        image.classList.remove("hidden");
      }
    });
    $("#ordersBack")?.addEventListener("click", (event) => {
      event.preventDefault();
      clearInterval(state.ordersTimer);
      history.replaceState({}, "", "./");
      $("#ordersPage")?.classList.add("hidden");
      $("#orderDetailPage")?.classList.add("hidden");
      showAdmin(true);
    });
    $("#customersBack")?.addEventListener("click", (event) => {
      event.preventDefault();
      history.replaceState({}, "", "./");
      $("#customersPage")?.classList.add("hidden");
      showAdmin(true);
    });

    $("#adminTrigger").addEventListener("click", async () => {
      if (adminRememberValid()) {
        showAdmin(true);
        return;
      }
      // an old admin session whose one hour is over is closed before asking for the login again
      if (state.session && Number(localStorage.getItem(ADMIN_UNTIL_KEY) || 0) > 0) await expireAdminSession(true);
      $("#loginError").classList.add("hidden");
      $("#adminPass").value = "";
      openOverlay("loginOverlay");
      setTimeout(() => {
        $("#adminEmail").focus();
      }, 50);
    });

    $("#loginForm").addEventListener("submit", loginAdmin);
    $("#logoutBtn").addEventListener("click", logoutAdmin);
    $("#productForm").addEventListener("submit", saveProduct);
    $("#priceMonitorForm")?.addEventListener("submit", savePriceMonitor);
    $("#pmReset")?.addEventListener("click", resetPriceMonitorForm);
    $("#pmRefresh")?.addEventListener("click", loadPriceMonitors);
    $("#priceMonitorList")?.addEventListener("click", (event) => {
      const edit = event.target.closest("[data-pm-edit]");
      const toggle = event.target.closest("[data-pm-toggle]");
      if (edit) editPriceMonitor(edit.dataset.pmEdit);
      if (toggle) togglePriceMonitor(toggle.dataset.pmToggle, toggle.dataset.enabled === "1");
    });
    $("#cardForm")?.addEventListener("submit", savePaySettings);
    $("#cardImageFile")?.addEventListener("change", (event) => {
      const picked = event.target.files?.[0];
      const preview = $("#cardImagePreview");
      if (!picked || !preview) return;
      preview.src = URL.createObjectURL(picked);
      preview.classList.remove("hidden");
    });
    $("#socialForm")?.addEventListener("submit", saveSocial);
    $("#infoForm")?.addEventListener("submit", saveInfo);
    $("#chatbotKnowledgeForm")?.addEventListener("submit", saveChatbotKnowledge);
    document.querySelectorAll("[data-copy-card]").forEach((cardEl) => {
      const copy = async () => {
        const digits = String(state.pay.cardNumber || "").replace(/\D/g, "");
        if (!digits) return;
        let ok = false;
        try {
          await navigator.clipboard.writeText(digits);
          ok = true;
        } catch {
          const area = document.createElement("textarea");
          area.value = digits;
          area.style.cssText = "position:fixed;opacity:0;top:0;left:0";
          document.body.appendChild(area);
          area.select();
          try {
            ok = document.execCommand("copy");
          } catch {}
          area.remove();
        }
        if (!ok) {
          showToast("کپی انجام نشد. شماره کارت را نگه دارید و کپی کنید.", "error");
          return;
        }
        cardEl.classList.add("copied");
        clearTimeout(cardEl._t);
        cardEl._t = setTimeout(() => cardEl.classList.remove("copied"), 1200);
        showToast("شماره کارت کپی شد ✓", "success");
      };
      cardEl.addEventListener("click", copy);
      cardEl.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        copy();
      });
    });
    $("#infoReset")?.addEventListener("click", resetInfo);
    $("#stepsForm")?.addEventListener("submit", saveSteps);
    $("#stepsReset")?.addEventListener("click", resetSteps);

    $("#mediaAddForm")?.addEventListener("submit", addMedia);
    $("#mediaIconFile")?.addEventListener("change", onMediaIconFile);
    $("#likeBtn")?.addEventListener("click", (event) => {
      const button = event.currentTarget;
      const id = button.dataset.like;
      if (!id) return;
      const wasLiked = button.classList.contains("liked");
      toggleLike(id);
      if (wasLiked) button.blur();
    });
    document.addEventListener("click", handleMediaClick);
    function clearProductFilters() {
      state.cardFilter = null;
      state.sort = "default";
      state.page = 1;
      $$("[data-sort]").forEach((item) => item.classList.remove("active"));
      const search = $("#publicSearch");
      if (search) search.value = "";
      setupPriceAxis();
      renderStore("");
      $("#products")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    document.addEventListener("click", (event) => {
      const resetBtn = event.target.closest("#viewAllProducts, #clearFilters");
      if (!resetBtn) return;
      event.preventDefault();
      clearProductFilters();
    });
    $("#openCategories")?.addEventListener("click", () => {
      const names = [...new Set(state.products.map((item) => (item.category || "").trim()).filter(Boolean))];
      const box = $("#categoryList");
      if (box) {
        box.innerHTML = names.length
          ? names.map((name) => `<button type="button" data-category="${escapeHtml(name)}">${escapeHtml(name)}</button>`).join("")
          : `<div class="empty">هنوز دسته‌بندی ثبت نشده است.</div>`;
      }
      openOverlay("categoryOverlay");
    });
    $("#orderTelegram")?.addEventListener("click", async () => {
      const code = $("#orderCode")?.textContent?.trim() || "";
      const qty = $("#orderQty")?.textContent?.trim() || "1";
      try {
        await navigator.clipboard.writeText(code.replace(/\D/g, ""));
        showToast("کد محصول کپی شد ✓", "success");
      } catch {
        showToast("کپی کد انجام نشد.", "error");
      }
      window.open(`https://t.me/${state.social.orderBot}`, "_blank", "noopener");
    });
    $("#orderCodeCopy")?.addEventListener("click", async (event) => {
      const button = event.currentTarget;
      try {
        await navigator.clipboard.writeText(($("#orderCode")?.textContent || "").replace(/\D/g, ""));
        button.classList.add("copied");
        setTimeout(() => button.classList.remove("copied"), 1400);
      } catch {
        showToast("کپی کد انجام نشد.", "error");
      }
    });
    $("#qtyMinus")?.addEventListener("click", () => {
      state.orderQty = Math.max(1, Number(state.orderQty || 1) - 1);
      $("#qtyValue").textContent = String(state.orderQty);
    });
    $("#qtyPlus")?.addEventListener("click", () => {
      state.orderQty = Math.min(99, Number(state.orderQty || 1) + 1);
      $("#qtyValue").textContent = String(state.orderQty);
    });
    document.addEventListener("click", async (event) => {
      const codeCopy = event.target.closest("#pageCopy");
      if (codeCopy) {
        const text = codeCopy.dataset.code || "";
        let done = false;
        try {
          await navigator.clipboard.writeText(text);
          done = true;
        } catch {
          try {
            const area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.cssText = "position:fixed;opacity:0;top:0;left:0";
            document.body.appendChild(area);
            area.select();
            done = document.execCommand("copy");
            area.remove();
          } catch {}
        }
        if (done) {
          codeCopy.classList.add("copied");
          clearTimeout(codeCopy._t);
          codeCopy._t = setTimeout(() => codeCopy.classList.remove("copied"), 1700);
        } else {
          showToast("کپی کد انجام نشد.", "error");
        }
      }
      const phoneCopy = event.target.closest("[data-copy-phone]");
      if (phoneCopy) {
        try {
          await navigator.clipboard.writeText(String(phoneCopy.dataset.copyPhone || "").replace(/\D/g, ""));
          phoneCopy.classList.add("copied");
          setTimeout(() => phoneCopy.classList.remove("copied"), 1400);
        } catch {
          showToast("کپی شماره انجام نشد.", "error");
        }
      }
      const orderRange = event.target.closest("[data-order-range]");
      if (orderRange) {
        state.orderRange = orderRange.dataset.orderRange;
        $$("[data-order-range]").forEach((btn) => btn.classList.toggle("active", btn === orderRange));
        renderOrderChart();
      }
      const userRange = event.target.closest("[data-user-range]");
      if (userRange) {
        state.userRange = userRange.dataset.userRange;
        $$("[data-user-range]").forEach((btn) => btn.classList.toggle("active", btn === userRange));
        renderCustomerChart();
      }
    });
    $("#homeCardForm")?.addEventListener("submit", saveHomeCard);
    $("#storyForm")?.addEventListener("submit", saveStory);
    $("#storyClose")?.addEventListener("click", () => $("#storyView")?.classList.add("hidden"));
    document.addEventListener("click", async (event) => {
      const categoryBtn = event.target.closest("[data-category]");
      if (categoryBtn && categoryBtn.closest("#categoryList")) {
        state.cardFilter = { ids: [], category: categoryBtn.dataset.category || "" };
        state.page = 1;
        renderStore($("#publicSearch")?.value || "");
        closeOverlay("categoryOverlay");
        $("#products")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      const cardBtn = event.target.closest("[data-home-card]");
      if (cardBtn) {
        const item = state.homeCards.find((card) => String(card.id) === String(cardBtn.dataset.homeCard));
        if (item) {
          if (item.link) {
            window.open(item.link, "_blank", "noopener");
          }
          if ((item.ids && item.ids.length) || item.category) {
            state.cardFilter = { ids: item.ids || [], category: item.category || "" };
            state.page = 1;
            renderStore();
            $("#products")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      }
      const storyBtn = event.target.closest("[data-story]");
      if (storyBtn) openStory(Number(storyBtn.dataset.story));
      const delCard = event.target.closest("[data-del-card]");
      if (delCard && state.session) {
        await db.from("shop_cards").delete().eq("id", delCard.dataset.delCard);
        state.homeCards = state.homeCards.filter((item) => item.id !== delCard.dataset.delCard);
        localStorage.setItem("drup-shop-cards", JSON.stringify(state.homeCards));
        renderHomeCards();
        renderHomeAdmin();
      }
      const delStory = event.target.closest("[data-del-story]");
      if (delStory && state.session) {
        await db.from("shop_stories").delete().eq("id", delStory.dataset.delStory);
        state.stories = state.stories.filter((item) => item.id !== delStory.dataset.delStory);
        localStorage.setItem("drup-shop-stories", JSON.stringify(state.stories));
        renderStories();
        renderHomeAdmin();
      }
    });
    bindHomeCards();
    $("#reviewForm")?.addEventListener("submit", saveReview);
    $("#publicStars")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-star]");
      if (!button) return;
      const rate = Number(button.dataset.star);
      $("#publicReviewRate").value = String(rate);
      $$("#publicStars [data-star]").forEach((star) => {
        const value = Number(star.dataset.star);
        star.textContent = value <= rate ? "★" : "☆";
        star.classList.toggle("on", value <= rate);
      });
    });
    $("#publicReviewForm")?.addEventListener("submit", savePublicReview);
    $("#reviewReset")?.addEventListener("click", resetReviewForm);
    $("#pageContact")?.addEventListener("click", (event) => {
      event.preventDefault();
      history.replaceState({}, "", `${window.location.pathname}#contact`);
      closeProductPage();
      setTimeout(() => {
        $("#contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    });
    const openReviews = (event) => {
      event.preventDefault();
      showReviewsPage();
      history.pushState({ page: "reviews" }, "", "/?view=reviews");
    };
    $("#reviewsJump")?.addEventListener("click", openReviews);
    $("#reviewsNav")?.addEventListener("click", openReviews);
    $("#reviewsBack")?.addEventListener("click", (event) => {
      event.preventDefault();
      const url = new URL(window.location.href);
      url.searchParams.delete("view");
      url.hash = "contact";
      window.location.href = url.toString();
    });
    document.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-remove-media]");
      if (!remove) return;
      event.preventDefault();
      event.stopPropagation();
      const key = remove.dataset.removeMedia;
      const url = decodeURIComponent(remove.dataset.url || "");
      if (!key || !state[key]) return;
      state[key] = state[key].filter((item) => item !== url);
      delete state.pendingMedia[url];
      if (key === "formCovers") {
        if ($("#pCover") && $("#pCover").value.trim() === url) $("#pCover").value = state.formCovers[0] || "";
        renderCoverPreview();
      }
      if (key === "formImages") {
        if ($("#pImage") && $("#pImage").value.trim() === url) $("#pImage").value = state.formImages[0] || "";
        renderMediaPreview("#pImagePreview", state.formImages, false, "formImages");
      }
      if (key === "formVideos") {
        if ($("#pVideo")) $("#pVideo").value = "";
        renderMediaPreview("#pVideoPreview", state.formVideos, true, "formVideos");
      }
    });
    const gallery = $("#productGallery");
    let swipeX = 0;
    gallery?.addEventListener("touchstart", (event) => {
      swipeX = event.changedTouches[0].screenX;
    }, { passive: true });
    gallery?.addEventListener("touchend", (event) => {
      const diff = event.changedTouches[0].screenX - swipeX;
      if (Math.abs(diff) < 40 || !state.gallery.length) return;
      if (diff < 0) state.galleryIndex = (state.galleryIndex + 1) % state.gallery.length;
      else state.galleryIndex = (state.galleryIndex - 1 + state.gallery.length) % state.gallery.length;
      renderGallery();
    }, { passive: true });
    $("#resetForm").addEventListener("click", resetProductForm);
    $("#galleryPrev")?.addEventListener("click", () => {
      if (!state.gallery.length) return;
      state.galleryIndex = (state.galleryIndex - 1 + state.gallery.length) % state.gallery.length;
      renderGallery();
    });
    $("#galleryNext")?.addEventListener("click", () => {
      if (!state.gallery.length) return;
      state.galleryIndex = (state.galleryIndex + 1) % state.gallery.length;
      renderGallery();
    });
    $("#galleryDots")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-gallery]");
      if (!button) return;
      state.galleryIndex = Number(button.dataset.gallery);
      renderGallery();
    });
    $("#productBack")?.addEventListener("click", (event) => {
      event.preventDefault();
      history.replaceState({}, "", "/#products");
      clearProductSeo();
      $("#productPage")?.classList.add("hidden");
      setStorefrontVisible(true);
      if (state.returnView === "products") {
        state.returnView = "";
        window.DrupNav?.showProducts?.({ push: false });
        return;
      }
      if (state.returnPage) state.page = state.returnPage;
      const search = state.returnSearch || "";
      if ($("#publicSearch")) $("#publicSearch").value = search;
      renderStore(search);
      requestAnimationFrame(() => {
        window.scrollTo({ top: state.returnScroll || 0, behavior: "instant" });
      });
    });
    $("#confirmDelete").addEventListener("click", deleteProduct);
    ["#specialOrigPrice", "#specialPrice", "#specialDays", "#specialHours", "#specialMins"].forEach((selector) => {
      $(selector)?.addEventListener("input", updateSpecialPreview);
      $(selector)?.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          saveSpecial();
        }
      });
    });
    $("#specialSave")?.addEventListener("click", saveSpecial);
    $("#specialRemove")?.addEventListener("click", removeSpecial);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && event.target.classList?.contains("sp-card")) event.target.click();
    });

    $("#publicSearch").addEventListener("input", (event) => {
      state.page = 1;
      renderStore(event.target.value);
    });

    $$("[data-sort]").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.sort = chip.dataset.sort;
        state.page = 1;
        $$("[data-sort]").forEach((item) => item.classList.toggle("active", item === chip));
        renderStore();
      });
    });

    ["priceMin", "priceMax"].forEach((id) => {
      $(`#${id}`).addEventListener("input", () => {
        syncPriceAxis();
        clearTimeout(syncPriceAxis.timer);
        syncPriceAxis.timer = setTimeout(() => {
          state.page = 1;
          renderStore();
        }, 80);
      });
    });

    $("#productPager")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-page]");
      if (!button || button.disabled) return;
      goToStorePage(button.dataset.page);
    });

    $("#priceMinBox")?.addEventListener("change", () => applyPriceBox("min"));
    $("#priceMaxBox")?.addEventListener("change", () => applyPriceBox("max"));
    $("#priceMinBox")?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        applyPriceBox("min");
      }
    });
    $("#priceMaxBox")?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        applyPriceBox("max");
      }
    });

    $("#pImage").addEventListener("input", (event) => {
      const imageUrl = event.target.value.trim();
      if (imageUrl) setPreview(imageUrl);
    });

    $("#pFile").addEventListener("change", (event) => {
      const files = [...(event.target.files || [])];
      const local = files
        .filter((file) => file.type.startsWith("image/"))
        .map((file) => URL.createObjectURL(file));
      if (!local.length) {
        showToast("لطفاً فقط فایل تصویر انتخاب کنید.", "error");
        event.target.value = "";
        return;
      }
      files.filter((file) => file.type.startsWith("image/")).forEach((file, index) => {
        state.pendingMedia[local[index]] = file;
      });
      state.formImages = [...state.formImages, ...local];
      event.target.value = "";
      renderMediaPreview("#pImagePreview", state.formImages, false, "formImages");
      setPreview(local[0]);
    });

    $("#pVideo")?.addEventListener("input", (event) => {
      const url = event.target.value.trim();
      if (url) {
        state.formVideos = [url, ...state.formVideos.filter((item) => item !== url)].slice(0, 3);
        renderMediaPreview("#pVideoPreview", state.formVideos, true, "formVideos");
      }
    });

    $("#pVideoFile")?.addEventListener("change", async (event) => {
      const input = event.target;
      const files = [...(input.files || [])].filter(isVideoFile);
      if (!files.length) {
        showToast("لطفاً فقط فایل ویدیو انتخاب کنید.", "error");
        input.value = "";
        return;
      }

      for (const file of files) {
        if (state.formVideos.length >= 3) {
          showToast("حداکثر ۳ ویدیو می‌توانید آپلود کنید.", "error");
          break;
        }
        try {
          showToast("در حال آپلود ویدیو...", "success", 0);
          const uploaded = await uploadProductImage(file);
          if (uploaded) {
            state.formVideos = [...state.formVideos, uploaded].slice(0, 3);
            renderMediaPreview("#pVideoPreview", state.formVideos, true, "formVideos");
            showToast("ویدیو با موفقیت آپلود شد ✓", "success");
          }
        } catch (error) {
          showToast(error.message || "آپلود ویدیو انجام نشد.", "error");
        }
      }
      input.value = "";
    });

    $("#pCover")?.addEventListener("input", (event) => {
      const url = event.target.value.trim();
      if (url) {
        state.formCovers = [url, ...state.formCovers.filter((item) => item !== url)];
        renderCoverPreview();
      }
    });

    $("#pCoverFile")?.addEventListener("change", (event) => {
      const files = [...(event.target.files || [])];
      const local = files
        .filter((file) => file.type.startsWith("image/"))
        .map((file) => URL.createObjectURL(file));
      if (!local.length) {
        showToast("لطفاً فقط فایل تصویر انتخاب کنید.", "error");
        event.target.value = "";
        return;
      }
      files.filter((file) => file.type.startsWith("image/")).forEach((file, index) => {
        state.pendingMedia[local[index]] = file;
      });
      state.formCovers = [...state.formCovers, ...local];
      event.target.value = "";
      renderCoverPreview();
    });

    $("#codeSearchBtn").addEventListener("click", searchByCode);
    $("#codeSearch").addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        searchByCode();
      }
    });

    $$("[data-close]").forEach((button) => {
      button.addEventListener("click", () => {
        closeOverlay(button.dataset.close);
      });
    });

    $$(".overlay").forEach((overlay) => {
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) overlay.classList.remove("open");
      });
    });

    document.addEventListener("click", async (event) => {
      const copyButton = event.target.closest("[data-copy]");
      if (copyButton) {
        try {
          await navigator.clipboard.writeText(copyButton.dataset.copy);
          showToast("کد محصول با موفقیت کپی شد ✓", "success");
        } catch {
          showToast("کپی انجام نشد. کد را دستی بردارید.", "error");
        }
      }

      const detailButton = event.target.closest("[data-detail]");
      if (
        detailButton &&
        !event.target.closest("[data-order], [data-copy], [data-edit], [data-delete], [data-urgent], [data-special]")
      ) {
        const product = state.products.find((item) => item.id === detailButton.dataset.detail);
        if (product) openProductDetail(product);
      }

      const orderButton = event.target.closest("[data-order]");
      if (orderButton && !orderButton.disabled) {
        const product = state.products.find((item) => item.id === orderButton.dataset.order);
        if (!product) return;
        addToCart(product);
      }

      const editButton = event.target.closest("[data-edit]");
      if (editButton) {
        const product = state.products.find((item) => item.id === editButton.dataset.edit);
        if (product) fillProductForm(product);
      }

      const urgentButton = event.target.closest("[data-urgent]");
      if (urgentButton) {
        await toggleUrgent(urgentButton.dataset.urgent, urgentButton);
      }

      const likeAddButton = event.target.closest("[data-like-add]");
      if (likeAddButton) await addLikes(likeAddButton);

      const specialButton = event.target.closest("[data-special]");
      if (specialButton) {
        const product = state.products.find((item) => item.id === specialButton.dataset.special);
        if (product) openSpecialDialog(product);
      }

      const deleteButton = event.target.closest("[data-delete]");
      if (deleteButton) {
        state.pendingDeleteId = deleteButton.dataset.delete;
        openOverlay("confirmOverlay");
      }

      const reviewEdit = event.target.closest("[data-review-edit]");
      if (reviewEdit) {
        const item = state.reviews.find((row) => row.id === reviewEdit.dataset.reviewEdit);
        if (item) {
          $("#reviewId").value = item.id;
          $("#reviewName").value = item.name;
          $("#reviewText").value = item.text;
          $("#reviewRate").value = String(item.rate);
        }
      }

      const reviewDelete = event.target.closest("[data-review-delete]");
      if (reviewDelete) {
        state.reviews = state.reviews.filter((row) => row.id !== reviewDelete.dataset.reviewDelete);
        localStorage.setItem("drup-shop-reviews", JSON.stringify(state.reviews));
        db.from("shop_reviews").delete().eq("id", reviewDelete.dataset.reviewDelete);
        renderReviews();
        showToast("نظر حذف شد.", "success");
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        $$(".overlay.open").forEach((overlay) => overlay.classList.remove("open"));
      }
    });

    db.auth.onAuthStateChange((event, session) => {
      // state.session holds the admin session only; customer sessions stay inside the Supabase client.
      const isAdminSession = String(session?.user?.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase();
      state.session = isAdminSession ? session : null;
      if (!state.session) showAdmin(false);
      if (session && !isAdminSession) rememberCustomerSession(session);
      // After the admin signs out, bring the customer's own session back (outside the auth callback).
      if (event === "SIGNED_OUT") localStorage.removeItem(ADMIN_UNTIL_KEY);
      if (event === "SIGNED_OUT" && isRegistered()) setTimeout(() => restoreCustomerSession(), 0);
    });
  }

  const ENTRANCE_TARGETS = [
    ".header .brand", ".header .nav > *", ".hero .tag", ".hero h1", ".hero .lead", ".hero-actions > *", ".request-card",
    ".hero .panel", "#catWrap", "#specialWrap", "#homeStories",
  ];

  function prepareEntrance() {
    entranceStarted = true;
    if (pageRevealed) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ENTRANCE_TARGETS.forEach((selector) => $$(selector).forEach((element) => element.classList.add("rv")));
    setTimeout(() => $$(".rv:not(.rv-in)").forEach((element) => element.classList.add("rv-in")), 9000);
  }

  function playEntrance() {
    const items = $$(".rv:not(.rv-in)");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((element) => element.classList.add("rv-in"));
      return;
    }
    let first = true;
    let observerAnswered = false;
    let observer;
    try {
      observer = new IntersectionObserver(
      (entries) => {
        observerAnswered = true;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || b.boundingClientRect.right - a.boundingClientRect.right);
        visible.forEach((entry, index) => {
          entry.target.style.setProperty("--rd", `${(first ? 120 : 0) + Math.min(index, 12) * 45}ms`);
          entry.target.classList.add("rv-in");
          observer.unobserve(entry.target);
        });
        if (visible.length) first = false;
      },
      { threshold: 0.06, rootMargin: "0px 0px -5% 0px" }
      );
      items.forEach((element) => observer.observe(element));
    } catch (error) {
      console.error("entrance observer failed", error);
      items.forEach((element) => element.classList.add("rv-in"));
      return;
    }
    // If the observer never answers at all, show everything instead of leaving it hidden.
    setTimeout(() => {
      if (observerAnswered) return;
      try {
        observer.disconnect();
      } catch {}
      $$(".rv:not(.rv-in)").forEach((element) => element.classList.add("rv-in"));
    }, 1500);
  }

  /* Telegram is unreachable without a VPN: probe it while the button animation plays */
  function checkTelegram() {
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(false), 4000);
      fetch(`https://t.me/favicon.ico?_=${Date.now()}`, { mode: "no-cors", cache: "no-store" })
        .then(() => {
          clearTimeout(timer);
          resolve(true);
        })
        .catch(() => {
          clearTimeout(timer);
          resolve(false);
        });
    });
  }

  function showVpnNotice() {
    let box = $("#vpnNotice");
    if (!box) {
      box = document.createElement("div");
      box.id = "vpnNotice";
      box.className = "vpn-notice";
      box.setAttribute("role", "alert");
      box.innerHTML = `<span class="vpn-key" aria-hidden="true"><svg viewBox="0 0 24 24"><defs><linearGradient id="vpnGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f4c542"/><stop offset="1" stop-color="#b9831a"/></linearGradient></defs><path fill="url(#vpnGold)" d="M12.65 10C11.83 7.67 9.61 6 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6c2.61 0 4.83-1.67 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/></svg></span><strong>فیلتر شکن رو روشن کنید!</strong>`;
      box.addEventListener("click", () => box.classList.remove("show"));
      document.body.appendChild(box);
    }
    box.classList.remove("show");
    void box.offsetWidth;
    box.classList.add("show");
    clearTimeout(showVpnNotice.timer);
    showVpnNotice.timer = setTimeout(() => box.classList.remove("show"), 4200);
  }

  /* every button plays its press animation first, then its action runs */
  function bindButtonDelay() {
    const buttons = ".btn, .req-btn, .contact-ig, .contact-tg, .contact-wa, .contact-extra, #headerIg, .nav a";
    const skip = ".qty-box, .ulb, .cat-dot, .gallery-nav, [data-no-delay], .orders-nav, .cart-checkout-float, #accountClose, #accountOrders, #accountLogout";
    const replay = new WeakSet();
    document.addEventListener(
      "click",
      (event) => {
        const target = event.target.closest?.(buttons);
        if (!target || target.closest(skip)) return;
        if (replay.has(target)) {
          replay.delete(target);
          return;
        }
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (target.classList.contains("is-go")) return;
        target.classList.add("is-go");
        const isRequest = target.classList.contains("req-btn");
        const wait = isRequest ? 560 : 300;
        const reachable = isRequest ? checkTelegram() : null;
        setTimeout(async () => {
          const ok = reachable ? await reachable : true;
          target.classList.remove("is-go");
          if (!ok) {
            showVpnNotice();
            return;
          }
          replay.add(target);
          target.click();
          setTimeout(() => replay.delete(target), 50);
        }, wait);
      },
      true
    );
  }

  function bindInfoLinks() {
    document.querySelectorAll(".fm-item[data-info]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        if (button.dataset.info === "contact") {
          const item = button.closest("li");
          const open = !item.classList.contains("fm-open");
          item.classList.toggle("fm-open", open);
          button.setAttribute("aria-expanded", String(open));
          return;
        }
        openInfo(button.dataset.info, button);
      });
    });
    renderContactPanel();
  }

  async function init() {
    try {
      await initCore();
    } catch (error) {
      console.error("start-up failed", error);
    } finally {
      if (!entranceStarted) revealPage();
    }
  }

  async function initCore() {
    bindInfoLinks();
    bindButtonDelay();
    bindEvents();
    let session = null;
    const sessionTask = (async () => {
      try {
        const result = await withTimeout(db.auth.getSession(), 4000);
        session = result?.data?.session || null;
      } catch (error) {
        console.error("session lookup failed", error);
      }
      state.session = session;
      if (!session && isRegistered()) {
        try {
          await withTimeout(restoreCustomerSession(), 4000);
        } catch (error) {
          console.error("session restore failed", error);
        }
      }
    })();
    // Everything starts at the same moment. The loading screen only waits for what the first screen needs
    // (products, home slider/stories and the login state); reviews, customers, payment and contact settings
    // finish in the background and draw themselves when they arrive.
    const logFailure = (item) => {
      if (item.status === "rejected") console.error("start-up request failed", item.reason);
    };
    const background = Promise.allSettled(
      [loadPaySettings(), loadSocial(), loadReviews(), loadCustomers()].map((task) => withTimeout(task, 12000))
    );
    const startup = await Promise.allSettled(
      [sessionTask, loadHomeExtras(), loadProducts()].map((task) => withTimeout(task, 8000))
    );
    startup.forEach(logFailure);
    if (state.session) renderAdmin(); // products may have been drawn before the login state was known
    renderHomeAdmin(); // the admin card picker needs the products, which may arrive after the cards
    background.then((items) => {
      items.forEach(logFailure);
      renderHomeAdmin();
    });
    loadLikes();
    prepareEntrance();
    $("#bootLoad")?.classList.add("hidden");
    playEntrance();
    updateAuthUI();
    const params = new URLSearchParams(window.location.search);
    const routedProduct = findProductFromLocation();
    const sessionEmail = String(session?.user?.email || "").toLowerCase();
    const bound = browserAdminEmail();
    if (session && sessionEmail === ADMIN_EMAIL.toLowerCase() && !bound) {
      localStorage.setItem("drup-browser-admin", sessionEmail);
    }
    const allowed =
      session &&
      sessionEmail === ADMIN_EMAIL.toLowerCase() &&
      sessionEmail === browserAdminEmail() &&
      adminRememberLeft() > 0;
    // Only an ADMIN session that is not allowed (other browser, or its one hour is over) is signed out.
    // A customer's session must survive page reloads, otherwise "my orders" shows "session expired".
    if (session && !allowed && sessionEmail === ADMIN_EMAIL.toLowerCase()) {
      localStorage.removeItem(ADMIN_UNTIL_KEY);
      await withTimeout(db.auth.signOut(), 4000);
    }
    if (!allowed) state.session = null;
    else scheduleAdminExpiry();
    // a direct link to an inner page (product, reviews, orders ...) needs the background data first; the home page never waits for it
    if (routedProduct || ["reviews", "customers", "orders", "my-orders"].includes(params.get("view")) || (allowed && sessionStorage.getItem("drup-admin-open") === "1")) {
      await withTimeout(background, 6000);
    }
    if (params.get("view") === "signup") {
      setStorefrontVisible(false);
      $("#signupPage")?.classList.remove("hidden");
      $("#signupFormPage")?.setAttribute("hidden", "");
      $("#loginFormPage")?.removeAttribute("hidden");
      setTimeout(() => initSignupMap(), 100);
    } else if (["account", "products", "terms", "privacy"].includes(params.get("view"))) {
      window.DrupNav?.openView?.(params.get("view"), { push: false });
    } else if (params.get("view") === "my-orders") {
      showUserOrders();
    } else if (routedProduct) {
      if (params.get("product")) {
        history.replaceState({}, "", productPath(routedProduct));
      }
      showProductPage(routedProduct);
    } else if (params.get("view") === "reviews") {
      showReviewsPage();
    } else if (params.get("view") === "customers" && allowed) {
      showCustomersPage();
    } else if (params.get("view") === "ai" && allowed) {
      showAiPage();
    } else if (params.get("view") === "orders" && allowed) {
      showOrdersPage();
    } else if (allowed && sessionStorage.getItem("drup-admin-open") === "1") {
      showAdmin(true);
    }
  }

  function renderProductsPage(query = "") {
    const grid = $("#ppGrid");
    if (!grid) return;
    const norm = (value) =>
      toLatinDigits(String(value || ""))
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .toLowerCase()
        .trim();
    const q = norm(query);
    const products = state.products
      .filter((product) => !q || norm(product.name).includes(q) || norm(product.code).includes(q) || norm(formatCode(product.code)).includes(q))
      .sort((a, b) => {
        const urgentA = a.urgentUntil > Date.now() ? 1 : 0;
        const urgentB = b.urgentUntil > Date.now() ? 1 : 0;
        if (urgentA !== urgentB) return urgentB - urgentA;
        if (urgentA && urgentB && a.urgentUntil !== b.urgentUntil) return b.urgentUntil - a.urgentUntil;
        return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
      });
    const count = $("#ppCount");
    if (count) count.textContent = q ? `${toFaDigits(String(products.length))} محصول پیدا شد` : `${toFaDigits(String(products.length))} محصول`;
    if (!products.length) {
      grid.innerHTML = '<div class="empty">محصولی برای نمایش پیدا نشد.</div>';
      return;
    }
    grid.innerHTML = products
      .map((product, cardIndex) => {
        const isAvailable = product.stock === "in";
        const image = escapeHtml(product.covers[0] || product.image || fallbackImage(product.name));
        const fallback = fallbackImage(product.name);
        return `
          <article class="card fade-wait" data-detail="${product.id}">
            <div class="media">
              <img src="${image}" alt="تصویر ${escapeHtml(product.name)} در فروشگاه دراپ شاپ" loading="${cardIndex < 6 ? "eager" : "lazy"}" decoding="async" data-fb="${fallback}" onerror="drupImgRetry(this)">
              <span class="badge ${isAvailable ? "in" : "out"}">${isAvailable ? "موجود" : "ناموجود"}</span>
              ${product.urgentUntil > Date.now() ? `<span class="urgent-flag" aria-label="فوری"><b>فوری</b></span>` : ""}
            </div>
            <div class="body">
              <div class="title-row">
                <h3>${escapeHtml(product.name)}</h3>
              </div>
              <div class="price">${priceHtml(product)}</div>
              <p class="desc">${escapeHtml(product.desc)}</p>
              ${isSpecial(product) ? `<div class="sp-row"><span class="sp-badge">تخفیف ویژه٪</span></div>` : ""}
              <button class="btn primary full" type="button" data-order="${product.id}" ${isAvailable ? "" : "disabled"}>${isAvailable ? "افزودن به سبد خرید+" : "فعلاً ناموجود"}</button>
            </div>
          </article>`;
      })
      .join("");
    revealProductCards($$("#ppGrid .card"));
  }

  function geocodeAddress(city, address) {
    if (window.DrupGeo) return window.DrupGeo.forward(city, address);
    const text = [city, address].filter(Boolean).join("، ");
    if (!text) return Promise.resolve(null);
    return fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=fa&countrycodes=ir&q=${encodeURIComponent(text)}`)
      .then((response) => (response.ok ? response.json() : []))
      .then((rows) => (rows && rows[0] ? { lat: Number(rows[0].lat), lng: Number(rows[0].lon) } : null))
      .catch(() => null);
  }

  window.DrupApp = {
    get state() {
      return state;
    },
    get info() {
      return state.info;
    },
    renderInfoText,
    renderProductsPage,
    ensureLeaflet,
    geocodeAddress,
    reverseGeocode: (lat, lng) => (typeof reverseGeocode === "function" ? reverseGeocode(lat, lng) : Promise.resolve("")),
    get db() {
      return db;
    },
    currentUser,
    isRegistered: () => Boolean(currentUser()),
    showToast,
    setStorefrontVisible,
    showCartPage,
    showUserOrders,
    showReviewsPage,
    askLogout,
    restoreSession: restoreCustomerSession,
    openAuth: () => (typeof openAuthPage === "function" ? openAuthPage() : $("#signupOpen")?.click()),
    saveUser: (patch) => {
      const user = currentUser();
      if (!user) return;
      localStorage.setItem("drup-shop-user", JSON.stringify({ ...user, ...patch }));
      updateAuthUI();
    },
  };

  init();
})();
