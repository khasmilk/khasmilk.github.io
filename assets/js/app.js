/**
 * [BRAND NAME] — Interactive UI, Mirpurkhas Zone Estimator & WhatsApp Order Engine
 * Vanilla ES6+ modular logic, zero runtime dependencies.
 */

import { BRAND_CONFIG, MIRPURKHAS_ZONES, PRODUCTS_CATALOG, TIMELINE_STEPS } from "./data.js";
import { initMotion } from "./motion.js";

function buildWhatsAppUrl(message) {
  return `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

document.addEventListener("DOMContentLoaded", () => {
  initHeaderBehavior();
  initProductCards();
  initTimelineInteraction();
  initMirpurkhasEstimator();
  initFaqAccordion();
  initQuickOrderModal();
  initLaunchWaitlistForm();
  initMotion({
    onTimelineProgress: (stepIndex) => setActiveTimelineStep(stepIndex, false),
  });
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
    mobileNav.querySelectorAll("a, button").forEach((el) => {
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
   2. Product Cards: Size Selector + Nutrition/Purity Accordion + Quick Order
   ========================================================================== */
function initProductCards() {
  const productState = {
    milk: PRODUCTS_CATALOG.milk.defaultSize,
    yogurt: PRODUCTS_CATALOG.yogurt.defaultSize,
  };

  // Size selector buttons
  document.querySelectorAll("[data-size-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const productId = btn.dataset.productId;
      const size = btn.dataset.sizeBtn;
      if (!productId || !size) return;

      productState[productId] = size;

      // Update active pill styling within this product group
      document.querySelectorAll(`[data-size-btn][data-product-id="${productId}"]`).forEach((sibling) => {
        const active = sibling === btn;
        sibling.setAttribute("aria-pressed", String(active));
        sibling.classList.toggle("bg-[#1638A6]", active);
        sibling.classList.toggle("text-white", active);
        sibling.classList.toggle("border-[#1638A6]", active);
        sibling.classList.toggle("bg-white", !active);
        sibling.classList.toggle("text-[#11192E]", !active);
        sibling.classList.toggle("border-[#1638A6]/20", !active);
      });

      // Update selected size readout if present
      const sizeReadout = document.querySelector(`[data-selected-size-label="${productId}"]`);
      if (sizeReadout) {
        sizeReadout.textContent = size;
      }
    });
  });

  // Nutrition & Purity Specs Accordions
  document.querySelectorAll("[data-spec-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      panel.classList.toggle("is-open", !isExpanded);
    });
  });

  // Order via WhatsApp buttons on product cards open the Quick Order Modal pre-filled
  document.querySelectorAll("[data-open-order-product]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const productId = btn.dataset.openOrderProduct || "milk";
      const chosenSize = productState[productId] || PRODUCTS_CATALOG[productId]?.defaultSize || "1 Litre";
      window.openQuickOrderModal({ productId, size: chosenSize });
    });
  });
}

/* ==========================================================================
   3. Interactive 4-Step Farm-to-Doorstep Timeline
   ========================================================================== */
let currentTimelineIndex = 0;

function setActiveTimelineStep(index, updateDetail = true) {
  if (index < 0 || index >= TIMELINE_STEPS.length) return;
  currentTimelineIndex = index;

  document.querySelectorAll("[data-timeline-step]").forEach((card, idx) => {
    const active = idx === index;
    card.classList.toggle("is-active", active);
    card.setAttribute("aria-current", active ? "step" : "false");
  });

  if (updateDetail) {
    const progressLine = document.getElementById("timeline-progress-line");
    if (progressLine) {
      progressLine.style.transform = `scaleX(${(index + 1) / TIMELINE_STEPS.length})`;
    }
  }
}

function initTimelineInteraction() {
  const stepCards = document.querySelectorAll("[data-timeline-step]");
  if (!stepCards.length) return;

  setActiveTimelineStep(0, true);

  stepCards.forEach((card, idx) => {
    card.addEventListener("click", () => setActiveTimelineStep(idx, true));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setActiveTimelineStep(idx, true);
      }
    });
  });
}

/* ==========================================================================
   4. Mirpurkhas Coverage Checker & Interactive Order Estimator
   ========================================================================== */
function initMirpurkhasEstimator() {
  const zoneSelect = document.getElementById("estimator-zone");
  const zoneChips = document.querySelectorAll("[data-zone-chip]");
  const statusPill = document.getElementById("zone-status-pill");
  const morningTimeEl = document.getElementById("zone-morning-window");
  const eveningTimeEl = document.getElementById("zone-evening-window");
  const zoneNoteEl = document.getElementById("zone-route-note");

  const planButtons = document.querySelectorAll("[data-plan-type]");
  const slotButtons = document.querySelectorAll("[data-delivery-slot]");
  const milkQtyMinus = document.getElementById("milk-qty-minus");
  const milkQtyPlus = document.getElementById("milk-qty-plus");
  const milkQtyDisplay = document.getElementById("milk-qty-display");
  const addYogurtCheck = document.getElementById("addon-yogurt");
  const customerAddressInput = document.getElementById("estimator-address");

  const previewEl = document.getElementById("whatsapp-preview-text");
  const previewRouteBadge = document.getElementById("preview-route-badge");
  const sendBtn = document.getElementById("estimator-whatsapp-btn");
  const copyBtn = document.getElementById("estimator-copy-btn");
  const copyFeedback = document.getElementById("estimator-copy-feedback");

  if (!zoneSelect || !previewEl || !sendBtn) return;

  const state = {
    zoneId: MIRPURKHAS_ZONES[0].id,
    plan: "Daily Morning Subscription",
    slot: "Morning (6:30 AM – 8:30 AM)",
    milkLitres: 1.5,
    addYogurt: false,
    addressNote: "",
  };

  function getSelectedZone() {
    return MIRPURKHAS_ZONES.find((z) => z.id === state.zoneId) || MIRPURKHAS_ZONES[0];
  }

  function renderZoneDetails() {
    const zone = getSelectedZone();
    if (statusPill) {
      statusPill.textContent = `${zone.status} • ${zone.routeCode}`;
    }
    if (morningTimeEl) morningTimeEl.textContent = zone.morningWindow;
    if (eveningTimeEl) eveningTimeEl.textContent = zone.eveningWindow;
    if (zoneNoteEl) zoneNoteEl.textContent = zone.notes;

    zoneChips.forEach((chip) => {
      const active = chip.dataset.zoneChip === state.zoneId;
      chip.setAttribute("aria-pressed", String(active));
      chip.classList.toggle("bg-[#1638A6]", active);
      chip.classList.toggle("text-white", active);
      chip.classList.toggle("border-[#1638A6]", active);
      chip.classList.toggle("bg-white", !active);
      chip.classList.toggle("text-[#11192E]", !active);
      chip.classList.toggle("border-[#1638A6]/20", !active);
    });
  }

  function buildEstimatorMessage() {
    const zone = getSelectedZone();
    const items = [`- Pure Farm-Fresh Milk: ${state.milkLitres} Litre(s)`];
    if (state.addYogurt) items.push("- Artisanal Set Yogurt (Dahi): 1 kg");

    const lines = [
      `Assalam-o-Alaikum ${BRAND_CONFIG.brandName} Team,`,
      `I would like to request fresh dairy delivery in Mirpurkhas:`,
      ``,
      `• Plan: ${state.plan}`,
      `• Colony / Area: ${zone.name} (${zone.routeCode})`,
      `• Preferred Slot: ${state.slot}`,
      `• Daily Order:`,
      ...items,
    ];

    if (state.addressNote.trim()) {
      lines.push(`• Street / Landmark: ${state.addressNote.trim()}`);
    }

    lines.push(``, `Please confirm availability and morning delivery start date.`);
    return lines.join("\n");
  }

  function updateEstimatorUI() {
    const zone = getSelectedZone();
    renderZoneDetails();
    if (milkQtyDisplay) {
      milkQtyDisplay.textContent = `${state.milkLitres} L`;
    }
    if (previewRouteBadge) {
      previewRouteBadge.textContent = `${zone.routeCode} • ${zone.morningWindow}`;
    }
    const msg = buildEstimatorMessage();
    previewEl.textContent = msg;
    sendBtn.href = buildWhatsAppUrl(msg);
  }

  zoneSelect.addEventListener("change", (e) => {
    state.zoneId = e.target.value;
    updateEstimatorUI();
  });

  zoneChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      state.zoneId = chip.dataset.zoneChip;
      zoneSelect.value = state.zoneId;
      updateEstimatorUI();
    });
  });

  planButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.plan = btn.dataset.planType;
      planButtons.forEach((b) => {
        const active = b === btn;
        b.setAttribute("aria-pressed", String(active));
        b.classList.toggle("bg-[#1638A6]", active);
        b.classList.toggle("text-white", active);
        b.classList.toggle("bg-white", !active);
        b.classList.toggle("text-[#11192E]", !active);
      });
      updateEstimatorUI();
    });
  });

  slotButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.slot = btn.dataset.deliverySlot;
      slotButtons.forEach((b) => {
        const active = b === btn;
        b.setAttribute("aria-pressed", String(active));
        b.classList.toggle("bg-[#1638A6]", active);
        b.classList.toggle("text-white", active);
        b.classList.toggle("bg-white", !active);
        b.classList.toggle("text-[#11192E]", !active);
      });
      updateEstimatorUI();
    });
  });

  if (milkQtyMinus) {
    milkQtyMinus.addEventListener("click", () => {
      state.milkLitres = Math.max(0.5, Number((state.milkLitres - 0.5).toFixed(1)));
      updateEstimatorUI();
    });
  }

  if (milkQtyPlus) {
    milkQtyPlus.addEventListener("click", () => {
      state.milkLitres = Math.min(10, Number((state.milkLitres + 0.5).toFixed(1)));
      updateEstimatorUI();
    });
  }

  if (addYogurtCheck) {
    addYogurtCheck.addEventListener("change", (e) => {
      state.addYogurt = e.target.checked;
      updateEstimatorUI();
    });
  }

  if (customerAddressInput) {
    customerAddressInput.addEventListener("input", (e) => {
      state.addressNote = e.target.value;
      updateEstimatorUI();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = buildEstimatorMessage();
      try {
        await navigator.clipboard.writeText(text);
        if (copyFeedback) {
          copyFeedback.textContent = "Copied! Paste directly in WhatsApp.";
          copyFeedback.classList.remove("opacity-0");
          setTimeout(() => copyFeedback.classList.add("opacity-0"), 2600);
        }
      } catch {
        if (copyFeedback) {
          copyFeedback.textContent = "Press Ctrl+C to copy the preview text.";
          copyFeedback.classList.remove("opacity-0");
        }
      }
    });
  }

  updateEstimatorUI();
}

/* ==========================================================================
   5. Health & Nutrition FAQ Accordion
   ========================================================================== */
function initFaqAccordion() {
  const faqTriggers = document.querySelectorAll("[data-faq-trigger]");
  faqTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";

      // Close sibling items for clean editorial focus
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
   6. Quick WhatsApp Order Drawer / Modal
   ========================================================================== */
function initQuickOrderModal() {
  const modal = document.getElementById("quick-order-modal");
  const closeBtns = document.querySelectorAll("[data-close-modal]");
  const productSelect = document.getElementById("modal-product");
  const sizeInput = document.getElementById("modal-size");
  const zoneSelect = document.getElementById("modal-zone");
  const slotSelect = document.getElementById("modal-slot");
  const nameInput = document.getElementById("modal-name");
  const submitLink = document.getElementById("modal-whatsapp-submit");

  if (!modal || !productSelect || !sizeInput || !zoneSelect || !slotSelect || !submitLink) return;

  let lastFocusedEl = null;

  function syncModalWhatsAppLink() {
    const productOption = productSelect.options[productSelect.selectedIndex]?.text || "Pure Farm-Fresh Milk";
    const size = sizeInput.value.trim() || "1 Litre";
    const zone = zoneSelect.value;
    const slot = slotSelect.value;
    const customer = nameInput?.value.trim();

    const lines = [
      `Assalam-o-Alaikum ${BRAND_CONFIG.brandName},`,
      `Quick Doorstep Order (Mirpurkhas):`,
      `• Product: ${productOption}`,
      `• Pack Size: ${size}`,
      `• Area: ${zone}`,
      `• Preferred Window: ${slot}`,
    ];
    if (customer) lines.push(`• Name / Street: ${customer}`);
    lines.push(`Please confirm my morning delivery!`);

    submitLink.href = buildWhatsAppUrl(lines.join("\n"));
  }

  window.openQuickOrderModal = ({ productId = "milk", size = "1 Litre" } = {}) => {
    lastFocusedEl = document.activeElement;
    productSelect.value = productId;
    sizeInput.value = size;
    syncModalWhatsAppLink();

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    setTimeout(() => {
      productSelect.focus();
    }, 60);
  };

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll("[data-open-quick-order]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.openQuickOrderModal({
        productId: btn.dataset.defaultProduct || "milk",
        size: btn.dataset.defaultSize || "1 Litre",
      });
    });
  });

  closeBtns.forEach((btn) => btn.addEventListener("click", closeModal));

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  function getModalFocusables() {
    return Array.from(
      modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
  }

  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      closeModal();
      return;
    }
    if (e.key === "Tab") {
      const focusables = getModalFocusables();
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  [productSelect, sizeInput, zoneSelect, slotSelect, nameInput].forEach((field) => {
    if (field) {
      field.addEventListener("input", syncModalWhatsAppLink);
      field.addEventListener("change", syncModalWhatsAppLink);
    }
  });
}

/* ==========================================================================
   7. Footer Cheese & Ghee Waitlist Form
   ========================================================================== */
function initLaunchWaitlistForm() {
  const form = document.getElementById("waitlist-form");
  const input = document.getElementById("waitlist-contact");
  const statusEl = document.getElementById("waitlist-status");
  const waBtn = document.getElementById("waitlist-whatsapp-link");

  if (!form || !input || !statusEl) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (val.length < 5) {
      statusEl.textContent = "Please enter a valid WhatsApp number or email address.";
      statusEl.className = "mt-2 text-xs text-[#FBF2DF]";
      input.focus();
      return;
    }

    const msg = `Assalam-o-Alaikum ${BRAND_CONFIG.brandName}, please notify me (${val}) when Flavored Milk, Artisanal Cheese & Pure Bilona Desi Ghee launch in Mirpurkhas!`;
    if (waBtn) {
      waBtn.href = buildWhatsAppUrl(msg);
      waBtn.classList.remove("hidden");
      waBtn.classList.add("inline-flex");
    }

    statusEl.textContent = "You're on the early-access list for Mirpurkhas Flavored Milk, Cheese & Desi Ghee.";
    statusEl.className = "mt-2 text-xs text-[#DCE7FB]";
    input.value = "";
  });
}
