/**
 * BUSINESS CONFIGURATION
 * Update these details to match your business before going live.
 */
const BUSINESS_CONFIG = {
  // Use international format WITHOUT "+" or spaces (e.g., "254712345678" or "15551234567")
  whatsappNumber: "254791469983",
  defaultMessage: "Hello! I visited your website and would like to learn more about your services.",
  // Set to true if you want clicking the floating button to open WhatsApp immediately without the popup
  directWhatsAppLaunch: false,
};

/**
 * Build a valid WhatsApp click-to-chat URL and open it in a new tab.
 */
function openWhatsAppChat(customMessage) {
  const cleanPhone = String(BUSINESS_CONFIG.whatsappNumber || "").replace(/\D/g, "");
  if (!cleanPhone) {
    console.error("WhatsApp number is not configured in BUSINESS_CONFIG.");
    return false;
  }
  const message = (customMessage && customMessage.trim()) || BUSINESS_CONFIG.defaultMessage;
  const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
  return true;
}

document.addEventListener("DOMContentLoaded", () => {
  /* ================= DYNAMIC FOOTER YEAR ================= */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ================= HEADER SCROLL EFFECT ================= */
  const header = document.getElementById("header");
  const updateHeaderShadow = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 10);
  };
  window.addEventListener("scroll", updateHeaderShadow, { passive: true });
  updateHeaderShadow();

  /* ================= MOBILE NAVIGATION ================= */
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  const setMenuOpen = (open) => {
    if (!navToggle || !navMenu) return;
    navMenu.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.contains("open");
      setMenuOpen(!isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("open") &&
        header &&
        !header.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 720 && navMenu.classList.contains("open")) {
        setMenuOpen(false);
      }
    });
  }

  /* ================= ACTIVE NAV LINK ON SCROLL ================= */
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const highlightActiveNav = () => {
    if (sections.length === 0) return;

    const atPageBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let activeId = sections[0].getAttribute("id");

    if (atPageBottom) {
      activeId = sections[sections.length - 1].getAttribute("id");
    } else {
      const scrollPosition = window.scrollY + 120;
      for (const section of sections) {
        if (scrollPosition >= section.offsetTop) {
          activeId = section.getAttribute("id");
        }
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
    });
  };
  window.addEventListener("scroll", highlightActiveNav, { passive: true });
  window.addEventListener("resize", highlightActiveNav, { passive: true });
  highlightActiveNav();

  /* ================= CONTACT FORM ================= */
  const contactForm = document.getElementById("contact-form");
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const formStatus = document.getElementById("form-status");
  const formWhatsAppBtn = document.getElementById("form-whatsapp-btn");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const getContactFormValues = () => ({
    name: nameInput?.value.trim() || "",
    email: emailInput?.value.trim() || "",
    message: messageInput?.value.trim() || "",
  });

  const setFormStatus = (text, type = "") => {
    if (!formStatus) return;
    formStatus.textContent = text;
    formStatus.className = type ? `form-status ${type}` : "form-status";
  };

  if (contactForm) {
    contactForm.addEventListener("input", () => {
      if (formStatus?.classList.contains("error")) {
        setFormStatus("");
      }
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const { name, email, message } = getContactFormValues();

      if (!name) {
        setFormStatus("Please enter your full name.", "error");
        nameInput?.focus();
        return;
      }

      if (!email || !emailPattern.test(email)) {
        setFormStatus("Please enter a valid email address.", "error");
        emailInput?.focus();
        return;
      }

      if (!message) {
        setFormStatus("Please enter a message before sending.", "error");
        messageInput?.focus();
        return;
      }

      // Placeholder confirmation (connect to a backend or form service later)
      setFormStatus(
        `Thank you, ${name}! Your message has been received. We will get back to you soon.`,
        "success"
      );
      contactForm.reset();
    });
  }

  if (formWhatsAppBtn) {
    formWhatsAppBtn.addEventListener("click", () => {
      const { name, email, message } = getContactFormValues();
      const parts = [];
      if (name) parts.push(`Name: ${name}`);
      if (email) parts.push(`Email: ${email}`);
      if (message) parts.push(`Message: ${message}`);

      const composed =
        parts.length > 0
          ? `Hello! Here is my inquiry from your website:\n${parts.join("\n")}`
          : BUSINESS_CONFIG.defaultMessage;

      openWhatsAppChat(composed);
    });
  }

  /* ================= FLOATING WHATSAPP WIDGET ================= */
  const whatsappWidget = document.getElementById("whatsapp-widget");
  const whatsappToggle = document.getElementById("whatsapp-toggle");
  const whatsappPopup = document.getElementById("whatsapp-popup");
  const whatsappClose = document.getElementById("whatsapp-close");
  const whatsappForm = document.getElementById("whatsapp-form");
  const whatsappInput = document.getElementById("whatsapp-input");
  let popupFocusTimer = null;

  const setPopupOpen = (open, { returnFocus = false } = {}) => {
    if (!whatsappPopup || !whatsappToggle) return;
    if (popupFocusTimer) {
      clearTimeout(popupFocusTimer);
      popupFocusTimer = null;
    }

    whatsappPopup.classList.toggle("open", open);
    whatsappPopup.setAttribute("aria-hidden", String(!open));
    whatsappPopup.inert = !open;
    whatsappToggle.setAttribute("aria-expanded", String(open));

    if (open && whatsappInput) {
      popupFocusTimer = setTimeout(() => {
        if (whatsappPopup.classList.contains("open")) {
          whatsappInput.focus();
        }
      }, 150);
    } else if (!open && returnFocus) {
      whatsappToggle.focus();
    }
  };

  if (whatsappToggle) {
    whatsappToggle.addEventListener("click", () => {
      if (BUSINESS_CONFIG.directWhatsAppLaunch) {
        openWhatsAppChat(BUSINESS_CONFIG.defaultMessage);
        return;
      }
      const isCurrentlyOpen = whatsappPopup?.classList.contains("open");
      setPopupOpen(!isCurrentlyOpen);
    });
  }

  if (whatsappClose) {
    whatsappClose.addEventListener("click", () =>
      setPopupOpen(false, { returnFocus: true })
    );
  }

  if (whatsappForm) {
    whatsappForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const userMessage = whatsappInput?.value.trim() || BUSINESS_CONFIG.defaultMessage;
      openWhatsAppChat(userMessage);
      if (whatsappInput) {
        whatsappInput.value = "";
      }
      setPopupOpen(false);
    });
  }

  // Close menus/popups on Escape or outside clicks
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (whatsappPopup?.classList.contains("open")) {
      setPopupOpen(false, { returnFocus: true });
    }
    if (navMenu?.classList.contains("open")) {
      setMenuOpen(false);
      navToggle?.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      whatsappWidget &&
      whatsappPopup?.classList.contains("open") &&
      !whatsappWidget.contains(event.target)
    ) {
      setPopupOpen(false);
    }
  });
});
