/**
 * KhasMilk — Interactive UI, Order Builder & Waitlist
 */

import { BRAND_CONFIG, DELIVERY_AREAS } from "./data.js";
import { initMotion } from "./motion.js";

function buildWhatsAppUrl(message) {
  return `${BRAND_CONFIG.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

function formatQty(value) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}

document.addEventListener("DOMContentLoaded", () => {
  initHeaderBehavior();
  const orderBuilderApi = initOrderBuilder();
  initProductCard(orderBuilderApi);
  initHeroActions(orderBuilderApi);
  initFaqAccordion();
  initLaunchWaitlistForm();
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

  document.querySelectorAll("[data-select-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const plan = btn.getAttribute("data-select-plan");
      if (plan && orderBuilderApi && builderSection) {
        orderBuilderApi.setPlan(plan);
        builderSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

/* ==========================================================================
   3. Single Product Card (Scrolls to Single Order Builder)
   ========================================================================== */
function initProductCard(orderBuilderApi) {
  const orderBtn = document.getElementById("product-order-btn");
  const builderSection = document.getElementById("order-builder");

  if (orderBtn && builderSection && orderBuilderApi) {
    orderBtn.addEventListener("click", () => {
      orderBuilderApi.setQty(BRAND_CONFIG.minOrderLtr);
      builderSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

/* ==========================================================================
   4. Simplified WhatsApp Order Builder
   ========================================================================== */
function initOrderBuilder() {
  const zoneSelect = document.getElementById("estimator-zone");
  const qtyMinusBtn = document.getElementById("milk-qty-minus");
  const qtyPlusBtn = document.getElementById("milk-qty-plus");
  const qtyInput = document.getElementById("milk-qty-input");
  const qtyStepperWrap = document.getElementById("milk-qty-stepper");
  const qtyErrorEl = document.getElementById("qty-error");
  const qtyPresetButtons = document.querySelectorAll("[data-qty-preset]");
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
    qtyLtr: BRAND_CONFIG.minOrderLtr,
    slot: "morning",
    plan: "daily",
    name: "",
    landmark: "",
  };

  function isQtyValid() {
    return Number.isFinite(state.qtyLtr) && state.qtyLtr >= BRAND_CONFIG.minOrderLtr;
  }

  function setButtonGroupState(buttons, attr, activeValue) {
    buttons.forEach((btn) => {
      const active = btn.dataset[attr] === activeValue;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("bg-[#0047FF]", active);
      btn.classList.toggle("text-[#F9FAFC]", active);
      btn.classList.toggle("border-[#0047FF]", active);
      btn.classList.toggle("bg-[#F9FAFC]", !active);
      btn.classList.toggle("text-[#111827]", !active);
      btn.classList.toggle("border-[#0047FF]/20", !active);
    });
  }

  function getAreaLabel(areaId) {
    const found = DELIVERY_AREAS.find((a) => a.id === areaId) || DELIVERY_AREAS[0];
    return found.name;
  }

  function getSlotLabel(slot) {
    return slot === "evening" ? BRAND_CONFIG.eveningSlot : BRAND_CONFIG.morningSlot;
  }

  function getPlanLabel(plan) {
    if (plan === "trial") return "3-day trial";
    if (plan === "onetime") return "One-time order";
    return "Daily delivery (pause anytime)";
  }

  function buildOrderMessage() {
    const areaLabel = getAreaLabel(state.areaId);
    const slotLabel = getSlotLabel(state.slot);
    const planLabel = getPlanLabel(state.plan);
    const qtyFormatted = formatQty(state.qtyLtr);
    const totalRs = Math.round(state.qtyLtr * BRAND_CONFIG.pricePerLtr);
    const nameText = state.name.trim() || "Not provided";
    const landmarkText = state.landmark.trim() || "Not provided";

    return [
      `Assalam-o-Alaikum ${BRAND_CONFIG.brandName},`,
      `I would like to order fresh milk in Mirpurkhas:`,
      ``,
      `• Name: ${nameText}`,
      `• Area: ${areaLabel}`,
      `• Quantity: ${qtyFormatted} Ltr`,
      `• Total: ${qtyFormatted} Ltr × Rs. ${BRAND_CONFIG.pricePerLtr} = Rs. ${totalRs} (Free delivery)`,
      `• Time slot: ${slotLabel}`,
      `• Plan: ${planLabel}`,
      `• Landmark: ${landmarkText}`,
    ].join("\n");
  }

  function updateUI() {
    const valid = isQtyValid();
    const minErrorMsg = "Minimum order is 1 Ltr";

    if (qtyMinusBtn) {
      const atMin = !valid || state.qtyLtr <= BRAND_CONFIG.minOrderLtr;
      qtyMinusBtn.disabled = atMin;
      qtyMinusBtn.classList.toggle("opacity-50", atMin);
    }

    if (qtyErrorEl) {
      qtyErrorEl.textContent = valid ? "" : minErrorMsg;
      qtyErrorEl.classList.toggle("hidden", valid);
    }

    qtyInput.setAttribute("aria-invalid", String(!valid));
    if (qtyStepperWrap) {
      qtyStepperWrap.classList.toggle("border-[#FF7A59]", !valid);
      qtyStepperWrap.classList.toggle("bg-[#FF7A59]/15", !valid);
      qtyStepperWrap.classList.toggle("border-[#0047FF]/22", valid);
      qtyStepperWrap.classList.toggle("bg-[#F9FAFC]", valid);
    }

    qtyPresetButtons.forEach((btn) => {
      const presetVal = parseFloat(btn.dataset.qtyPreset || "0");
      const active = valid && Number(state.qtyLtr.toFixed(2)) === presetVal;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("bg-[#FFE169]", active);
      btn.classList.toggle("border-[#FFE169]", active);
      btn.classList.toggle("bg-[#F9FAFC]", !active);
      btn.classList.toggle("border-[#0047FF]/20", !active);
    });

    setButtonGroupState(slotButtons, "deliverySlot", state.slot);
    setButtonGroupState(planButtons, "planType", state.plan);

    if (!valid) {
      if (totalEl) totalEl.textContent = minErrorMsg;
      previewEl.textContent = minErrorMsg;
      sendBtn.setAttribute("aria-disabled", "true");
      sendBtn.removeAttribute("href");
      sendBtn.classList.add("opacity-50", "cursor-not-allowed");
      if (copyBtn) {
        copyBtn.disabled = true;
        copyBtn.classList.add("opacity-50", "cursor-not-allowed");
      }
      return;
    }

    const qtyFormatted = formatQty(state.qtyLtr);
    const totalRs = Math.round(state.qtyLtr * BRAND_CONFIG.pricePerLtr);

    if (totalEl) {
      totalEl.textContent = `${qtyFormatted} Ltr × Rs. ${BRAND_CONFIG.pricePerLtr} = Rs. ${totalRs}`;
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
      const current = Number.isFinite(state.qtyLtr) ? state.qtyLtr : BRAND_CONFIG.minOrderLtr;
      const next = Math.max(BRAND_CONFIG.minOrderLtr, Number((current - BRAND_CONFIG.qtyStepLtr).toFixed(2)));
      state.qtyLtr = next;
      qtyInput.value = formatQty(next);
      updateUI();
    });
  }

  if (qtyPlusBtn) {
    qtyPlusBtn.addEventListener("click", () => {
      const current = Number.isFinite(state.qtyLtr) && state.qtyLtr >= 0 ? state.qtyLtr : 0;
      const next = Math.max(BRAND_CONFIG.minOrderLtr, Number((current + BRAND_CONFIG.qtyStepLtr).toFixed(2)));
      state.qtyLtr = next;
      qtyInput.value = formatQty(next);
      updateUI();
    });
  }

  qtyInput.addEventListener("input", (e) => {
    const parsed = parseFloat(e.target.value);
    state.qtyLtr = Number.isFinite(parsed) ? parsed : NaN;
    updateUI();
  });

  qtyPresetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = parseFloat(btn.dataset.qtyPreset || "1");
      if (Number.isFinite(next) && next >= BRAND_CONFIG.minOrderLtr) {
        state.qtyLtr = next;
        qtyInput.value = formatQty(next);
        updateUI();
      }
    });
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
      try {
        await navigator.clipboard.writeText(text);
        if (copyFeedback) {
          copyFeedback.textContent = "Copied! Paste directly in WhatsApp.";
          copyFeedback.classList.remove("opacity-0");
          setTimeout(() => copyFeedback.classList.add("opacity-0"), 2600);
        }
      } catch {
        if (copyFeedback) {
          copyFeedback.textContent = "Select and copy the preview text above.";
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
      const next = Math.max(BRAND_CONFIG.minOrderLtr, qty);
      state.qtyLtr = next;
      qtyInput.value = formatQty(next);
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
    const raw = input.value.trim();
    const digits = raw.replace(/\D/g, "");

    if (digits.length < 10 || digits.length > 15) {
      statusEl.textContent = "Please enter a valid WhatsApp number (e.g., 0340 3031199).";
      statusEl.className = "inline-flex min-h-[1rem] rounded-full bg-[#FF7A59] px-3 py-1 text-xs font-semibold text-[#111827]";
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

    statusEl.textContent = "Saved! We will notify you on WhatsApp as soon as new dairy items launch.";
    statusEl.className = "inline-flex min-h-[1rem] rounded-full bg-[#FFE169] px-3 py-1 text-xs font-semibold text-[#111827]";
    input.value = "";
  });
}
