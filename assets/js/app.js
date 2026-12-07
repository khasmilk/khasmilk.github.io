/**
 * KhasMilk — Interactive UI, Bilingual Toggle (EN/UR), Order Builder & Waitlist
 */

import { BRAND_CONFIG, DELIVERY_AREAS, TRANSLATIONS } from "./data.js";
import { initMotion } from "./motion.js";

let currentLang = "en";

function buildWhatsAppUrl(message) {
  return `${BRAND_CONFIG.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

function getPreferredLang() {
  try {
    const saved = localStorage.getItem("khasmilk_lang");
    if (saved === "ur" || saved === "en") return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return "en";
}

function savePreferredLang(lang) {
  try {
    localStorage.setItem("khasmilk_lang", lang);
  } catch {
    // Ignore storage access restrictions
  }
}

function formatQty(value) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}

document.addEventListener("DOMContentLoaded", () => {
  currentLang = getPreferredLang();

  initHeaderBehavior();
  const orderBuilderApi = initOrderBuilder();
  initProductCard(orderBuilderApi);
  initHeroActions(orderBuilderApi);
  initFaqAccordion();
  initLaunchWaitlistForm();
  initLanguageToggle(orderBuilderApi);

  applyLanguage(currentLang, orderBuilderApi);
  initMotion();
});

/* ==========================================================================
   1. Sticky Header & Mobile Drawer
   ========================================================================== */
function initHeaderBehavior() {
  const header = document.getElementById("site-header");
  const menuBtn = document.getElementById("mobile-menu-toggle");
  const mobileNav = document.getElementById("mobile-nav-drawer");

  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  if (menuBtn && mobileNav) {
    const iconOpen = menuBtn.querySelector("[data-menu-icon-open]");
    const iconClose = menuBtn.querySelector("[data-menu-icon-close]");

    const toggleMenu = (forceState) => {
      const isOpen = typeof forceState === "boolean" ? forceState : menuBtn.getAttribute("aria-expanded") !== "true";
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      mobileNav.classList.toggle("hidden", !isOpen);
      if (iconOpen && iconClose) {
        iconOpen.classList.toggle("hidden", isOpen);
        iconClose.classList.toggle("hidden", !isOpen);
      }
    };

    menuBtn.addEventListener("click", () => toggleMenu());
    mobileNav.querySelectorAll("a").forEach((el) => {
      el.addEventListener("click", () => toggleMenu(false));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        toggleMenu(false);
        menuBtn.focus();
      }
    });
  }
}

/* ==========================================================================
   2. Hero Actions ("Try 3 days" pre-selects 3-day trial & scrolls to builder)
   ========================================================================== */
function initHeroActions(orderBuilderApi) {
  const tryBtn = document.getElementById("hero-try-3days-btn");
  const builderSection = document.getElementById("order-builder");

  if (tryBtn && builderSection && orderBuilderApi) {
    tryBtn.addEventListener("click", () => {
      orderBuilderApi.setPlan("trial");
      builderSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

/* ==========================================================================
   3. Single Product Card (Scrolls to Single Order Builder)
   ========================================================================== */
function initProductCard(orderBuilderApi) {
  const orderBtn = document.getElementById("product-order-btn");
  const builderSection = document.getElementById("order-builder");

  if (orderBtn && builderSection && orderBuilderApi) {
    orderBtn.addEventListener("click", () => {
      orderBuilderApi.setQty(BRAND_CONFIG.minOrderKg);
      builderSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

/* ==========================================================================
   4. Simplified WhatsApp Order Builder (EN + UR Live Total & Validation)
   ========================================================================== */
function initOrderBuilder() {
  const zoneSelect = document.getElementById("estimator-zone");
  const qtyMinusBtn = document.getElementById("milk-qty-minus");
  const qtyPlusBtn = document.getElementById("milk-qty-plus");
  const qtyInput = document.getElementById("milk-qty-input");
  const qtyErrorEl = document.getElementById("qty-error");
  const slotButtons = document.querySelectorAll("[data-delivery-slot]");
  const planButtons = document.querySelectorAll("[data-plan-type]");
  const nameInput = document.getElementById("estimator-name");
  const landmarkInput = document.getElementById("estimator-address");

  const totalEl = document.getElementById("order-live-total");
  const previewEl = document.getElementById("whatsapp-preview-text");
  const sendBtn = document.getElementById("estimator-whatsapp-btn");
  const copyBtn = document.getElementById("estimator-copy-btn");
  const copyFeedback = document.getElementById("estimator-copy-feedback");

  if (!zoneSelect || !qtyInput || !previewEl || !sendBtn) return null;

  const state = {
    areaId: DELIVERY_AREAS[0].id,
    qtyKg: BRAND_CONFIG.minOrderKg,
    qtyRaw: String(BRAND_CONFIG.minOrderKg),
    slot: "morning",
    plan: "daily",
    name: "",
    landmark: "",
  };

  function isQtyValid() {
    return Number.isFinite(state.qtyKg) && state.qtyKg >= BRAND_CONFIG.minOrderKg;
  }

  function setButtonGroupState(buttons, attr, activeValue) {
    buttons.forEach((btn) => {
      const active = btn.dataset[attr] === activeValue;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("bg-[#1638A6]", active);
      btn.classList.toggle("text-white", active);
      btn.classList.toggle("border-[#1638A6]", active);
      btn.classList.toggle("bg-white", !active);
      btn.classList.toggle("text-[#11192E]", !active);
      btn.classList.toggle("border-[#1638A6]/20", !active);
    });
  }

  function getAreaLabel(areaId) {
    const found = DELIVERY_AREAS.find((a) => a.id === areaId) || DELIVERY_AREAS[0];
    return currentLang === "ur" ? found.ur : found.en;
  }

  function getSlotLabel(slot) {
    const t = TRANSLATIONS[currentLang];
    return slot === "evening" ? t.slotEvening : t.slotMorning;
  }

  function getPlanLabel(plan) {
    const t = TRANSLATIONS[currentLang];
    if (plan === "trial") return t.planTrialOption;
    if (plan === "onetime") return t.planOneTimeOption;
    return t.planDailyOption;
  }

  function buildOrderMessage() {
    const areaLabel = getAreaLabel(state.areaId);
    const slotLabel = getSlotLabel(state.slot);
    const planLabel = getPlanLabel(state.plan);
    const qtyFormatted = formatQty(state.qtyKg);
    const totalRs = Math.round(state.qtyKg * BRAND_CONFIG.pricePerKg);
    const nameText = state.name.trim() || (currentLang === "ur" ? "نہیں لکھا گیا" : "Not provided");
    const landmarkText = state.landmark.trim() || (currentLang === "ur" ? "نہیں لکھا گیا" : "Not provided");

    if (currentLang === "ur") {
      return [
        `السلام علیکم ${BRAND_CONFIG.brandName}،`,
        `میں میرپورخاص میں تازہ دودھ کا آرڈر دینا چاہتا/چاہتی ہوں:`,
        ``,
        `• نام: ${nameText}`,
        `• علاقہ: ${areaLabel}`,
        `• مقدار: ${qtyFormatted} کلو`,
        `• کل رقم: ${qtyFormatted} کلو × Rs. ${BRAND_CONFIG.pricePerKg} = Rs. ${totalRs} (مفت ڈیلیوری)`,
        `• وقت: ${slotLabel}`,
        `• پلان: ${planLabel}`,
        `• گھر / نشان: ${landmarkText}`,
      ].join("\n");
    }

    return [
      `Assalam-o-Alaikum ${BRAND_CONFIG.brandName},`,
      `I would like to order fresh milk in Mirpurkhas:`,
      ``,
      `• Name: ${nameText}`,
      `• Area: ${areaLabel}`,
      `• Quantity: ${qtyFormatted} kg`,
      `• Total: ${qtyFormatted} kg × Rs. ${BRAND_CONFIG.pricePerKg} = Rs. ${totalRs} (Free delivery)`,
      `• Time slot: ${slotLabel}`,
      `• Plan: ${planLabel}`,
      `• Landmark: ${landmarkText}`,
    ].join("\n");
  }

  function updateUI() {
    const t = TRANSLATIONS[currentLang];
    const valid = isQtyValid();

    if (qtyMinusBtn) {
      const atMin = !valid || state.qtyKg <= BRAND_CONFIG.minOrderKg;
      qtyMinusBtn.disabled = atMin;
      qtyMinusBtn.classList.toggle("opacity-50", atMin);
    }

    if (qtyErrorEl) {
      qtyErrorEl.textContent = valid ? "" : t.qtyMinError;
      qtyErrorEl.classList.toggle("hidden", valid);
    }

    qtyInput.setAttribute("aria-invalid", String(!valid));
    qtyInput.classList.toggle("border-red-600", !valid);
    qtyInput.classList.toggle("border-[#1638A6]/20", valid);

    setButtonGroupState(slotButtons, "deliverySlot", state.slot);
    setButtonGroupState(planButtons, "planType", state.plan);

    if (!valid) {
      if (totalEl) totalEl.textContent = t.qtyMinError;
      previewEl.textContent = t.qtyMinError;
      sendBtn.setAttribute("aria-disabled", "true");
      sendBtn.removeAttribute("href");
      sendBtn.classList.add("opacity-50", "cursor-not-allowed");
      if (copyBtn) {
        copyBtn.disabled = true;
        copyBtn.classList.add("opacity-50", "cursor-not-allowed");
      }
      return;
    }

    const qtyFormatted = formatQty(state.qtyKg);
    const totalRs = Math.round(state.qtyKg * BRAND_CONFIG.pricePerKg);

    if (totalEl) {
      totalEl.textContent = `${qtyFormatted} kg × Rs. ${BRAND_CONFIG.pricePerKg} = Rs. ${totalRs}`;
    }

    const msg = buildOrderMessage();
    previewEl.textContent = msg;
    sendBtn.setAttribute("aria-disabled", "false");
    sendBtn.href = buildWhatsAppUrl(msg);
    sendBtn.classList.remove("opacity-50", "cursor-not-allowed");
    if (copyBtn) {
      copyBtn.disabled = false;
      copyBtn.classList.remove("opacity-50", "cursor-not-allowed");
    }
  }

  zoneSelect.addEventListener("change", (e) => {
    state.areaId = e.target.value;
    updateUI();
  });

  if (qtyMinusBtn) {
    qtyMinusBtn.addEventListener("click", () => {
      const current = Number.isFinite(state.qtyKg) ? state.qtyKg : BRAND_CONFIG.minOrderKg;
      const next = Math.max(BRAND_CONFIG.minOrderKg, Number((current - BRAND_CONFIG.qtyStepKg).toFixed(2)));
      state.qtyKg = next;
      state.qtyRaw = formatQty(next);
      qtyInput.value = state.qtyRaw;
      updateUI();
    });
  }

  if (qtyPlusBtn) {
    qtyPlusBtn.addEventListener("click", () => {
      const current = Number.isFinite(state.qtyKg) && state.qtyKg >= 0 ? state.qtyKg : 0;
      const next = Math.max(BRAND_CONFIG.minOrderKg, Number((current + BRAND_CONFIG.qtyStepKg).toFixed(2)));
      state.qtyKg = next;
      state.qtyRaw = formatQty(next);
      qtyInput.value = state.qtyRaw;
      updateUI();
    });
  }

  qtyInput.addEventListener("input", (e) => {
    state.qtyRaw = e.target.value;
    const parsed = parseFloat(e.target.value);
    state.qtyKg = Number.isFinite(parsed) ? parsed : NaN;
    updateUI();
  });

  sendBtn.addEventListener("click", (e) => {
    if (!isQtyValid()) {
      e.preventDefault();
      qtyInput.focus();
      updateUI();
    }
  });

  slotButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.slot = btn.dataset.deliverySlot || "morning";
      updateUI();
    });
  });

  planButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.plan = btn.dataset.planType || "daily";
      updateUI();
    });
  });

  if (nameInput) {
    nameInput.addEventListener("input", (e) => {
      state.name = e.target.value;
      updateUI();
    });
  }

  if (landmarkInput) {
    landmarkInput.addEventListener("input", (e) => {
      state.landmark = e.target.value;
      updateUI();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!isQtyValid()) return;
      const text = buildOrderMessage();
      const t = TRANSLATIONS[currentLang];
      try {
        await navigator.clipboard.writeText(text);
        if (copyFeedback) {
          copyFeedback.textContent = t.copiedFeedback;
          copyFeedback.classList.remove("opacity-0");
          setTimeout(() => copyFeedback.classList.add("opacity-0"), 2600);
        }
      } catch {
        if (copyFeedback) {
          copyFeedback.textContent = t.copyFallbackFeedback;
          copyFeedback.classList.remove("opacity-0");
        }
      }
    });
  }

  updateUI();

  return {
    refresh: updateUI,
    setPlan: (plan) => {
      state.plan = plan;
      updateUI();
    },
    setQty: (qty) => {
      const next = Math.max(BRAND_CONFIG.minOrderKg, qty);
      state.qtyKg = next;
      state.qtyRaw = formatQty(next);
      qtyInput.value = state.qtyRaw;
      updateUI();
    },
  };
}

/* ==========================================================================
   5. 6-Question FAQ Accordion
   ========================================================================== */
function initFaqAccordion() {
  const faqTriggers = document.querySelectorAll("[data-faq-trigger]");
  faqTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";

      faqTriggers.forEach((otherBtn) => {
        if (otherBtn !== btn) {
          otherBtn.setAttribute("aria-expanded", "false");
          const otherPanel = document.getElementById(otherBtn.getAttribute("aria-controls") || "");
          if (otherPanel) otherPanel.classList.remove("is-open");
        }
      });

      btn.setAttribute("aria-expanded", String(!isExpanded));
      panel.classList.toggle("is-open", !isExpanded);
    });
  });
}

/* ==========================================================================
   6. Launch Waitlist Form (WhatsApp Number Only -> Google Forms)
   ========================================================================== */
function initLaunchWaitlistForm() {
  const form = document.getElementById("waitlist-form");
  const input = document.getElementById("waitlist-contact");
  const statusEl = document.getElementById("waitlist-status");

  if (!form || !input || !statusEl) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const t = TRANSLATIONS[currentLang];
    const raw = input.value.trim();
    const digits = raw.replace(/\D/g, "");

    if (digits.length < 10 || digits.length > 15) {
      statusEl.textContent = t.waitlistInvalid;
      statusEl.className = "min-h-[1rem] text-xs text-[#FBF2DF]";
      input.focus();
      return;
    }

    const payload = new FormData();
    payload.append(BRAND_CONFIG.waitlistForm.entryKey, raw);

    try {
      await fetch(BRAND_CONFIG.waitlistForm.actionUrl, {
        method: "POST",
        mode: "no-cors",
        body: payload,
      });
    } catch {
      // Offline or blocked; status feedback still updates cleanly
    }

    statusEl.textContent = t.waitlistSuccess;
    statusEl.className = "min-h-[1rem] text-xs text-[#DCE7FB]";
    input.value = "";
  });
}

/* ==========================================================================
   7. English / Urdu Language Toggle (Persisted in localStorage)
   ========================================================================== */
function initLanguageToggle(orderBuilderApi) {
  const toggleBtn = document.getElementById("lang-toggle");
  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    currentLang = currentLang === "en" ? "ur" : "en";
    savePreferredLang(currentLang);
    applyLanguage(currentLang, orderBuilderApi);
  });
}

function applyLanguage(lang, orderBuilderApi) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const htmlEl = document.documentElement;

  htmlEl.setAttribute("lang", lang);
  htmlEl.setAttribute("dir", lang === "ur" ? "rtl" : "ltr");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (key && Object.prototype.hasOwnProperty.call(t, key)) {
      el.textContent = t[key];
    }
  });

  const nameInput = document.getElementById("estimator-name");
  if (nameInput) nameInput.placeholder = t.stepNamePlaceholder;

  const addressInput = document.getElementById("estimator-address");
  if (addressInput) addressInput.placeholder = t.stepLandmarkPlaceholder;

  const waitlistInput = document.getElementById("waitlist-contact");
  if (waitlistInput) waitlistInput.placeholder = t.waitlistPlaceholder;

  const zoneSelect = document.getElementById("estimator-zone");
  if (zoneSelect) {
    Array.from(zoneSelect.options).forEach((opt) => {
      const area = DELIVERY_AREAS.find((a) => a.id === opt.value);
      if (area) opt.textContent = lang === "ur" ? area.ur : area.en;
    });
  }

  const areasList = document.getElementById("delivery-areas-list");
  if (areasList) {
    Array.from(areasList.children).forEach((li, idx) => {
      const area = DELIVERY_AREAS[idx];
      if (area) li.textContent = lang === "ur" ? area.ur : area.en;
    });
  }

  const heroWa = document.getElementById("hero-whatsapp-cta");
  if (heroWa) {
    heroWa.href = buildWhatsAppUrl(
      lang === "ur"
        ? "السلام علیکم KhasMilk، میں تازہ دودھ آرڈر کرنا چاہتا/چاہتی ہوں۔"
        : "Assalam-o-Alaikum KhasMilk, I would like to order fresh milk."
    );
  }

  const unlistedLink = document.getElementById("unlisted-area-link");
  if (unlistedLink) {
    unlistedLink.href = buildWhatsAppUrl(
      lang === "ur"
        ? "السلام علیکم KhasMilk، میرا علاقہ فہرست میں نہیں ہے۔ کیا آپ میرے علاقے میں ڈیلیوری کرتے ہیں؟"
        : "Assalam-o-Alaikum KhasMilk, my area is not listed. Do you deliver to my location in Mirpurkhas?"
    );
  }

  if (orderBuilderApi) {
    orderBuilderApi.refresh();
  }
}
