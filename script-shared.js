/* KidsGastro shared site bundle — clean rebuild.
   Shared architecture and behaviour live here; each sub-page stores its own body content. */

/* ===== BLOCK: SITE_CONFIG ===== */
const SITE_CONFIG = {
  basePath: "/",
  features: {
    animations: true,
    navStyle: "hamburger", // "hamburger" | "dropdown" | "inline"
    announcementBar: true,
    whatsappBooking: true,
    whatsappFloat: true,
    photoOfMonth: true,
    videoCarousel: true,
    galleryLightbox: true,
    footerShare: true,
    backToTop: true,
    newsletter: true,
    scrollProgress: true,
    offlineCache: true
  },
  contact: {
    phoneDisplay: "+91 98210 20576",
    phoneE164: "919821020576",
    email: "drnitinmohanpaedsgastro@gmail.com",
    maps: "https://www.google.com/maps?cid=9598972484913852260&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF",
    rezeptRx: "https://rezeptrx.com/dr/dr-nitin-mohan-pediatrician-hisar#book",
    recaptchaSiteKey: "6LfFKg4uAAAAAOxm7Evqvms6EGZHfO5AoulNITCc",
    recaptchaVerifyUrl: "https://drnitinmohan-backend.drnitinmohanpaedsgastro.workers.dev/api/recaptcha/verify",
    patientQuestionUrl: "https://drnitinmohan-backend.drnitinmohanpaedsgastro.workers.dev/api/patient-question"
  },
  nav: [
    { label: "Why Dr. Nitin Mohan", path: "/about/" },
    { label: "Treatments", path: "/treatments/" },
    { label: "Services", path: "/services/" },
    { label: "FAQs", path: "/faqs/" },
    { label: "Blog", path: "/blog/" },
    { label: "Publication", path: "/publications/" },
    { label: "Gallery", path: "/gallery/" },
    { label: "Contact Us", path: "/contact/" },
    { label: "Patient Experience", path: "/patient-experience/" }
  ],
  content: {
    announcement: "OFFLINE APPOINTMENTS AVAILABLE RIGHT NOW. CLICK THE APPOINTMENT BUTTON BELOW TO PROCEED.",
    brand: "KidsGastro by Dr. Nitin Mohan",
    hospital: "Churamani Multispeciality Hospital",
    address: "Delhi Road, Camp Chowk, Krishna Nagar Colony, Hisar, Haryana 125001",
    footer: "Copyright © 2026 Dr. Nitin Mohan. All rights reserved.",
    home: {
      heroEyebrow: "Paediatric gastroenterology",
      heroTitle: "Specialist gastro care",
      aboutParagraphOne: "Dr. Nitin Mohan is a Consultant Paediatric Gastroenterologist, Hepatologist and Nutritionist at Churamani Multispeciality Hospital, Hisar. His qualifications include MBBS, MD (Paediatrics), FISPGHAN and MNNF.",
      aboutParagraphTwo: "His academic and professional journey is associated with prestigious medical institutions, including PGIMS Rohtak, Sir Ganga Ram Hospital, New Delhi, and ABVIMS & Dr. RML Hospital, New Delhi. His clinical focus includes paediatric digestive disorders, liver diseases, pancreatic conditions, feeding difficulties, poor weight gain and nutritional problems.",
      aboutLink: "Find out more",
      storiesEyebrow: "Beyond the clinic",
      storiesHeading: "Clinical work & community education",
      storiesDescription: "Selected moments from clinical practice, professional education and community health awareness.",
      clinicalImageLabel: "Clinical work",
      clinicalStoryKicker: "01 · Clinical practice",
      clinicalStoryHeading: "Care centred on children and families",
      clinicalStoryDescription: "A glimpse of the clinical setting and the work that supports paediatric digestive health.",
      educationImageLabel: "Community education",
      educationStoryKicker: "02 · Community education",
      educationStoryHeading: "Health education session",
      educationStoryDescription: "Dr. Nitin Mohan speaking at a health education event.",
      photoImageLabel: "From KidsGastro",
      photoKicker: "KidsGastro moments",
      photoHeading: "Photo of the month",
      photoDescription: "A recent moment from KidsGastro.",
      socialHeading: "Stay connected with KidsGastro",
      instagramLabel: "Instagram",
      instagramHandle: "@kidsgastro",
      instagramAction: "Visit Instagram profile ↗",
      linkedinLabel: "LinkedIn",
      linkedinName: "Dr. Nitin Mohan",
      linkedinAction: "View professional profile ↗",
      scholarLabel: "Google Scholar",
      scholarName: "Dr. Nitin Mohan",
      scholarAction: "View publications ↗",
      clinicEyebrow: "Find the clinic",
      clinicHeading: "Churamani Multispeciality Hospital",
      clinicAddress: "Delhi Road, Camp Chowk, Krishna Nagar Colony, Hisar, Haryana 125001",
      clinicPhotoCaption: "Hospital entrance",
      clinicMapAction: "Open in Google Maps ↗",
      newsletterHeading: "Newsletters",
      newsletterDescription: "Occasional updates and new resources from KidsGastro.",
      newsletterEmailLabel: "Enter your email address",
      newsletterSubmit: "Request updates"
    }
  }
};
/* ===== END BLOCK: SITE_CONFIG ===== */

(() => {
  "use strict";
  const root = document.documentElement;
  const body = document.body;

  /* Treat each full-screen form as a same-page history entry. Browser/Android
     Back therefore dismisses the topmost open form before leaving the page. */
  const siteDialogHistoryEntries = [];
  let siteDialogHistorySequence = 0;

  function pushSiteDialogHistoryEntry(id, closeCallback) {
    const token = `kg-dialog-${id}-${Date.now()}-${++siteDialogHistorySequence}`;
    const currentState = window.history.state;
    const nextState = currentState && typeof currentState === "object"
      ? { ...currentState }
      : {};
    const nextStack = siteDialogHistoryEntries.map(entry => entry.token);
    nextStack.push(token);
    nextState.__kgSiteDialogStack = nextStack;

    try {
      window.history.pushState(nextState, "", window.location.href);
      siteDialogHistoryEntries.push({ id, token, closeCallback, backRequested: false });
    } catch (error) {
      console.warn("[KidsGastro] Dialog Back handling could not add a history entry:", error);
    }
  }

  function requestSiteDialogHistoryClose(id) {
    const entry = [...siteDialogHistoryEntries].reverse().find(item => item.id === id);
    const topEntry = siteDialogHistoryEntries[siteDialogHistoryEntries.length - 1];
    const stateStack = window.history.state && window.history.state.__kgSiteDialogStack;
    if (entry && entry === topEntry && !entry.backRequested && Array.isArray(stateStack) &&
        stateStack[stateStack.length - 1] === entry.token) {
      /* The popstate handler will reconcile the stack. The dialog itself is
         closed immediately by its normal close function for responsive UI. */
      entry.backRequested = true;
      window.history.back();
    }
  }

  window.addEventListener("popstate", event => {
    const destinationStack = Array.isArray(event.state && event.state.__kgSiteDialogStack)
      ? event.state.__kgSiteDialogStack
      : [];

    while (siteDialogHistoryEntries.length) {
      const topEntry = siteDialogHistoryEntries[siteDialogHistoryEntries.length - 1];
      if (destinationStack.includes(topEntry.token)) break;
      siteDialogHistoryEntries.pop();
      try {
        topEntry.closeCallback?.({ fromHistory: true });
      } catch (error) {
        console.error("[KidsGastro] Could not close a dialog after Back navigation:", error);
      }
    }
  });

  const SITE_CONTROLS_API = "https://kidsgastro-site-controls.drnitinmohanpaedsgastro.workers.dev";
  const SITE_CONTROLS_CACHE_KEY = "kg_site_controls_cache_v1";
  let siteControlsResolved = false;
  let siteBookingEnabled = false;
  const cachedSiteControls = readCachedSiteControls();
  const siteControlsRequest = startSiteControlsRequest();
  const feature = name => SITE_CONFIG.features[name] !== false;

  /* Passive GA4 page tagging only. No delegated click/submit listeners are
     registered here, so measurement cannot intercept either protected form. */
  function ensureGoogleAnalytics() {
    try {
      const host = String(location.hostname || "").toLowerCase();
      if (location.protocol === "file:" || host === "localhost" || host === "127.0.0.1" || host === "::1") return;
      const measurementId = "G-G05Y857EP8";
      const existingTag = Array.from(document.scripts).some(script =>
        script.src && script.src.includes("googletagmanager.com/gtag/js") && script.src.includes(measurementId)
      );
      if (!window.dataLayer || typeof window.dataLayer.push !== "function") window.dataLayer = [];
      if (typeof window.gtag !== "function") {
        window.gtag = function () { window.dataLayer.push(arguments); };
      }
      if (!window.__kgGa4Configured) {
        window.gtag("js", new Date());
        window.gtag("config", measurementId);
        window.__kgGa4Configured = true;
      }
      if (!existingTag) {
        const tag = document.createElement("script");
        tag.async = true;
        tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
        (document.head || document.documentElement).append(tag);
      }
    } catch (_) {
      /* Analytics is optional and must never block the site. */
    }
  }
  const EXISTING_HTML_PAGES = new Set([
    "404", "about", "admin", "blog", "contact", "faqs", "gallery", "index",
    "patient-experience", "publications", "services", "treatments", "updates"
  ]);
  const configuredBase = String(SITE_CONFIG.basePath || "/");
  /* All public HTML files and shared assets are at the website root. Local file
     previews therefore use ./ while the live custom domain uses /. */
  const basePath = window.location.protocol === "file:"
    ? "./"
    : (configuredBase.endsWith("/") ? configuredBase : configuredBase + "/");
  const asset = path => basePath + String(path).replace(/^\/+/, "");
  const pageSlug = slug => String(slug).replace(/^\/+|\/+$/g, "").replace(/\.html$/i, "");
  const routePath = slug => {
    const clean = pageSlug(slug);
    if (!clean || clean.toLowerCase() === "index") return homeUrl();
    if (window.location.protocol === "file:") {
      return asset((EXISTING_HTML_PAGES.has(clean) ? clean : "index") + ".html");
    }
    return asset(clean + "/");
  };
  const safeText = value => String(value == null ? "" : value);
  const escapeHtml = value => safeText(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[ch]));


  const PRODUCTION_FORM_ORIGINS = new Set([
    "https://drnitinmohan.com",
    "https://www.drnitinmohan.com"
  ]);

  function getFormEnvironmentError() {
    if (PRODUCTION_FORM_ORIGINS.has(window.location.origin)) return "";
    return "For security, online form submissions are available on the live KidsGastro website only. Please open https://drnitinmohan.com to submit this form. Local and offline previews are for viewing and cannot submit forms.";
  }

  let recaptchaApiLoading = null;

  function loadRecaptchaApi() {
    if (recaptchaApiLoading) return recaptchaApiLoading;

    recaptchaApiLoading = new Promise((resolve, reject) => {
      let settled = false;
      let pollTimer = null;
      let hostTimer = null;
      let activeScript = null;
      let triedFallback = false;
      let readyQueuedFor = null;

      const cleanup = () => {
        if (pollTimer !== null) window.clearTimeout(pollTimer);
        if (hostTimer !== null) window.clearTimeout(hostTimer);
        if (activeScript) {
          activeScript.removeEventListener('load', checkReady);
          activeScript.removeEventListener('error', handleScriptError);
        }
      };

      const finish = (problem, api) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (problem) reject(problem);
        else resolve(api);
      };

      const pollReady = () => {
        if (settled) return;
        const api = window.grecaptcha;
        if (api && typeof api.ready === 'function' &&
            typeof api.render === 'function' && typeof api.execute === 'function') {
          if (readyQueuedFor !== api) {
            readyQueuedFor = api;
            try {
              api.ready(() => {
                if (settled) return;
                readyQueuedFor = null;
                const readyApi = window.grecaptcha;
                if (readyApi && typeof readyApi.render === 'function' &&
                    typeof readyApi.execute === 'function') {
                  finish(null, readyApi);
                } else {
                  pollTimer = window.setTimeout(pollReady, 80);
                }
              });
            } catch (_) {
              readyQueuedFor = null;
            }
          }
        } else {
          readyQueuedFor = null;
        }
        pollTimer = window.setTimeout(pollReady, 80);
      };

      const handleScriptError = () => {
        if (!triedFallback) {
          loadHost('www.recaptcha.net');
        } else {
          finish(new Error('Google reCAPTCHA could not be loaded from either Google or recaptcha.net. Check the connection or browser content blocker, then try again.'));
        }
      };

      const checkReady = () => pollReady();

      const loadHost = host => {
        if (settled) return;
        if (host === 'www.recaptcha.net') triedFallback = true;
        if (activeScript) {
          activeScript.removeEventListener('load', checkReady);
          activeScript.removeEventListener('error', handleScriptError);
        }
        activeScript = document.createElement('script');
        activeScript.src = `https://${host}/recaptcha/api.js?render=explicit`;
        activeScript.async = true;
        activeScript.defer = true;
        activeScript.addEventListener('load', checkReady, { once: true });
        activeScript.addEventListener('error', handleScriptError, { once: true });
        document.head.append(activeScript);

        if (hostTimer !== null) window.clearTimeout(hostTimer);
        hostTimer = window.setTimeout(() => {
          if (settled) return;
          if (!triedFallback) loadHost('www.recaptcha.net');
          else finish(new Error('reCAPTCHA did not become ready. Check your internet connection, browser privacy settings or content blocker, then reload and try again.'));
        }, 12000);
        pollReady();
      };

      const existingScript = document.querySelector('script[src*="/recaptcha/api.js"]');
      if (window.grecaptcha && typeof window.grecaptcha.ready === 'function' &&
          typeof window.grecaptcha.render === 'function' &&
          typeof window.grecaptcha.execute === 'function') {
        pollReady();
        hostTimer = window.setTimeout(() => {
          if (!settled && !triedFallback) loadHost('www.recaptcha.net');
          else if (!settled) finish(new Error('reCAPTCHA did not become ready. Please reload and try again.'));
        }, 12000);
      } else if (existingScript) {
        activeScript = existingScript;
        activeScript.addEventListener('load', checkReady, { once: true });
        activeScript.addEventListener('error', handleScriptError, { once: true });
        pollReady();
        hostTimer = window.setTimeout(() => {
          if (!settled && !triedFallback) loadHost('www.recaptcha.net');
          else if (!settled) finish(new Error('reCAPTCHA did not become ready. Check your connection or browser privacy settings, then try again.'));
        }, 12000);
      } else {
        loadHost('www.google.com');
      }
    }).catch(error => {
      recaptchaApiLoading = null;
      throw error;
    });

    return recaptchaApiLoading;
  }

  function hasVisibleCaptchaChallenge() {
    return Array.from(document.querySelectorAll('iframe[src*="/bframe"], iframe[title*="challenge"]')).some(frame => {
      const rect = frame.getBoundingClientRect();
      const style = window.getComputedStyle(frame);
      return style.display !== "none" && style.visibility !== "hidden" &&
        rect.width > 100 && rect.height > 100 && rect.bottom > 0 && rect.top < window.innerHeight;
    });
  }

  function syncWhatsAppFloatForDialogs() {
    const floatingButton = document.getElementById("floating-booking");
    if (!floatingButton) return;

    const bookingDialog = document.getElementById("kg-rb-booking-dialog");
    const questionDialog = document.getElementById("kg-patient-question-dialog");
    const isOpen = element => Boolean(
      element && (element.open || element.hasAttribute("open"))
    );

    /* Keep the WhatsApp shortcut out of the way while either dialog is active.
       Restore it only after both dialogs have closed. */
    floatingButton.hidden = !feature("whatsappFloat") ||
      isOpen(bookingDialog) || isOpen(questionDialog);
  }

  const currentFile = String(window.location.pathname || "").split("/").pop().replace(/\.html?$/i, "").toLowerCase();
  let activePage = body.dataset.sitePage || (currentFile && currentFile !== "index" ? currentFile : "home");
  const endoscopyAnimation = document.querySelector(".kg-endoscopy-animation svg");
  if (endoscopyAnimation && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches && typeof endoscopyAnimation.pauseAnimations === "function") {
    endoscopyAnimation.pauseAnimations();
  }
  root.dataset.navStyle = SITE_CONFIG.features.navStyle;

  function ensureSharedAssets() {
    const sharedStylesheet = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .find(link => /(?:^|\/)style-shared\.css(?:[?#]|$)/i.test(link.getAttribute("href") || ""));
    if (!sharedStylesheet) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `${asset("style-shared.css")}?v=20261217-footer-question-cta-1`;
      link.dataset.kgSharedStyles = "true";
      document.head.append(link);
    }
    /* Keep an existing render-blocking stylesheet in place. Rewriting its href
       after first paint can trigger a second download and a flash of unstyled UI. */
    const faviconUrl = `${asset("assets/kidsgastro-logo.webp")}?v=20261122`;
    const icons = [...document.querySelectorAll('link[rel~="icon"], link[rel="shortcut icon"]')];
    if (icons.length) {
      icons.forEach(icon => {
        icon.href = faviconUrl;
        icon.type = "image/webp";
      });
    } else {
      const icon = document.createElement("link");
      icon.rel = "icon";
      icon.href = faviconUrl;
      icon.type = "image/webp";
      document.head.append(icon);
    }
    const appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
    if (appleIcon) appleIcon.href = faviconUrl;
  }

  /* ===== BLOCK: HEADER_FOOTER ===== */
  const homeUrl = () => window.location.protocol === "file:" ? "./" : basePath;
  const hrefFor = item => {
    if (item.href) return item.href;
    if (item.homeAnchor) return `${homeUrl()}#${encodeURIComponent(item.homeAnchor)}`;
    return routePath(item.path || "index");
  };

  function ensureSharedShell() {
    let announcementMount = document.getElementById("site-announcement-mount");
    let headerMount = document.getElementById("site-header-mount");
    let footerMount = document.getElementById("site-footer-mount");
    const main = document.getElementById("site-main") || document.querySelector("main");

    if (!headerMount) {
      headerMount = document.createElement("div");
      headerMount.id = "site-header-mount";
      const skip = body.querySelector(".site-skip");
      if (skip) skip.insertAdjacentElement("afterend", headerMount);
      else body.insertBefore(headerMount, body.firstChild);
    }
    if (!announcementMount) {
      announcementMount = document.createElement("div");
      announcementMount.id = "site-announcement-mount";
      headerMount.insertAdjacentElement("afterend", announcementMount);
    } else {
      headerMount.insertAdjacentElement("afterend", announcementMount);
    }
    if (!footerMount) {
      footerMount = document.createElement("div");
      footerMount.id = "site-footer-mount";
      if (main) main.insertAdjacentElement("afterend", footerMount);
      else body.append(footerMount);
    }

    if (feature("scrollProgress") && !document.getElementById("scroll-progress")) {
      const progress = document.createElement("div");
      progress.id = "scroll-progress";
      progress.className = "scroll-progress";
      progress.setAttribute("aria-hidden", "true");
      progress.hidden = true;
      body.append(progress);
    }

    if (feature("galleryLightbox")) {
      let viewer = document.getElementById("image-viewer");
      const viewerIsComplete = viewer && viewer.querySelector(".viewer-toolbar") &&
        viewer.querySelector(".viewer-stage img") && viewer.querySelector("[data-viewer-pagination]");
      if (!viewer) {
        viewer = document.createElement("div");
        viewer.id = "image-viewer";
        body.append(viewer);
      }
      if (!viewerIsComplete) {
        viewer.className = "image-viewer";
        viewer.hidden = true;
        viewer.setAttribute("role", "dialog");
        viewer.setAttribute("aria-modal", "true");
        viewer.setAttribute("aria-label", "Image viewer");
        viewer.innerHTML = `
          <div class="viewer-toolbar" role="toolbar" aria-label="Image zoom controls">
            <button class="viewer-zoom-out" type="button" aria-label="Zoom out">−</button>
            <button class="viewer-reset" type="button" aria-label="Reset zoom">Reset</button>
            <span class="viewer-zoom-level" aria-live="polite">100%</span>
            <button class="viewer-zoom-in" type="button" aria-label="Zoom in">+</button>
            <button class="viewer-close" type="button" aria-label="Close image viewer">×</button>
          </div>
          <div class="viewer-stage"><img alt="" src=""></div>
          <div class="nhs-inchworm is-inverted" data-viewer-pagination hidden aria-label="Image pagination"></div>`;
      }
    }
  }

  function renderNav() {
    const links = SITE_CONFIG.nav.map(item => {
      const label = escapeHtml(item.label);
      const description = item.description ? `<small>${escapeHtml(item.description)}</small>` : "";
      const itemClass = item.path === "/contact/" ? ' class="site-nav-contact"' : "";
      return `<a${itemClass} href="${escapeHtml(hrefFor(item))}" data-site-link>${label}${description}</a>`;
    }).join("");
    /* The public Login link is intentionally last. The admin route performs
       first-stage authentication and redirects to /updates. */
    const loginAction = `<a class="site-nav-login" href="${escapeHtml(routePath("admin"))}" data-site-link>Login</a>`;
    return `<nav class="site-navigation" aria-label="Main navigation">
      <a class="site-brand" href="${escapeHtml(homeUrl())}" aria-label="KidsGastro home">
        <img src="${asset("assets/kidsgastro-logo.webp")}" alt="KidsGastro logo" width="54" height="54">
        <span>${escapeHtml(SITE_CONFIG.content.brand)}</span>
      </a>
      <button class="site-nav-trigger" type="button" aria-controls="site-nav-links" aria-expanded="false" aria-label="Open navigation">
        <span class="nav-trigger-lines" aria-hidden="true"><span></span><span></span><span></span></span>
      </button>
      <div class="site-nav-links" id="site-nav-links">
        ${links}${loginAction}
      </div>
    </nav>`;
  }

  function initHeaderFooter() {
    const headerMount = document.getElementById("site-header-mount");
    if (headerMount) headerMount.innerHTML = `<header class="kg-rebuild-header">${renderNav()}</header>`;
    const footerMount = document.getElementById("site-footer-mount");
    if (footerMount) {
      footerMount.innerHTML = `<footer class="site-footer">
        <div class="site-footer-contact"><div class="site-container site-footer-grid">
          <div class="site-footer-location"><strong>Location</strong><p>${escapeHtml(SITE_CONFIG.content.hospital)}</p><p>Hisar, Haryana</p><a href="${escapeHtml(SITE_CONFIG.contact.maps)}" target="_blank" rel="noopener noreferrer">View location ↗</a></div>
          <div><strong>Phone</strong><a href="tel:+${SITE_CONFIG.contact.phoneE164}">${escapeHtml(SITE_CONFIG.contact.phoneDisplay)}</a></div>
          <div id="site-footer-share-mount"></div>
        </div>
        <div class="site-container site-footer-actions">
          <div class="patient-question-cta">
            <button class="patient-question-trigger" id="patient-question-trigger" type="button"
              data-haptic="action" aria-haspopup="dialog" aria-expanded="false"
              aria-controls="kg-patient-question-dialog">Ask Dr. Nitin Mohan</button>
          </div>
        </div></div>
        <div class="site-container site-footer-bottom"><a class="site-footer-brand" href="${escapeHtml(homeUrl())}" aria-label="KidsGastro home"><img src="${asset("assets/kidsgastro-logo.webp")}" alt="KidsGastro logo" width="50" height="50"><span>KidsGastro<small>Paediatric Gastroenterology · Dr. Nitin Mohan</small></span></a><p>${escapeHtml(SITE_CONFIG.content.footer)}</p><button class="site-back-to-top" type="button">Back to top ↑</button></div>
      </footer>`;
    }
  }
  function initHeaderFooterHaptics() {
    /*
      One delegated handler covers the shared header/footer and page-level
      controls, including controls added after initial page rendering. The
      Vibration API controls pulse duration, not motor intensity; the longer
      patterns below use longer, more noticeable pulses than a light tap.
    */
    const patterns = Object.freeze({
      tap: 42,
      type: 22,
      toggle: [50, 20, 42],
      action: [68, 26, 56]
    });

    const playHaptic = (type = "tap") => {
      if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return false;
      const pattern = patterns[type] || patterns.tap;
      try { return navigator.vibrate(pattern); } catch (_) { return false; }
    };

    /* Expose the same safe helper for gesture-driven controls such as image viewing and carousel swipes. */
    window.KGHaptics = playHaptic;

    const interactiveSelector = [
      "a[href]", "button", "summary", "[role=button]", "[role=tab]", "[role=switch]", "[data-haptic]"
    ].join(", ");
    const changeSelector = [
      "select", "input[type=checkbox]", "input[type=radio]", "input[type=range]",
      "input[type=date]", "input[type=time]", "[role=switch]"
    ].join(", ");
    const textEntrySelector = [
      "input:not([type])", "input[type=text]", "input[type=email]", "input[type=tel]",
      "input[type=search]", "input[type=url]", "input[type=password]", "input[type=number]",
      "textarea", "[contenteditable=true]", "[role=textbox]"
    ].join(", ");
    let lastTypingHapticAt = -Infinity;

    const isUnavailable = control => Boolean(
      !control || control.disabled || control.readOnly ||
      control.getAttribute("aria-disabled") === "true" || control.getAttribute("aria-readonly") === "true" ||
      control.closest("[inert]") || control.closest("[data-loop-clone]")
    );

    const hapticTypeFor = control => {
      if (control.matches(
        ".site-nav-trigger, .floating-booking, #appointment-trigger, #booking-submit, " +
        ".appointment-option, .booking-slot, .newsletter-submit, .faq-orbit-arrow, .site-back-to-top, " +
        ".kg-viewable-image, #back-to-top, [data-haptic=action]"
      )) return "action";
      if (control.matches("summary, [role=switch], [role=tab], [data-haptic=toggle]")) return "toggle";
      return "tap";
    };

    document.addEventListener("click", event => {
      const target = event.target;
      const control = target && target.closest ? target.closest(interactiveSelector) : null;
      if (isUnavailable(control)) return;
      playHaptic(hapticTypeFor(control));
    }, { passive: true });

    /* A short, rate-limited pulse accompanies real text entry without turning
       fast typing into a continuous vibration. This covers static and dynamic
       dialogs, newsletter fields, and editable controls across every page. */
    document.addEventListener("input", event => {
      if (!event.isTrusted || event.isComposing) return;
      const target = event.target;
      const control = target && target.closest ? target.closest(textEntrySelector) : null;
      if (isUnavailable(control)) return;

      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      if (now - lastTypingHapticAt < 60) return;
      lastTypingHapticAt = now;
      playHaptic("type");
    }, { passive: true });

    /* Non-text controls vibrate once when their value changes. */
    document.addEventListener("change", event => {
      const target = event.target;
      const control = target && target.closest ? target.closest(changeSelector) : null;
      if (isUnavailable(control)) return;
      playHaptic(control.matches("input[type=checkbox], input[type=radio], [role=switch]") ? "toggle" : "tap");
    }, { passive: true });
  }

  function initBookHaloEcho() {
    const halo = document.querySelector(".book-halo");
    if (!halo) return;
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let lastReplayAt = 0;
    const replay = () => {
      const now = Date.now();
      // pageshow, focus and visibilitychange can fire together on a return.
      if (now - lastReplayAt < 1000) return;
      lastReplayAt = now;
      halo.classList.remove("is-echoing");
      void halo.offsetWidth;
      halo.classList.add("is-echoing");
    };

    replay();
    window.addEventListener("pageshow", replay);
    window.addEventListener("focus", replay);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) replay();
    });
  }
  /* ===== END BLOCK: HEADER_FOOTER ===== */

  function initBrandLogoLinks() {
    const home = homeUrl();
    document.querySelectorAll("img").forEach(image => {
      const source = image.getAttribute("src") || "";
      const alt = image.getAttribute("alt") || "";
      const isBrandLogo = /kg(?:%20|\s)logo\.webp/i.test(source) || /kidsgastro\s+logo/i.test(alt);
      if (!isBrandLogo) return;
      const existingLink = image.closest("a");
      if (existingLink) {
        existingLink.href = home;
        existingLink.removeAttribute("target");
      } else {
        const link = document.createElement("a");
        link.className = "kg-logo-link";
        link.href = home;
        link.setAttribute("aria-label", "KidsGastro home");
        image.parentNode.insertBefore(link, image);
        link.append(image);
      }
      image.draggable = false;
    });
  }



  /* ===== BLOCK: NAV ===== */
  function setNavOpen(open) {
    const nav = document.querySelector(".site-navigation");
    const trigger = nav && nav.querySelector(".site-nav-trigger");
    const links = nav && nav.querySelector(".site-nav-links");
    if (!nav || !trigger || !links) return;
    nav.dataset.open = String(Boolean(open));
    trigger.setAttribute("aria-expanded", String(Boolean(open)));
    trigger.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }

  function initNav() {
    const nav = document.querySelector(".site-navigation");
    if (!nav) return;
    const trigger = nav.querySelector(".site-nav-trigger");
    trigger.addEventListener("click", () => {
      const open = nav.dataset.open !== "true";
      setNavOpen(open);
    });
    const closeFromOutside = event => {
      if (nav.contains(event.target)) return;
      if (nav.dataset.open === "true") setNavOpen(false);
    };
    document.addEventListener("pointerdown", closeFromOutside, true);
    document.addEventListener("click", event => {
      if (event.target.closest(".site-nav-links a")) setNavOpen(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && nav.dataset.open === "true") {
        setNavOpen(false);
        trigger.focus();
        window.KGHaptics?.("toggle");
      }
    });
  }
  /* ===== END BLOCK: NAV ===== */

  /* ===== BLOCK: CLEAN_URLS ===== */
  function initCanonicalUrls() {
    if (window.location.protocol === "file:" || activePage === "not-found") return;
    const currentSlug = pageSlug(window.location.pathname);
    const cleanSlug = !currentSlug || currentSlug.toLowerCase() === "index" ? "" : currentSlug;
    const cleanPath = cleanSlug ? `/${cleanSlug}/` : "/";
    const canonicalUrl = `${window.location.origin}${cleanPath}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = canonicalUrl;
    let openGraphUrl = document.querySelector('meta[property="og:url"]');
    if (openGraphUrl) openGraphUrl.content = canonicalUrl;
    if (window.location.pathname !== cleanPath && /(?:index|[a-z0-9-]+)\.html?$/i.test(window.location.pathname)) {
      window.history.replaceState(window.history.state, "", cleanPath + window.location.search + window.location.hash);
    }
  }
  /* ===== END BLOCK: CLEAN_URLS ===== */

  /* ===== BLOCK: PAGE_ROUTING ===== */
  function initPage() {
    const target = document.getElementById("site-page-content");
    const main = document.getElementById("site-main");
    if (!target || !main) return;

    target.querySelectorAll("a[href^='/']").forEach(link => {
      const href = link.getAttribute("href");
      const clean = href.replace(/^\/+|\/+$/g, "");
      const route = pageSlug(clean);
      link.setAttribute("href", EXISTING_HTML_PAGES.has(route) ? routePath(route) : asset(clean));
    });
    target.querySelectorAll("img[src^='/']").forEach(image => {
      image.setAttribute("src", asset(image.getAttribute("src")));
    });
    main.classList.add("site-page-main");
  }
  /* ===== END BLOCK: PAGE_ROUTING ===== */

  /* ===== BLOCK: HOME_CONTENT ===== */
  function initHomeContent() {
    if (activePage !== "home") return;
    const values = SITE_CONFIG.content.home || {};
    document.querySelectorAll("[data-site-copy]").forEach(element => {
      const key = element.dataset.siteCopy;
      if (Object.prototype.hasOwnProperty.call(values, key)) element.textContent = values[key];
    });
  }
  /* ===== END BLOCK: HOME_CONTENT ===== */

  /* ===== BLOCK: HERO_TYPING ===== */
  function initHeroTyping() {
    const target = document.querySelector("[data-typed-phrase]");
    if (!target) return;

    const phrases = ["for children", "in Hisar"];
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fadeDuration = 300;
    target.textContent = phrases[0];
    if (reduceMotion) return;

    let index = 0;
    window.setInterval(() => {
      target.classList.add("is-fading");
      window.setTimeout(() => {
        index = (index + 1) % phrases.length;
        target.textContent = phrases[index];
        target.classList.remove("is-fading");
      }, fadeDuration);
    }, 2000);
  }
  /* ===== END BLOCK: HERO_TYPING ===== */

  /* ===== BLOCK: ANNOUNCEMENT ===== */
  function initAnnouncement() {
    if (!feature("announcementBar")) return;
    const mount = document.getElementById("site-announcement-mount");
    if (!mount) return;
    const text = escapeHtml(SITE_CONFIG.content.announcement);
    mount.innerHTML = `
      <div class="site-announcement" role="region" aria-label="KidsGastro announcement">
        <div class="site-announcement-viewport">
          <div class="site-announcement-track">
            <span>${text}</span>
            <span aria-hidden="true">${text}</span>
            <span aria-hidden="true">${text}</span>
            <span aria-hidden="true">${text}</span>
          </div>
        </div>
        <button class="site-announcement-toggle" type="button" data-haptic="toggle"
          aria-label="Pause announcement" aria-pressed="false" title="Pause announcement">
          <svg class="site-announcement-pause-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <rect x="6.5" y="5.5" width="4" height="13" rx="1.25" fill="currentColor"/>
            <rect x="13.5" y="5.5" width="4" height="13" rx="1.25" fill="currentColor"/>
          </svg>
          <svg class="site-announcement-play-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M8 5.25c0-.62.68-.99 1.2-.65l10.1 6.65a.9.9 0 0 1 0 1.5L9.2 19.4c-.52.34-1.2-.03-1.2-.65V5.25Z" fill="currentColor"/>
          </svg>
        </button>
      </div>`;

    const ticker = mount.querySelector(".site-announcement");
    const toggle = ticker.querySelector(".site-announcement-toggle");
    const pauseIcon = toggle.querySelector(".site-announcement-pause-icon");
    const playIcon = toggle.querySelector(".site-announcement-play-icon");
    applyAnnouncementSettings(cachedSiteControls, ticker);

    const setAnnouncementPaused = paused => {
      ticker.classList.toggle("is-paused", paused);
      toggle.classList.toggle("is-paused", paused);
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.setAttribute("aria-label", paused ? "Play announcement" : "Pause announcement");
      toggle.title = paused ? "Play announcement" : "Pause announcement";
      pauseIcon.setAttribute("aria-hidden", "true");
      playIcon.setAttribute("aria-hidden", "true");
    };
    setAnnouncementPaused(ticker.classList.contains("is-paused"));

    toggle.addEventListener("click", () => {
      setAnnouncementPaused(!ticker.classList.contains("is-paused"));
      toggle.classList.remove("is-tapped");
      void toggle.offsetWidth;
      toggle.classList.add("is-tapped");
    });
    toggle.addEventListener("animationend", event => {
      if (event.animationName === "kg-announcement-control-tap") {
        toggle.classList.remove("is-tapped");
      }
    });

    /* Keep the default and remotely supplied marquee copy unselectable and uncopiable. */
    ["selectstart", "copy", "cut", "dragstart", "contextmenu"].forEach(type => {
      ticker.addEventListener(type, event => {
        if (!event.target.closest(".site-announcement-toggle")) event.preventDefault();
      });
    });
    const preventMarqueeCopy = event => {
      const selection = window.getSelection && window.getSelection();
      if (!selection || !selection.rangeCount) return;
      try {
        if (selection.getRangeAt(0).intersectsNode(ticker)) event.preventDefault();
      } catch (_) {
        /* Some browser selection implementations do not expose intersectsNode. */
      }
    };
    document.addEventListener("copy", preventMarqueeCopy, true);
    document.addEventListener("cut", preventMarqueeCopy, true);
  }
  /* ===== END BLOCK: ANNOUNCEMENT ===== */

  /* ===== BLOCK: BOOKING ===== */
  function initBooking() {
    const picker = document.querySelector(".appointment-picker");
    if (!feature("whatsappBooking")) {
      if (picker) picker.hidden = true;
      const existingDialog = document.getElementById("kg-rb-booking-dialog");
      if (existingDialog) existingDialog.hidden = true;
      return;
    }
    if (picker) picker.hidden = false;
    const initialTrigger = document.getElementById("appointment-trigger");
    if (initialTrigger && !siteControlsResolved) {
      initialTrigger.disabled = true;
      initialTrigger.setAttribute("aria-disabled", "true");
    }

    const bookingLoaderSvg = `<svg class="kg-whatsapp-transition-loader" width="64" height="64" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><g class="kg-whatsapp-transition-loader-orbit"><rect x="20" y="34" width="60" height="32" rx="16" fill="none" stroke="#005EB8" stroke-width="4.5"/><circle class="kg-whatsapp-transition-loader-dot kg-whatsapp-transition-loader-dot-blue" cx="32" cy="50" r="8.5" fill="#003087"/><circle class="kg-whatsapp-transition-loader-dot kg-whatsapp-transition-loader-dot-gold" cx="68" cy="50" r="8.5" fill="#FFB81C"/></g></svg>`;

    const bookingMarkup = `
      <form id="booking-form" class="booking-form" novalidate autocomplete="on">
        <div class="booking-head"><h2 id="kg-rb-booking-heading">Enter details</h2><button type="button" class="dialog-close" data-close-booking aria-label="Close appointment form">×</button></div>
        <div class="booking-fields">
          <label><span>Patient name <span class="required-asterisk" aria-hidden="true">*</span></span><input id="booking-patient-name" name="patientName" type="text" autocomplete="name" required></label>
          <label><span>Patient age <span class="required-asterisk" aria-hidden="true">*</span></span><input id="booking-patient-age" name="patientAge" type="text" autocomplete="on" maxlength="60" required></label>
          <div class="booking-date-label" id="booking-date-picker" role="group" aria-labelledby="booking-date-title" tabindex="-1">
            <span class="booking-date-title" id="booking-date-title">Preferred date <span class="required-asterisk" aria-hidden="true">*</span></span>
            <input id="booking-date" name="date" type="hidden" required>
            <div class="booking-date-control-wrap">
              <div class="booking-date-control">
                <button type="button" class="booking-calendar-toggle" aria-label="Open calendar" aria-controls="booking-calendar" aria-expanded="false">
                  <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7.5 3.5v3M16.5 3.5v3M4 9h16M8 12.5h.01M12 12.5h.01M16 12.5h.01M8 16h.01M12 16h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
                </button>
                <span class="booking-date-or" aria-hidden="true">OR</span>
                <input id="booking-date-display" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="DD/MM/YYYY" aria-label="Type preferred date as day, month and year">
              </div>
              <div id="booking-calendar" class="booking-calendar" role="group" aria-label="Appointment date calendar" hidden></div>
            </div>
          </div>
          <label class="booking-time-field"><span>Preferred time (30-minute slots) <span class="required-asterisk" aria-hidden="true">*</span></span>
            <input id="booking-time" name="time" type="hidden" required>
            <div id="booking-slot-grid" class="booking-slot-grid" role="group" tabindex="-1" aria-label="Available 30-minute appointment slots"></div>
            <div id="booking-slot-idle" class="booking-slot-idle" aria-hidden="true">${bookingLoaderSvg}</div>
          </label>
          <p id="booking-time-notice" class="booking-time-notice" role="status" aria-live="polite" hidden>No slots left today. Please select tomorrow’s date.</p>
        </div>
        <p id="booking-error" class="site-status" role="status" aria-live="polite"></p>
        <div id="booking-selection-summary" class="booking-selection-summary" role="status" aria-live="polite" hidden>
          <div class="booking-selection-summary-item" data-selection-date>
            <span>Selected date</span><strong id="booking-selection-date"></strong>
          </div>
          <div class="booking-selection-summary-item" data-selection-time>
            <span>Selected time</span><strong id="booking-selection-time"></strong>
          </div>
        </div>
        <div class="booking-actions"><button type="submit" class="site-button site-button-primary" id="booking-submit">Continue Booking</button></div>
        <p class="captcha-disclosure">This site is protected by reCAPTCHA.</p>
        <div id="booking-recaptcha-slot" class="recaptcha-slot" aria-hidden="true"></div>
      </form>`

    let dialog = document.getElementById("kg-rb-booking-dialog");
    let bookingBackdrop = document.getElementById("kg-booking-backdrop");
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "kg-rb-booking-dialog";
      dialog.id = "kg-rb-booking-dialog";
      dialog.setAttribute("aria-labelledby", "kg-rb-booking-heading");
      dialog.innerHTML = bookingMarkup;
      body.append(dialog);
    } else {
      dialog.innerHTML = bookingMarkup;
    }
    dialog.setAttribute("aria-modal", "true");

    if (!bookingBackdrop) {
      bookingBackdrop = document.createElement("div");
      bookingBackdrop.id = "kg-booking-backdrop";
      bookingBackdrop.className = "kg-booking-backdrop";
      bookingBackdrop.hidden = true;
      dialog.before(bookingBackdrop);
    }
    bookingBackdrop.addEventListener("click", () => {
      window.KGHaptics?.("tap");
      closeBooking();
    });

    let floatingButton = document.getElementById("floating-booking");
    if (!floatingButton) {
      floatingButton = document.createElement("button");
      floatingButton.className = "floating-booking";
      floatingButton.id = "floating-booking";
      floatingButton.type = "button";
      floatingButton.hidden = true;
      floatingButton.setAttribute("aria-label", "Book via WhatsApp");
      floatingButton.title = "Book via WhatsApp";
      body.append(floatingButton);
    }

    const form = dialog.querySelector("#booking-form");
    const trigger = document.getElementById("appointment-trigger");
    const options = document.getElementById("appointment-options");
    const dateInput = dialog.querySelector("#booking-date");
    const dateDisplay = dialog.querySelector("#booking-date-display");
    const dateCalendar = dialog.querySelector("#booking-calendar");
    const dateCalendarToggle = dialog.querySelector(".booking-calendar-toggle");
    const datePicker = dialog.querySelector("#booking-date-picker");
    const timeInput = dialog.querySelector("#booking-time");
    const timeNotice = dialog.querySelector("#booking-time-notice");
    const selectionSummary = dialog.querySelector("#booking-selection-summary");
    const selectionSummaryDate = dialog.querySelector("#booking-selection-date");
    const selectionSummaryTime = dialog.querySelector("#booking-selection-time");
    const selectionSummaryDateItem = selectionSummary?.querySelector("[data-selection-date]");
    const selectionSummaryTimeItem = selectionSummary?.querySelector("[data-selection-time]");
    const slotGrid = dialog.querySelector("#booking-slot-grid");
    const slotIdle = dialog.querySelector("#booking-slot-idle");
    const error = dialog.querySelector("#booking-error");
    const submit = dialog.querySelector("#booking-submit");
    if (!form || !dateInput || !dateDisplay || !dateCalendar || !dateCalendarToggle || !datePicker || !timeInput || !timeNotice || !selectionSummary || !selectionSummaryDate || !selectionSummaryTime || !selectionSummaryDateItem || !selectionSummaryTimeItem || !slotGrid || !error || !submit) return;

    function stopContinueAttention() {
      submit.classList.remove("needs-attention");
    }

    function revealContinueBooking() {
      /* Restart the existing attention animation each time a visitor chooses
         an available slot, including when they change their selection. */
      submit.classList.remove("needs-attention");
      void submit.offsetWidth;
      submit.classList.add("needs-attention");

      const reducedMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior = reducedMotion ? "auto" : "smooth";
      const scrollToContinueButton = () => {
        if (!isDialogOpen() || !form.isConnected) return;
        /* .booking-form, not the outer dialog, owns vertical scrolling. Scroll
           far enough to show the complete reCAPTCHA disclosure below the action
           button, rather than stopping as soon as the button itself is visible. */
        const formRect = form.getBoundingClientRect();
        const disclosure = form.querySelector(".captcha-disclosure");
        const actionRect = submit.getBoundingClientRect();
        const targetRect = disclosure ? disclosure.getBoundingClientRect() : actionRect;
        const visibleBottom = formRect.top + form.clientTop + form.clientHeight - 18;
        const overflow = targetRect.bottom - visibleBottom;
        if (overflow <= 0) return;

        const maxScroll = Math.max(0, form.scrollHeight - form.clientHeight);
        const top = Math.min(maxScroll, Math.max(0, form.scrollTop + overflow));
        if (typeof form.scrollTo === "function") {
          form.scrollTo({ top, behavior });
        } else {
          form.scrollTop = top;
        }
      };

      window.requestAnimationFrame(scrollToContinueButton);
      window.setTimeout(scrollToContinueButton, 220);
    }

    function settleBookingCaptcha(problem, token) {
      if (!bookingRecaptchaPending) return;
      const pending = bookingRecaptchaPending;
      bookingRecaptchaPending = null;
      window.clearTimeout(pending.timeoutId);
      if (problem) pending.reject(problem);
      else pending.resolve(token);
    }

    function resetBookingRecaptcha() {
      bookingRecaptchaToken = "";
      if (bookingRecaptchaWidget !== null && window.grecaptcha) {
        try { window.grecaptcha.reset(bookingRecaptchaWidget); } catch (_) {}
      }
    }

    function ensureBookingRecaptcha() {
      const slot = dialog.querySelector("#booking-recaptcha-slot");
      if (!slot) return Promise.reject(new Error("The booking security check could not be initialized. Please reload the page."));
      if (bookingRecaptchaWidget !== null) return Promise.resolve(bookingRecaptchaWidget);
      if (bookingRecaptchaLoading) return bookingRecaptchaLoading;

      bookingRecaptchaLoading = loadRecaptchaApi().then(() => {
        try {
          if (!window.grecaptcha || typeof window.grecaptcha.render !== "function") {
            throw new Error("Google reCAPTCHA is not ready. Please try again.");
          }
          bookingRecaptchaWidget = window.grecaptcha.render(slot, {
            sitekey: SITE_CONFIG.contact.recaptchaSiteKey,
            size: "invisible",
            badge: "bottomright",
            theme: "light",
            callback: token => {
              bookingRecaptchaToken = token || "";
              if (bookingRecaptchaToken) settleBookingCaptcha(null, bookingRecaptchaToken);
            },
            "error-callback": () => {
              const problem = new Error("Google reCAPTCHA encountered a network or configuration error. Please try again.");
              if (isDialogOpen()) error.textContent = problem.message;
              settleBookingCaptcha(problem);
            },
            "expired-callback": () => {
              bookingRecaptchaToken = "";
              const problem = new Error("reCAPTCHA verification expired. Please submit again.");
              if (isDialogOpen()) error.textContent = problem.message;
              settleBookingCaptcha(problem);
            }
          });
          if (bookingRecaptchaWidget === null || bookingRecaptchaWidget === undefined) {
            throw new Error("Google reCAPTCHA could not create the booking security check. Please try again.");
          }
          return bookingRecaptchaWidget;
        } catch (problem) {
          throw problem instanceof Error
            ? problem
            : new Error("Unable to initialize reCAPTCHA for appointment booking. Please try again.");
        }
      }).finally(() => { bookingRecaptchaLoading = null; });
      return bookingRecaptchaLoading;
    }

    async function executeBookingRecaptcha(expectedAttempt) {
      let readinessTimeoutId;
      try {
        await Promise.race([
          ensureBookingRecaptcha(),
          new Promise((_, reject) => {
            readinessTimeoutId = window.setTimeout(() => {
              reject(new Error("Google reCAPTCHA is taking too long to load. Please check your connection and try again."));
            }, 26000);
          })
        ]);
      } finally {
        if (readinessTimeoutId) window.clearTimeout(readinessTimeoutId);
      }

      if (expectedAttempt !== bookingSubmissionAttempt || !isDialogOpen()) {
        throw new DOMException("Booking security check cancelled.", "AbortError");
      }
      if (!window.grecaptcha || bookingRecaptchaWidget === null || typeof window.grecaptcha.execute !== "function") {
        throw new Error("Invisible reCAPTCHA is not ready. Please close and reopen the booking form.");
      }
      if (bookingRecaptchaPending) {
        settleBookingCaptcha(new DOMException("A previous reCAPTCHA check was cancelled.", "AbortError"));
      }

      return new Promise((resolve, reject) => {
        const pending = {
          resolve,
          reject,
          timeoutId: window.setTimeout(() => {
            if (bookingRecaptchaPending !== pending) return;
            bookingRecaptchaPending = null;
            reject(new Error("Google reCAPTCHA did not finish verification. Please try again."));
          }, 25000)
        };
        bookingRecaptchaPending = pending;
        try {
          window.grecaptcha.execute(bookingRecaptchaWidget);
        } catch (_) {
          settleBookingCaptcha(new Error("Unable to start reCAPTCHA verification. Please try again."));
        }
      });
    }

    async function verifyBookingRecaptchaToken(token, expectedAttempt) {
      const controller = new AbortController();
      activeBookingVerificationController = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(SITE_CONFIG.contact.recaptchaVerifyUrl, {
          method: "POST",
          mode: "cors",
          credentials: "omit",
          cache: "no-store",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({ token })
        });
        const result = await response.json().catch(() => null);
        if (expectedAttempt !== bookingSubmissionAttempt || !isDialogOpen()) {
          throw new DOMException("Booking verification cancelled.", "AbortError");
        }
        if (!response.ok || !result || result.success !== true) {
          throw new Error(result && typeof result.error === "string"
            ? result.error
            : "Security verification failed. Please try again.");
        }
        return true;
      } catch (problem) {
        if (controller.signal.aborted) {
          throw new Error("Security verification took too long. Please check your connection and try again.");
        }
        throw problem;
      } finally {
        window.clearTimeout(timeoutId);
        if (activeBookingVerificationController === controller) activeBookingVerificationController = null;
      }
    }

    let dateRestrictionDialog = document.getElementById("kg-date-restriction-dialog");
    if (!dateRestrictionDialog) {
      dateRestrictionDialog = document.createElement("dialog");
      dateRestrictionDialog.id = "kg-date-restriction-dialog";
      dateRestrictionDialog.className = "kg-date-restriction-dialog";
      dateRestrictionDialog.setAttribute("aria-labelledby", "kg-date-restriction-title");
      dateRestrictionDialog.innerHTML = `
        <div class="kg-date-restriction-content">
          <button type="button" class="kg-date-restriction-close" data-close-date-restriction aria-label="Close message">×</button>
          <h2 id="kg-date-restriction-title">This date can't be selected</h2>
          <p>Appointments can only be booked for today or the next day.</p>
          <button type="button" class="kg-date-restriction-ok" data-close-date-restriction>Okay</button>
        </div>`;
      body.append(dateRestrictionDialog);
    }

    function closeDateRestrictionNotice() {
      if (dateRestrictionDialog.open && typeof dateRestrictionDialog.close === "function") {
        dateRestrictionDialog.close();
      } else {
        dateRestrictionDialog.removeAttribute("open");
      }
      if (isDialogOpen() && datePicker.isConnected) {
        if (dateCalendar.hidden) dateDisplay.focus({ preventScroll: true });
        else dateCalendar.querySelector(".booking-calendar-day.is-available")?.focus();
      }
    }

    function showDateRestrictionNotice() {
      if (dateRestrictionDialog.open) return;
      if (typeof dateRestrictionDialog.showModal === "function") {
        try { dateRestrictionDialog.showModal(); }
        catch (_) { dateRestrictionDialog.setAttribute("open", ""); }
      } else {
        dateRestrictionDialog.setAttribute("open", "");
      }
    }

    dateRestrictionDialog.querySelectorAll("[data-close-date-restriction]").forEach(button => {
      button.addEventListener("click", closeDateRestrictionNotice);
    });
    dateRestrictionDialog.addEventListener("click", event => {
      if (event.target === dateRestrictionDialog) {
        window.KGHaptics?.("tap");
        closeDateRestrictionNotice();
      }
    });

    let requestInProgress = false;
    let bookingRecaptchaWidget = null;
    let bookingRecaptchaLoading = null;
    let bookingRecaptchaToken = "";
    let bookingRecaptchaPending = null;
    let bookingSubmissionAttempt = 0;
    let activeBookingVerificationController = null;
    let lastOpener = null;
    let handoffInProgress = false;
    let whatsappLaunchPending = false;
    let whatsappNavigationStarted = false;

    let transitionScreen = document.getElementById("kg-whatsapp-transition");
    if (!transitionScreen) {
      transitionScreen = document.createElement("div");
      transitionScreen.id = "kg-whatsapp-transition";
      body.append(transitionScreen);
    }
    transitionScreen.className = "kg-whatsapp-transition";
    transitionScreen.hidden = true;
    transitionScreen.setAttribute("role", "status");
    transitionScreen.setAttribute("aria-live", "polite");
    transitionScreen.setAttribute("aria-label", "Taking your booking forward");
    transitionScreen.innerHTML = `
      <div class="kg-whatsapp-transition-content">
        <img class="kg-whatsapp-transition-logo" src="${asset("assets/kidsgastro-logo.webp")}" alt="KidsGastro" width="112" height="112" decoding="async">
        <p class="kg-whatsapp-transition-message">Taking your booking forward<span class="kg-whatsapp-transition-ellipsis" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span></p>
        ${bookingLoaderSvg}
      </div>`;

    function hideWhatsAppTransition() {
      whatsappLaunchPending = false;
      whatsappNavigationStarted = false;
      handoffInProgress = false;
      transitionScreen.hidden = true;
      body.classList.remove("kg-whatsapp-transition-active");
    }

    function showWhatsAppTransition() {
      whatsappLaunchPending = true;
      whatsappNavigationStarted = false;
      transitionScreen.hidden = false;
      body.classList.add("kg-whatsapp-transition-active");
    }

    /* Restore the ordinary homepage when visitors return from WhatsApp. The
       pagehide cleanup also keeps the hidden transition out of the BFCache snapshot. */
    window.addEventListener("pagehide", () => {
      if (whatsappLaunchPending) hideWhatsAppTransition();
    });
    window.addEventListener("pageshow", () => {
      if (whatsappLaunchPending || !transitionScreen.hidden) hideWhatsAppTransition();
    });
    document.addEventListener("visibilitychange", () => {
      if (whatsappLaunchPending && !document.hidden && whatsappNavigationStarted) hideWhatsAppTransition();
    });

    let today = new Date();
    let tomorrow = new Date(today);
    const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const formatDateForDisplay = key => {
      const [year, month, day] = key.split("-");
      return `${day}/${month}/${year}`;
    };
    const parseDateDisplay = value => {
      const input = String(value || "").trim();
      let year, month, day, match;
      if ((match = input.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/))) {
        day = Number(match[1]);
        month = Number(match[2]);
        year = Number(match[3]);
      } else if ((match = input.match(/^(\d{2})(\d{2})(\d{4})$/))) {
        day = Number(match[1]);
        month = Number(match[2]);
        year = Number(match[3]);
      } else if ((match = input.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) {
        year = Number(match[1]);
        month = Number(match[2]);
        day = Number(match[3]);
      } else {
        return "";
      }
      const parsed = new Date(year, month - 1, day);
      if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return "";
      return dateKey(parsed);
    };
    let todayKey = "";
    let tomorrowKey = "";
    function refreshDateBounds() {
      today = new Date();
      today.setHours(0, 0, 0, 0);
      tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      todayKey = dateKey(today);
      tomorrowKey = dateKey(tomorrow);
      if (dateInput.value && (dateInput.value < todayKey || dateInput.value > tomorrowKey)) {
        dateInput.value = "";
      }
    }

    function renderDateCalendar() {
      const dateChoices = [
        { key: todayKey, label: "Today", value: today },
        { key: tomorrowKey, label: "Tomorrow", value: tomorrow }
      ];

      const cards = dateChoices.map(choice => {
        const selected = dateInput.value === choice.key;
        const spokenDate = choice.value.toLocaleDateString("en-IN", {
          weekday: "long", day: "numeric", month: "long", year: "numeric"
        });
        const compactDate = choice.value.toLocaleDateString("en-IN", {
          weekday: "short", day: "numeric", month: "short"
        });
        const classes = ["booking-calendar-day", "is-available", selected ? "is-selected" : ""]
          .filter(Boolean).join(" ");
        const tabIndex = selected || (!dateInput.value && choice.key === todayKey) ? 0 : -1;
        const selectedLabel = selected ? '<span class="booking-calendar-day-status">Selected</span>' : "";

        return `<button type="button" class="${classes}" data-date="${choice.key}" role="radio" aria-label="${choice.label}, ${spokenDate}${selected ? ", selected" : ""}" aria-checked="${selected}" tabindex="${tabIndex}"><span class="booking-calendar-day-head"><span class="booking-calendar-day-label">${choice.label}</span>${selectedLabel}</span><span class="booking-calendar-day-date">${compactDate}</span><span class="booking-calendar-day-value">${formatDateForDisplay(choice.key)}</span></button>`;
      }).join("");

      dateCalendar.innerHTML = `
        <div class="booking-calendar-heading">
          <span class="booking-calendar-title">Choose your preferred date</span>
          <span class="booking-calendar-availability"><span aria-hidden="true"></span>2 days available</span>
        </div>
        <div class="booking-calendar-options" role="radiogroup" aria-label="Available appointment dates">${cards}</div>`;
    }

    refreshDateBounds();
    renderDateCalendar();

    const bookedSlotsByWeekday = { 0:[660,750], 1:[540,1050], 2:[810,1020], 3:[570,1050], 4:[780,1020], 5:[540,1050], 6:[810,1020] };
    function isDialogOpen() { return Boolean(dialog.open || dialog.hasAttribute("open")); }

    function showBookingDialog() {
      bookingBackdrop.hidden = false;
      body.classList.add("kg-booking-open");
      try {
        /* A non-modal dialog stays in the document stacking context, allowing
           Google's cross-origin challenge iframe to appear above the form. */
        if (typeof dialog.show === "function") dialog.show();
        else dialog.setAttribute("open", "");
      } catch (_) {
        dialog.setAttribute("open", "");
      }
    }

    function syncFloatingBookingVisibility() {
      syncWhatsAppFloatForDialogs();
    }
    function weekdayForKey(key) { const [y,m,d] = key.split("-").map(Number); return new Date(y, m - 1, d).getDay(); }
    /* Keep future slots visible and omit elapsed slots entirely. Booked future
       slots remain visible with their booked status so visitors can distinguish
       them from available times. */
    function allowedWindows() { return [[540,840],[960,1080]]; }

    /* The final one or two consecutive booked slots of the last clinic window
       are released individually at their own start times. The penultimate slot
       becomes available when it begins; the final slot becomes available when
       it begins. This is a same-day, last-minute opportunity. All other booked
       slots stay booked, and normal available slots remain selectable until
       their own 30-minute end time. */
    function getClosingRelease(key) {
      if (!key || key !== todayKey) return null;
      const windows = allowedWindows();
      const lastWindow = windows[windows.length - 1];
      if (!lastWindow) return null;

      const booked = new Set(bookedSlotsByWeekday[weekdayForKey(key)] || []);
      const finalSlotStart = lastWindow[1] - 30;
      if (!booked.has(finalSlotStart)) return null;

      const slots = [finalSlotStart];
      const precedingSlotStart = finalSlotStart - 30;
      if (precedingSlotStart >= lastWindow[0] && booked.has(precedingSlotStart)) {
        slots.push(precedingSlotStart);
      }

      slots.sort((a, b) => a - b);
      return { slots };
    }

    function isBooked(key, mins, now = new Date()) {
      const booked = (bookedSlotsByWeekday[weekdayForKey(key)] || []).includes(mins);
      if (!booked) return false;

      const closingRelease = getClosingRelease(key);
      if (!closingRelease || !closingRelease.slots.includes(mins)) return true;

      /* Release each closing slot as soon as that particular slot begins. */
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      return currentMinutes < mins;
    }

    function hasSlotEnded(key, start, now = new Date()) {
      return key === todayKey && start + 30 <= now.getHours() * 60 + now.getMinutes();
    }
    function asClock(total) {
      const h24 = Math.floor(total / 60), min = total % 60, h = h24 % 12 || 12, period = h24 >= 12 ? "PM" : "AM";
      return { h, min, period, text: `${String(h).padStart(2,"0")}:${String(min).padStart(2,"0")}` };
    }
    function rangeLabel(start, end) {
      const a = asClock(start), b = asClock(end);
      return a.period === b.period ? `${a.text}–${b.text} ${b.period}` : `${a.text} ${a.period}–${b.text} ${b.period}`;
    }
    let selectedTimeText = "";
    function hasUnpassedSlotForDate(key, now = new Date()) {
      if (!key) return false;
      return allowedWindows().some(([start, end]) => {
        for (let mins = start; mins < end; mins += 30) {
          if (!hasSlotEnded(key, mins, now)) return true;
        }
        return false;
      });
    }

    function updateBookingTimeNotice(key) {
      timeNotice.hidden = !(key === todayKey && !hasUnpassedSlotForDate(key));
    }

    function updateBookingSelectionSummary() {
      const hasDate = Boolean(dateInput.value && hasUnpassedSlotForDate(dateInput.value));
      const selectedMinutes = Number(timeInput.value);
      const hasTime = hasDate && Boolean(timeInput.value && selectedTimeText) &&
        Number.isFinite(selectedMinutes) && !hasSlotEnded(dateInput.value, selectedMinutes);
      selectionSummary.hidden = !hasDate && !hasTime;
      selectionSummary.classList.toggle("has-date", hasDate);
      selectionSummary.classList.toggle("has-time", hasTime);
      selectionSummaryDateItem.hidden = !hasDate;
      selectionSummaryTimeItem.hidden = !hasTime;

      if (hasDate) {
        const [year, month, day] = dateInput.value.split("-").map(Number);
        selectionSummaryDate.textContent = new Date(year, month - 1, day).toLocaleDateString("en-IN", {
          weekday: "short", day: "numeric", month: "short", year: "numeric"
        });
      } else {
        selectionSummaryDate.textContent = "";
      }
      selectionSummaryTime.textContent = hasTime ? selectedTimeText : "";
    }

    let closingSlotRefreshTimer = null;

    function scheduleClosingSlotRefresh(key) {
      if (closingSlotRefreshTimer !== null) {
        window.clearTimeout(closingSlotRefreshTimer);
        closingSlotRefreshTimer = null;
      }
      const closingRelease = getClosingRelease(key);
      if (!closingRelease) return;

      const now = new Date();
      const [year, month, day] = key.split("-").map(Number);
      const nextReleaseAt = closingRelease.slots
        .map(slotStart => new Date(
          year, month - 1, day,
          Math.floor(slotStart / 60), slotStart % 60, 0, 0
        ).getTime())
        .filter(timestamp => timestamp > now.getTime())
        .sort((a, b) => a - b)[0];

      if (nextReleaseAt === undefined) return;

      /* Refresh at each individual closing-slot start, not after a grace period. */
      closingSlotRefreshTimer = window.setTimeout(() => {
        closingSlotRefreshTimer = null;
        if (isDialogOpen() && dateInput.value === key) {
          renderSlots(key, true);
        }
      }, Math.max(0, nextReleaseAt - now.getTime()));
    }

    function renderSlots(key, preserveSelection = false) {
      const previousSelection = preserveSelection && timeInput.value
        ? { value: timeInput.value, label: selectedTimeText }
        : null;
      stopContinueAttention();
      slotGrid.replaceChildren();
      timeInput.value = "";
      timeInput.disabled = !key;
      selectedTimeText = "";
      updateBookingTimeNotice(key);
      updateBookingSelectionSummary();
      if (slotIdle) slotIdle.hidden = Boolean(key);
      if (!key) return;
      const now = new Date();
      for (const [start, end] of allowedWindows(key)) {
        for (let mins = start; mins < end; mins += 30) {
          if (hasSlotEnded(key, mins, now)) continue;
          const booked = isBooked(key, mins, now);
          const timeText = rangeLabel(mins, mins + 30);
          const option = document.createElement("button");
          option.type = "button";
          option.className = "booking-slot";
          option.dataset.minutes = String(mins);
          const timeLabel = document.createElement("span");
          timeLabel.textContent = timeText;
          const statusLabel = document.createElement("small");
          statusLabel.textContent = booked ? "Slot already booked" : "Available";
          option.append(timeLabel, statusLabel);

          if (booked) {
            option.classList.add("is-booked");
            option.disabled = true;
            option.setAttribute("aria-label", `${timeText}, slot already booked`);
          } else {
            option.classList.add("is-available");
            option.setAttribute("aria-pressed", "false");
            option.setAttribute("aria-label", `${timeText}, available`);
            option.addEventListener("click", () => {
              slotGrid.querySelectorAll(".booking-slot").forEach(slot => {
                const isSelected = slot === option;
                slot.classList.toggle("is-selected", isSelected);
                if (slot.disabled) return;
                const label = slot.querySelector("small");
                if (label) label.textContent = isSelected ? "Selected" : "Available";
                slot.setAttribute("aria-pressed", String(isSelected));
                const slotTime = slot.querySelector("span")?.textContent || "";
                slot.setAttribute("aria-label", `${slotTime}, ${isSelected ? "selected" : "available"}`);
              });
              timeInput.value = String(mins);
              selectedTimeText = timeText;
              error.textContent = "";
              updateBookingSelectionSummary();
              revealContinueBooking();
            });
          }
          slotGrid.append(option);
        }
      }

      if (previousSelection) {
        const previousMinutes = Number(previousSelection.value);
        const previousOption = slotGrid.querySelector(
          `.booking-slot[data-minutes="${previousMinutes}"].is-available`
        );
        if (
          previousOption &&
          Number.isFinite(previousMinutes) &&
          !hasSlotEnded(key, previousMinutes, now) &&
          !isBooked(key, previousMinutes, now)
        ) {
          timeInput.value = String(previousMinutes);
          selectedTimeText = previousSelection.label ||
            previousOption.querySelector("span")?.textContent || "";
          previousOption.classList.add("is-selected");
          const label = previousOption.querySelector("small");
          if (label) label.textContent = "Selected";
          previousOption.setAttribute("aria-pressed", "true");
          previousOption.setAttribute("aria-label", `${selectedTimeText}, selected`);
          updateBookingSelectionSummary();
        }
      }

      scheduleClosingSlotRefresh(key);
    }

    function bookingIssues() {
      const patientName = dialog.querySelector("#booking-patient-name").value.trim();
      const patientAge = dialog.querySelector("#booking-patient-age").value.trim();
      const date = dateInput.value;
      const issues = [];
      if (!patientName) issues.push({ label: "Patient name", message: "Enter the patient name.", id: "booking-patient-name" });
      if (!patientAge) issues.push({ label: "Patient age", message: "Enter the patient age.", id: "booking-patient-age" });
      if (!date || date < todayKey || date > tomorrowKey) {
        const typedDateIsMalformed = dateDisplay.value.trim() && !parseDateDisplay(dateDisplay.value);
        issues.push({
          label: "Preferred date",
          message: typedDateIsMalformed ? "Enter a valid date in DD/MM/YYYY format." : "Choose a date from today or the next day.",
          id: "booking-date-display"
        });
      }
      const selectedMinutes = Number(timeInput.value);
      const validDate = Boolean(date && date >= todayKey && date <= tomorrowKey);
      const timeInvalid = !timeInput.value || !Number.isFinite(selectedMinutes) || !validDate ||
        isBooked(date, selectedMinutes) || hasSlotEnded(date, selectedMinutes) ||
        !allowedWindows().some(([start, end]) => selectedMinutes >= start && selectedMinutes < end);
      if (timeInvalid) {
        issues.push({ label: "Preferred time", message: "Choose an available time.", id: "booking-slot-grid" });
      }
      return issues;
    }

    function bookingIssueSummary(issues) {
      if (issues.length > 1) {
        return `Please complete or correct the following: ${issues.map(issue => issue.label).join(", ")}.`;
      }
      return issues[0]?.message || "";
    }

    function scrollBookingToField(field) {
      if (!field || !form.isConnected) return;
      /* Scroll the complete field group, including its label/title above the
         input. Focusing only the input can leave that text clipped at the top
         of the form on short mobile viewports. */
      const fieldGroup = field.closest("label, .booking-date-label, .booking-time-field") || field;
      const scrollAndFocus = () => {
        if (!form.isConnected || !field.isConnected || !fieldGroup.isConnected) return;
        const formRect = form.getBoundingClientRect();
        const groupRect = fieldGroup.getBoundingClientRect();
        const visibleTop = formRect.top + form.clientTop;
        const desiredTop = visibleTop + 18;
        const maxScroll = Math.max(0, form.scrollHeight - form.clientHeight);
        /* Align the group heading first, so the label and control are both
           visible together instead of aligning only the input itself. */
        const delta = groupRect.top - desiredTop;
        const nextTop = Math.min(maxScroll, Math.max(0, form.scrollTop + delta));
        const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (Math.abs(nextTop - form.scrollTop) > 1) {
          if (typeof form.scrollTo === "function") form.scrollTo({ top: nextTop, behavior: reduceMotion ? "auto" : "smooth" });
          else form.scrollTop = nextTop;
        }
        if (typeof field.focus === "function") field.focus({ preventScroll: true });
      };
      window.requestAnimationFrame(scrollAndFocus);
      window.setTimeout(scrollAndFocus, 320);
    }

    let bookingValidationAttempted = false;
    function updateBookingValidationFeedback() {
      if (!bookingValidationAttempted) return;
      const issues = bookingIssues();
      const fieldIds = ["booking-patient-name", "booking-patient-age", "booking-date-display", "booking-slot-grid"];
      fieldIds.forEach(id => dialog.querySelector(`#${id}`)?.removeAttribute("aria-invalid"));
      issues.forEach(issue => dialog.querySelector(`#${issue.id}`)?.setAttribute("aria-invalid", "true"));
      error.textContent = bookingIssueSummary(issues);
    }

    [
      dialog.querySelector("#booking-patient-name"),
      dialog.querySelector("#booking-patient-age"),
      dateDisplay
    ].forEach(field => field?.addEventListener("input", () => {
      field.removeAttribute("aria-invalid");
      updateBookingValidationFeedback();
    }));
    form.addEventListener("click", event => {
      if (event.target.closest(".booking-slot")) {
        slotGrid.removeAttribute("aria-invalid");
        updateBookingValidationFeedback();
      }
    });

    let lastRenderedDateKey = null;
    function setCalendarOpen(open) {
      const isOpen = Boolean(open);
      dateCalendar.hidden = !isOpen;
      dateCalendarToggle.setAttribute("aria-expanded", String(isOpen));
      datePicker.classList.toggle("is-calendar-open", isOpen);
      dateCalendarToggle.setAttribute("aria-label", isOpen ? "Close calendar" : "Open calendar");
    }

    function handleDateSelection() {
      refreshDateBounds();
      const key = dateInput.value;
      updateBookingTimeNotice(key);
      if (key && (key < todayKey || key > tomorrowKey)) {
        dateInput.value = "";
        dateDisplay.value = "";
        lastRenderedDateKey = "";
        renderSlots("");
        renderDateCalendar();
        error.textContent = "";
        showDateRestrictionNotice();
        return;
      }
      error.textContent = "";
      /* Render only when the selected date changes. Avoid rebuilding the time
         slots during unrelated focus changes so the first tap always registers. */
      if (key !== lastRenderedDateKey) {
        renderSlots(key);
        lastRenderedDateKey = key;
      }
      renderDateCalendar();
    }

    /* Older versions stored unfinished booking details in sessionStorage.
       Remove that legacy draft; native browser autofill remains available. */
    try {
      sessionStorage.removeItem("kg_booking_form_draft_v2");
      sessionStorage.removeItem("kg_pending_appointment_confirmation");
    } catch (_) {
      /* The form still starts blank without storage access. */
    }

    function setMaskedDateDisplay(digitsValue, caretDigitCount) {
      const digits = String(digitsValue || "").replace(/\D/g, "").slice(0, 8);
      let formatted = digits.slice(0, 2);
      if (digits.length >= 2) formatted += "/";
      if (digits.length > 2) formatted += digits.slice(2, 4);
      if (digits.length >= 4) formatted += "/";
      if (digits.length > 4) formatted += digits.slice(4, 8);

      dateDisplay.value = formatted;
      const beforeCaret = Math.min(Math.max(0, caretDigitCount), digits.length);
      let caret = beforeCaret;
      if (digits.length >= 2 && beforeCaret >= 2) caret += 1;
      if (digits.length >= 4 && beforeCaret >= 4) caret += 1;
      dateDisplay.setSelectionRange(caret, caret);
    }

    function maskDateDisplayInput() {
      const value = dateDisplay.value;
      const selectionStart = dateDisplay.selectionStart == null ? value.length : dateDisplay.selectionStart;
      const digitsBeforeCaret = value.slice(0, selectionStart).replace(/\D/g, "").length;
      setMaskedDateDisplay(value, digitsBeforeCaret);
    }

    function syncTypedDate(showRestrictionNotice = true) {
      const entered = dateDisplay.value.trim();
      if (!entered) {
        dateInput.value = "";
        lastRenderedDateKey = "";
        renderSlots("");
        return false;
      }

      const key = parseDateDisplay(entered);
      if (!key) {
        dateInput.value = "";
        lastRenderedDateKey = "";
        renderSlots("");
        error.textContent = "Enter a valid date in DD/MM/YYYY format.";
        return false;
      }

      refreshDateBounds();
      if (key < todayKey || key > tomorrowKey) {
        dateInput.value = "";
        dateDisplay.value = "";
        lastRenderedDateKey = "";
        renderSlots("");
        if (showRestrictionNotice) showDateRestrictionNotice();
        return false;
      }

      dateInput.value = key;
      dateDisplay.value = formatDateForDisplay(key);
      handleDateSelection();
      setCalendarOpen(false);
      return true;
    }

    function selectCalendarDate(dayButton) {
      if (!dayButton || dayButton.disabled) return;
      const key = dayButton.dataset.date;
      if (key !== todayKey && key !== tomorrowKey) return;
      dateInput.value = key;
      dateDisplay.value = formatDateForDisplay(key);
      /* Apply the date immediately; no separate confirmation button is needed. */
      dateInput.dispatchEvent(new Event("input", { bubbles: true }));
      dateInput.dispatchEvent(new Event("change", { bubbles: true }));
      handleDateSelection();
      setCalendarOpen(false);
      /* Close any mobile text keyboard and move focus to the non-editable
         time-slot group so the newly rendered slots remain visible. */
      dateDisplay.blur();
      slotGrid.focus({ preventScroll: true });
    }

    dateCalendarToggle.addEventListener("click", () => {
      if (dateCalendar.hidden) renderDateCalendar();
      setCalendarOpen(dateCalendar.hidden);
    });
    dateDisplay.addEventListener("keydown", event => {
      if ((event.key !== "Backspace" && event.key !== "Delete") ||
          dateDisplay.selectionStart !== dateDisplay.selectionEnd) return;

      const value = dateDisplay.value;
      const caret = dateDisplay.selectionStart;
      const digits = value.replace(/\D/g, "");

      if (event.key === "Backspace" && caret > 0 && value[caret - 1] === "/") {
        const digitsBeforeCaret = value.slice(0, caret).replace(/\D/g, "").length;
        if (digitsBeforeCaret > 0) {
          event.preventDefault();
          const nextDigits = digits.slice(0, digitsBeforeCaret - 1) + digits.slice(digitsBeforeCaret);
          setMaskedDateDisplay(nextDigits, digitsBeforeCaret - 1);
        }
      } else if (event.key === "Delete" && value[caret] === "/") {
        const digitsBeforeCaret = value.slice(0, caret).replace(/\D/g, "").length;
        if (digitsBeforeCaret < digits.length) {
          event.preventDefault();
          const nextDigits = digits.slice(0, digitsBeforeCaret) + digits.slice(digitsBeforeCaret + 1);
          setMaskedDateDisplay(nextDigits, digitsBeforeCaret);
        }
      }
    });
    dateDisplay.addEventListener("input", () => {
      maskDateDisplayInput();
      dateInput.value = "";
      lastRenderedDateKey = "";
      renderSlots("");
    });
    dateDisplay.addEventListener("change", () => {
      if (dateDisplay.value.trim()) syncTypedDate(true);
      else syncTypedDate(false);
    });
    document.addEventListener("click", event => {
      if (!datePicker.contains(event.target) && !dateCalendar.hidden) setCalendarOpen(false);
    });

    /* Let the browser finish the complete tap sequence before applying the
       date. Hiding the calendar on pointerup can expose a time-slot button at
       the same coordinates, causing the follow-up synthetic click to hit it. */
    dateCalendar.addEventListener("keydown", event => {
      if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
      const currentButton = event.target.closest(".booking-calendar-day.is-available");
      if (!currentButton) return;
      const choices = Array.from(dateCalendar.querySelectorAll(".booking-calendar-day.is-available"));
      const currentIndex = choices.indexOf(currentButton);
      if (currentIndex < 0 || choices.length < 2) return;
      event.preventDefault();
      const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
      const nextButton = choices[(currentIndex + step + choices.length) % choices.length];
      selectCalendarDate(nextButton);
    });

    dateCalendar.addEventListener("click", event => {
      const dayButton = event.target.closest("button[data-date]");
      if (!dayButton || dayButton.disabled) return;
      selectCalendarDate(dayButton);
      window.KGHaptics?.("tap");
    });
    form.addEventListener("input", () => {
      if (bookingValidationAttempted) updateBookingValidationFeedback();
      else error.textContent = "";
    });
    form.addEventListener("change", () => {
      if (bookingValidationAttempted) updateBookingValidationFeedback();
    });

    function finishClose() {
      if (isDialogOpen()) return;
      stopContinueAttention();
      if (requestInProgress && !handoffInProgress) {
        requestInProgress = false;
        submit.disabled = false;
        submit.textContent = "Continue Booking";
      }
      if (!handoffInProgress) hideWhatsAppTransition();
      if (bookingBackdrop) bookingBackdrop.hidden = true;
      body.classList.remove("kg-booking-open");
      syncFloatingBookingVisibility();
      if (trigger) trigger.setAttribute("aria-expanded", "false");
      if (lastOpener && lastOpener.isConnected) lastOpener.focus();
      lastOpener = null;
    }

    function closeBooking({ fromHistory = false } = {}) {
      if (!fromHistory) requestSiteDialogHistoryClose("booking");
      if (!isDialogOpen()) return;
      if (requestInProgress && !handoffInProgress) {
        bookingSubmissionAttempt += 1;
        settleBookingCaptcha(new DOMException("Booking security check cancelled.", "AbortError"));
        if (activeBookingVerificationController) activeBookingVerificationController.abort();
        requestInProgress = false;
        submit.disabled = false;
        submit.textContent = "Continue Booking";
      }
      if (isDialogOpen()) {
        try {
          if (typeof dialog.close === "function") dialog.close();
          else dialog.removeAttribute("open");
        } catch (_) {
          dialog.removeAttribute("open");
        }
      }
      /* Explicit cleanup is deliberate: it also covers non-native dialog fallbacks
         and browsers that fail to dispatch a close event after an attribute change. */
      dialog.removeAttribute("open");
      finishClose();
    }

    function openBooking(opener) {
      if (!siteControlsResolved || !siteBookingEnabled || isDialogOpen()) return;
      hideWhatsAppTransition();
      lastOpener = opener || null;
      form.reset();
      bookingValidationAttempted = false;
      ["booking-patient-name", "booking-patient-age", "booking-date-display", "booking-slot-grid"]
        .forEach(id => dialog.querySelector(`#${id}`)?.removeAttribute("aria-invalid"));
      stopContinueAttention();
      dateInput.value = "";
      dateDisplay.value = "";
      setCalendarOpen(false);
      refreshDateBounds();
      error.textContent = "";
      selectedTimeText = "";
      requestInProgress = false;
      submit.disabled = false;
      submit.textContent = "Continue Booking";
      refreshDateBounds();
      renderDateCalendar();
      lastRenderedDateKey = "";
      renderSlots("");
      if (options) options.hidden = true;
      if (trigger) trigger.setAttribute("aria-expanded", "false");
      if (typeof setNavOpen === "function") setNavOpen(false);
      /* Hide the floating WhatsApp shortcut before the booking form becomes visible,
         so it cannot overlap any field or date/time control. */
      if (floatingButton) floatingButton.hidden = true;
      showBookingDialog();
      pushSiteDialogHistoryEntry("booking", closeBooking);
      resetBookingRecaptcha();
      if (!getFormEnvironmentError()) ensureBookingRecaptcha().catch(() => {});
      syncFloatingBookingVisibility();
      const name = dialog.querySelector("#booking-patient-name");
      if (name) name.focus();
    }

    floatingButton.addEventListener("click", () => openBooking(floatingButton));
    document.addEventListener("click", event => {
      const opener = event.target.closest && event.target.closest("[data-open-booking]");
      if (opener) {
        event.preventDefault();
        openBooking(opener);
      }
      const closeButton = event.target.closest && event.target.closest("[data-close-booking]");
      if (closeButton && dialog.contains(closeButton)) {
        event.preventDefault();
        closeBooking();
      }
    });
    if (trigger && options) {
      trigger.addEventListener("click", () => {
        const open = options.hidden;
        options.hidden = !open;
        trigger.setAttribute("aria-expanded", String(open));
        });
      document.addEventListener("click", event => {
        if (!options.contains(event.target) && !trigger.contains(event.target)) {
          options.hidden = true;
          trigger.setAttribute("aria-expanded", "false");
            }
      });
    }
    dialog.addEventListener("close", finishClose);
    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      window.KGHaptics?.("toggle");
      closeBooking();
    });
    dialog.addEventListener("click", event => {
      if (event.target === dialog) {
        window.KGHaptics?.("tap");
        closeBooking();
      }
    });
    document.addEventListener("keydown", event => {
      if (!isDialogOpen()) return;
      if (event.key === "Escape") {
        if (!dateCalendar.hidden) {
          event.preventDefault();
          event.stopPropagation();
          setCalendarOpen(false);
          dateCalendarToggle.focus();
          return;
        }
        event.preventDefault();
        /* Preserve the existing Escape-close analytics hook as the dialog
           is intentionally opened non-modally for the Google challenge layer. */
        dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
        if (isDialogOpen()) closeBooking();
        return;
      }
      if (event.key !== "Tab" || hasVisibleCaptchaChallenge()) return;

      const focusable = Array.from(dialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter(element => element.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    });

    form.addEventListener("submit", stopContinueAttention, true);
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (requestInProgress) return;
      error.textContent = "";
      syncTypedDate(false);
      refreshDateBounds();
      const patientName = dialog.querySelector("#booking-patient-name").value.trim();
      const patientAge = dialog.querySelector("#booking-patient-age").value.trim();
      const date = dateInput.value;
      const slotValue = timeInput.value;
      const issues = bookingIssues();
      bookingValidationAttempted = true;
      ["booking-patient-name", "booking-patient-age", "booking-date-display", "booking-slot-grid"]
        .forEach(id => dialog.querySelector(`#${id}`)?.removeAttribute("aria-invalid"));
      if (issues.length) {
        error.textContent = bookingIssueSummary(issues);
        issues.forEach(issue => dialog.querySelector(`#${issue.id}`)?.setAttribute("aria-invalid", "true"));
        const firstField = dialog.querySelector(`#${issues[0].id}`);
        scrollBookingToField(firstField);
        return;
      }
      error.textContent = "";
      const start = Number(slotValue);
      if (!allowedWindows().some(([a,b]) => start >= a && start < b) || isBooked(date, start)) {
        error.textContent = "That appointment time is no longer available. Please choose another time.";
        renderSlots(date);
        return;
      }
      if (hasSlotEnded(date, start)) {
        error.textContent = "Please choose an available time.";
        renderSlots(date);
        return;
      }

      const formEnvironmentError = getFormEnvironmentError();
      if (formEnvironmentError) {
        error.textContent = formEnvironmentError;
        return;
      }

      const dateText = date.split("-").reverse().join("/");
      const timeText = selectedTimeText;
      const message = [
        "Hello, I would like to request an appointment with Dr. Nitin Mohan.",
        "",
        `Patient name: ${patientName}`,
        `Patient age: ${patientAge}`,
        `Preferred date: ${dateText}`,
        `Preferred time: ${timeText}`,
        "",
        "Please confirm availability."
      ].join("\n");
      const waUrl = `https://wa.me/${SITE_CONFIG.contact.phoneE164}?text=${encodeURIComponent(message)}`;

      requestInProgress = true;
      const thisAttempt = ++bookingSubmissionAttempt;
      submit.disabled = true;
      submit.textContent = "Verifying…";
      try {
        const token = await executeBookingRecaptcha(thisAttempt);
        if (thisAttempt !== bookingSubmissionAttempt || !isDialogOpen()) return;
        if (!token) throw new Error("Google reCAPTCHA did not return a verification token. Please try again.");

        await verifyBookingRecaptchaToken(token, thisAttempt);
        if (thisAttempt !== bookingSubmissionAttempt || !isDialogOpen()) return;

        resetBookingRecaptcha();
        requestInProgress = false;
        submit.disabled = false;
        submit.textContent = "Continue Booking";
        handoffInProgress = true;
        lastOpener = null;
        closeBooking();
        showWhatsAppTransition();
        whatsappNavigationStarted = true;
        window.location.assign(waUrl);
      } catch (problem) {
        if (thisAttempt === bookingSubmissionAttempt && isDialogOpen() && problem?.name !== "AbortError") {
          error.textContent = problem?.message || "Security verification failed. Please try again.";
          error.scrollIntoView({ block: "nearest", behavior: "smooth" });
          hideWhatsAppTransition();
        }
      } finally {
        if (thisAttempt === bookingSubmissionAttempt) {
          resetBookingRecaptcha();
          requestInProgress = false;
          activeBookingVerificationController = null;
          if (isDialogOpen()) {
            submit.disabled = false;
            submit.textContent = "Continue Booking";
          }
        }
      }
    });

  }
  /* ===== END BLOCK: BOOKING ===== */

  /* ===== BLOCK: WHATSAPP_FLOAT ===== */
  function initWhatsAppFloat() {
    let button = document.getElementById("floating-booking");
    if (!button) {
      button = document.createElement("button");
      button.id = "floating-booking";
      body.append(button);
    }
    button.className = "floating-booking";
    button.type = "button";
    button.setAttribute("aria-label", "Book via WhatsApp");
    button.title = "Book via WhatsApp";
    button.disabled = !siteControlsResolved || !siteBookingEnabled;
    button.setAttribute("aria-disabled", String(button.disabled));
    button.innerHTML = `<img class="whatsapp-brand-mark" src="${asset("assets/wp%20logo.svg")}" alt="" width="38" height="38"><span class="floating-booking-label"><strong>Book via WhatsApp</strong></span>`;
    if (!feature("whatsappFloat")) { button.hidden = true; return; }
    /* Respect either open form, including Ask Dr. Nitin Mohan. */
    syncWhatsAppFloatForDialogs();

    if (!feature("whatsappBooking") && !button.dataset.directBookingBound) {
      button.addEventListener("click", () => window.open(`https://wa.me/${SITE_CONFIG.contact.phoneE164}`, "_blank", "noopener,noreferrer"));
      button.dataset.directBookingBound = "true";
    }

    let dragStart = null;
    let suppressNextClick = false;
    button.addEventListener("click", event => {
      if (suppressNextClick) {
        event.preventDefault();
        event.stopImmediatePropagation();
        suppressNextClick = false;
      }
    }, true);
    button.addEventListener("pointerdown", event => {
      dragStart = { pointerId:event.pointerId, y:event.clientY, top:button.getBoundingClientRect().top, moved:false };
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener("pointermove", event => {
      if (!dragStart || dragStart.pointerId !== event.pointerId || !button.hasPointerCapture(event.pointerId)) return;
      const deltaY = event.clientY - dragStart.y;
      if (Math.abs(deltaY) > 5) dragStart.moved = true;
      if (!dragStart.moved) return;

      /* At the top of the page, keep the shortcut below the announcement
         marquee instead of allowing it to overlap the sticky header/ticker. */
      const marquee = document.querySelector("#site-announcement-mount .site-announcement");
      const marqueeRect = marquee ? marquee.getBoundingClientRect() : null;
      const marqueeIsVisible = marqueeRect && marqueeRect.bottom > 0 && marqueeRect.top < window.innerHeight;
      const minimumTop = marqueeIsVisible ? Math.max(12, marqueeRect.bottom + 8) : 12;
      const top = Math.max(minimumTop, Math.min(innerHeight - button.offsetHeight - 12, dragStart.top + deltaY));
      button.style.top = `${top}px`;
      button.style.bottom = "auto";
      const right = Math.max(12, Math.min(18, window.innerWidth - button.offsetWidth - 12));
      button.style.right = `${right}px`;
    });
    const finishDrag = event => {
      if (!dragStart || dragStart.pointerId !== event.pointerId) return;
      suppressNextClick = dragStart.moved;
      if (dragStart.moved) window.KGHaptics?.("action");
      dragStart = null;
    };
    button.addEventListener("pointerup", finishDrag);
    button.addEventListener("pointercancel", finishDrag);
  }
  /* ===== END BLOCK: WHATSAPP_FLOAT ===== */

  /* ===== BLOCK: PERSISTENT_SITE_CONTROLS ===== */
  function setAnnouncementFastFlickerEnabled(enabled) {
    const announcementBars = document.querySelectorAll(
      "#site-announcement-mount .site-announcement"
    );

    announcementBars.forEach(bar => {
      bar.classList.remove("has-fast-flicker");
      if (enabled === true) bar.classList.add("has-fast-flicker");
    });
  }

  function setAnnouncementShineEnabled(enabled) {
    const announcementBars = document.querySelectorAll(
      "#site-announcement-mount .site-announcement"
    );

    announcementBars.forEach(bar => {
      bar.classList.remove("has-double-shine");
      if (enabled === true) bar.classList.add("has-double-shine");
    });
  }

  function readCachedSiteControls() {
    try {
      const value = JSON.parse(window.localStorage.getItem(SITE_CONTROLS_CACHE_KEY) || "null");
      if (
        !value || value.schemaVersion !== 1 || !value.announcement ||
        !["default", "custom"].includes(value.announcement.mode) ||
        typeof value.bookingEnabled !== "boolean"
      ) return null;
      return value;
    } catch (_) {
      return null;
    }
  }

  function hasRecentVerifiedPublish(settings) {
    if (!settings || settings.verifiedByPublish !== true) return false;
    const verifiedAt = Number(settings.verifiedAt);
    return Number.isFinite(verifiedAt) && verifiedAt <= Date.now() && Date.now() - verifiedAt <= 30000;
  }

  function startSiteControlsRequest() {
    if (!window.__kgSiteControlsRequest) {
      const preconnect = document.createElement("link");
      preconnect.rel = "preconnect";
      preconnect.href = SITE_CONTROLS_API;
      preconnect.crossOrigin = "anonymous";
      document.head.append(preconnect);
      window.__kgSiteControlsRequest = fetch(`${SITE_CONTROLS_API}/settings?t=${Date.now()}`, {
        method: "GET",
        cache: "no-store",
        credentials: "omit",
        headers: { "Accept": "application/json" }
      }).then(response => response.ok ? response.json() : null).catch(() => null);
    }
    return window.__kgSiteControlsRequest;
  }

  function cacheSiteControls(settings) {
    try {
      window.localStorage.setItem(SITE_CONTROLS_CACHE_KEY, JSON.stringify(settings));
    } catch (_) {
      /* Storage may be unavailable; live settings still apply normally. */
    }
  }

  function applyAnnouncementSettings(settings, ticker) {
    if (!settings || !settings.announcement || !ticker) return;

    const announcementText = settings.announcement.mode === "custom" &&
      typeof settings.announcement.text === "string" &&
      settings.announcement.text.trim().length > 0
        ? settings.announcement.text
        : SITE_CONFIG.content.announcement;

    const track = ticker.querySelector(".site-announcement-track");
    if (track) {
      track.querySelectorAll("span").forEach(segment => {
        segment.textContent = announcementText;
      });
    }

    const rawDuration = settings.marqueeDuration ?? settings.announcement.marqueeDuration;
    const duration = Number(rawDuration);
    const safeDuration = Number.isFinite(duration) && duration >= 3 && duration <= 30 ? duration : 30;
    ticker.style.setProperty("--kg-marquee-duration", safeDuration + "s");
    ticker.classList.toggle("has-fast-flicker", settings.marqueeFastFlicker === true);
    ticker.classList.toggle("has-double-shine", settings.marqueeShine === true);
  }

  function applyBookingAvailability(enabled) {
    siteControlsResolved = true;
    siteBookingEnabled = enabled === true;
    body.classList.toggle("kg-booking-disabled", !siteBookingEnabled);

    const appointmentPicker = document.getElementById("booking") || document.querySelector(".appointment-picker");
    if (appointmentPicker) {
      appointmentPicker.hidden = false;
      appointmentPicker.style.display = "";
    }

    const appointmentTrigger = document.getElementById("appointment-trigger");
    if (appointmentTrigger) {
      appointmentTrigger.disabled = !siteBookingEnabled;
      appointmentTrigger.setAttribute("aria-disabled", String(!siteBookingEnabled));
    }

    const floatingBooking = document.getElementById("floating-booking");
    if (floatingBooking) {
      floatingBooking.disabled = !siteBookingEnabled;
      floatingBooking.setAttribute("aria-disabled", String(!siteBookingEnabled));
      syncWhatsAppFloatForDialogs();
    }
  }

  async function initPersistentSiteControls() {
    /* A just-published snapshot was verified against the Worker moments ago.
       It can take effect immediately on the publisher's redirect back home. */
    setAnnouncementFastFlickerEnabled(false);
    setAnnouncementShineEnabled(false);
    if (hasRecentVerifiedPublish(cachedSiteControls)) {
      applyBookingAvailability(cachedSiteControls.bookingEnabled);
    } else {
      siteControlsResolved = false;
      siteBookingEnabled = false;
      const appointmentTrigger = document.getElementById("appointment-trigger");
      if (appointmentTrigger) {
        appointmentTrigger.disabled = true;
        appointmentTrigger.setAttribute("aria-disabled", "true");
      }
      const floatingBooking = document.getElementById("floating-booking");
      if (floatingBooking) {
        floatingBooking.disabled = true;
        floatingBooking.setAttribute("aria-disabled", "true");
      }
    }

    let settings = null;
    const fallbackBookingEnabled = cachedSiteControls
      ? cachedSiteControls.bookingEnabled
      : true;
    try {
      /* A slow settings request must not leave the appointment control disabled
         indefinitely. Six seconds is enough for a normal edge response; on a
         network failure, retain the last valid value or the worker's default. */
      const received = await Promise.race([
        siteControlsRequest,
        new Promise(resolve => window.setTimeout(() => resolve(null), 6000))
      ]);
      if (
        !received || received.schemaVersion !== 1 || !received.announcement ||
        !["default", "custom"].includes(received.announcement.mode) ||
        typeof received.bookingEnabled !== "boolean"
      ) {
        applyBookingAvailability(fallbackBookingEnabled);
        return null;
      }
      settings = received;
    } catch (_) {
      applyBookingAvailability(fallbackBookingEnabled);
      return null;
    }

    cacheSiteControls(settings);
    const ticker = document.querySelector("#site-announcement-mount .site-announcement");
    applyAnnouncementSettings(settings, ticker);
    setAnnouncementFastFlickerEnabled(settings.marqueeFastFlicker === true);
    setAnnouncementShineEnabled(settings.marqueeShine === true);
    applyBookingAvailability(settings.bookingEnabled);

    return settings;
  }
  /* ===== END BLOCK: PERSISTENT_SITE_CONTROLS ===== */

  /* ===== BLOCK: PHOTO_OF_MONTH ===== */
  async function initPhotoOfMonth() {
    const slot = document.getElementById("photo-month-slot");
    if (!feature("photoOfMonth")) { if (slot) slot.hidden = true; return; }
    if (!slot) return;
    slot.hidden = false;

    const image = slot.querySelector("#photo-month-image");
    const caption = slot.querySelector('[data-site-copy="photoDescription"]');
    if (!image && !caption) return;

    /* Keep the HTML image as the guaranteed fallback. A custom settings image
       is optional and must never leave the Photo of the Month card broken. */
    const defaultImageSrc = image ? image.getAttribute("src") : "";
    let customImageApplied = false;
    if (image) {
      image.addEventListener("error", () => {
        if (!customImageApplied) return;
        customImageApplied = false;
        if (defaultImageSrc && image.getAttribute("src") !== defaultImageSrc) {
          image.src = defaultImageSrc;
        }
      });
    }

    try {
      const response = await fetch(asset("settings.json"), {
        method: "GET", cache: "no-cache", credentials: "same-origin",
        headers: { "Accept": "application/json" }
      });
      if (!response.ok) return;
      const settings = await response.json();

      const photoPath = typeof settings.photoOfMonth === "string" ? settings.photoOfMonth.trim() : "";
      const localAssetPath = photoPath.replace(/^\/+/, "");
      const isSafeLocalImage = /^assets\/[A-Za-z0-9_%./-]+\.(?:webp|avif|png|jpe?g)(?:\?v=\d+)?$/i.test(localAssetPath) &&
        !localAssetPath.split("/").includes("..");
      if (image && isSafeLocalImage) {
        const nextImageSrc = asset(localAssetPath);
        const resolvedNextImageSrc = new URL(nextImageSrc, document.baseURI).href;
        if (resolvedNextImageSrc !== image.src) {
          customImageApplied = true;
          image.src = nextImageSrc;
        }
      }

      const photoCaption = typeof settings.photoCaption === "string" ? settings.photoCaption.trim() : "";
      if (caption && photoCaption) caption.textContent = photoCaption.slice(0, 180);
    } catch (_) {
      /* Keep the existing homepage photo and description if settings are offline. */
    }
  }
  /* ===== END BLOCK: PHOTO_OF_MONTH ===== */

  /* ===== BLOCK: VIDEO_CAROUSEL ===== */
  function initVideoCarousel() {
    const section = document.querySelector(".home-videos");
    if (!feature("videoCarousel")) { if (section) section.hidden = true; return; }
    if (section) section.hidden = false;

    const track = document.getElementById("video-track");
    if (!track) return;

    const originalCards = [...track.querySelectorAll(":scope > .video-card")];
    if (originalCards.length < 2) return;

    /* Duplicate cards for a seamless loop; cloned videos stay unloaded until visible. */
    originalCards.forEach(card => {
      const clone = card.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.tabIndex = -1;
      clone.dataset.carouselClone = "true";
      clone.querySelectorAll("a,button").forEach(control => { control.tabIndex = -1; });
      clone.querySelectorAll("video").forEach(video => {
        video.pause();
        video.removeAttribute("data-motion-video");
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "none";
      });
      track.append(clone);
    });

    const carouselViewport = track.parentElement;
    const carouselVideos = [...track.querySelectorAll("video")];
    carouselVideos.forEach(video => { video.preload = "none"; });

    let pausedByPointer = false;
    let pausedByTouch = false;
    let touchStartX = null;
    let pausedByFocus = false;
    let pauseUntil = 0;
    let previousFrame = 0;
    let animationFrameId = 0;
    let carouselInView = false;
    let pageIsVisible = !document.hidden;

    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionAllowed = () =>
      SITE_CONFIG.features.animations !== false &&
      !(prefersReducedMotion && prefersReducedMotion.matches) &&
      !root.classList.contains("no-motion");

    let measuredLoopWidth = 0;
    const measureLoopWidth = () => {
      const first = track.children[0];
      const firstClone = track.children[originalCards.length];
      measuredLoopWidth = first && firstClone
        ? firstClone.getBoundingClientRect().left - first.getBoundingClientRect().left
        : 0;
      return measuredLoopWidth;
    };
    const loopWidth = () => measuredLoopWidth || measureLoopWidth();
    measureLoopWidth();
    window.addEventListener("resize", () => requestAnimationFrame(measureLoopWidth), { passive: true });

    const startTicker = () => {
      if (!carouselInView || !pageIsVisible || !motionAllowed() || animationFrameId) return;
      previousFrame = 0;
      animationFrameId = requestAnimationFrame(animate);
    };
    const stopTicker = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animationFrameId = 0;
      previousFrame = 0;
    };

    const activateVideo = video => {
      /* Keep the thumbnail off the critical path until this card approaches view. */
      if (!video.poster && video.dataset.poster) video.poster = video.dataset.poster;
      if (!motionAllowed() || !pageIsVisible) return;
      video.preload = "metadata";
      video.play().catch(() => {
        video.pause();
        video.preload = "none";
      });
    };

    const pauseVideo = video => {
      video.pause();
      video.preload = "none";
    };

    if ("IntersectionObserver" in window && carouselViewport) {
      /* Root is the page viewport: videos below the fold do not fetch posters or WebM. */
      const videoObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) activateVideo(entry.target);
          else pauseVideo(entry.target);
        });
      }, { rootMargin: "140px 48px", threshold: 0.08 });
      carouselVideos.forEach(video => videoObserver.observe(video));

      const carouselObserver = new IntersectionObserver(entries => {
        carouselInView = entries.some(entry => entry.isIntersecting);
        if (carouselInView) startTicker();
        else stopTicker();
      }, { rootMargin: "120px 0px", threshold: 0.01 });
      carouselObserver.observe(carouselViewport);
    } else {
      /* Fallback browsers still show a poster only for cards actually in view. */
      if (carouselViewport) {
        const viewportRect = carouselViewport.getBoundingClientRect();
        const pageIntersects = viewportRect.bottom > 0 && viewportRect.top < window.innerHeight;
        if (pageIntersects) {
          carouselVideos.forEach(video => {
            const rect = video.getBoundingClientRect();
            if (rect.right > viewportRect.left && rect.left < viewportRect.right) activateVideo(video);
          });
          carouselInView = true;
        }
      }
      startTicker();
    }

    document.querySelectorAll("[data-video-scroll]").forEach(button => {
      button.addEventListener("click", () => {
        const width = loopWidth();
        if (!width) return;
        const direction = Number(button.dataset.videoScroll) || 1;
        const step = Math.max(180, track.clientWidth * 0.78);
        const current = ((track.scrollLeft % width) + width) % width;
        const next = current + direction * step;
        track.scrollLeft = next < 0 ? width + (next % width) : next % width;
        pauseUntil = performance.now() + 220;
      });
    });

    track.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") pausedByPointer = true;
    });
    track.addEventListener("pointerleave", event => {
      if (event.pointerType === "mouse") pausedByPointer = false;
    });
    track.addEventListener("pointerdown", event => {
      if (event.pointerType === "touch" || event.pointerType === "pen") {
        pausedByTouch = true;
        touchStartX = event.clientX;
        pauseUntil = 0;
      }
    }, { passive: true });
    const finishTouch = event => {
      if (!pausedByTouch) return;
      const endX = Number.isFinite(event?.clientX)
        ? event.clientX
        : event?.changedTouches?.[0]?.clientX;
      if (!String(event?.type || "").includes("cancel") && Number.isFinite(touchStartX) &&
          Number.isFinite(endX) && Math.abs(endX - touchStartX) > 24) {
        window.KGHaptics?.("tap");
      }
      touchStartX = null;
      pausedByTouch = false;
      pauseUntil = performance.now() + 250;
    };
    track.addEventListener("pointerup", finishTouch, { passive: true });
    track.addEventListener("pointercancel", finishTouch, { passive: true });
    track.addEventListener("touchstart", event => {
      pausedByTouch = true;
      touchStartX = event.touches?.[0]?.clientX ?? null;
      pauseUntil = 0;
    }, { passive: true });
    track.addEventListener("touchend", finishTouch, { passive: true });
    track.addEventListener("touchcancel", finishTouch, { passive: true });
    track.addEventListener("focusin", () => { pausedByFocus = true; });
    track.addEventListener("focusout", () => {
      requestAnimationFrame(() => {
        pausedByFocus = track.contains(document.activeElement);
        if (!pausedByFocus) pauseUntil = performance.now() + 120;
      });
    });

    function animate(timestamp) {
      animationFrameId = 0;
      if (!carouselInView || !pageIsVisible || !motionAllowed()) return;
      if (!previousFrame) previousFrame = timestamp;
      const elapsed = Math.min(50, timestamp - previousFrame);
      previousFrame = timestamp;

      if (!pausedByPointer && !pausedByTouch && !pausedByFocus && timestamp >= pauseUntil) {
        const width = loopWidth();
        if (width > 0) {
          track.scrollLeft += elapsed * 0.085;
          if (track.scrollLeft >= width) track.scrollLeft %= width;
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    }

    document.addEventListener("visibilitychange", () => {
      pageIsVisible = !document.hidden;
      if (!pageIsVisible) {
        stopTicker();
        carouselVideos.forEach(pauseVideo);
      } else {
        startTicker();
      }
    });

    if (prefersReducedMotion && prefersReducedMotion.addEventListener) {
      prefersReducedMotion.addEventListener("change", event => {
        if (event.matches) {
          stopTicker();
          carouselVideos.forEach(pauseVideo);
        } else {
          startTicker();
        }
      });
    }
  }
  /* ===== END BLOCK: VIDEO_CAROUSEL ===== */

  /* ===== BLOCK: GALLERY_LIGHTBOX ===== */
  function initGalleryLightbox() {
    if (!feature("galleryLightbox")) return;
    const viewer = document.getElementById("image-viewer");
    if (!viewer) return;
    const image = viewer.querySelector("img");
    const stage = viewer.querySelector(".viewer-stage");
    const level = viewer.querySelector(".viewer-zoom-level");
    const closeButton = viewer.querySelector(".viewer-close");
    const pagination = viewer.querySelector("[data-viewer-pagination]");
    let paginationDots = [];
    let paginationWorm = null;
    let paginationAnimation = null;
    let zoom = 1;
    let previousFocus = null;
    let galleryImages = [];
    let currentImageIndex = -1;
    let imageAnimation = null;
    let pendingImageDirection = 0;
    let pointerStart = null;
    let suppressNextImageClick = false;
    let wheelGestureActive = false;
    let wheelGestureTimer = null;
    image.draggable = false;
    let previousButton = viewer.querySelector(".viewer-prev");
    let nextButton = viewer.querySelector(".viewer-next");
    if (!previousButton) {
      previousButton = document.createElement("button");
      previousButton.className = "viewer-prev";
      previousButton.type = "button";
      previousButton.textContent = "‹";
      previousButton.setAttribute("aria-label", "View previous image");
      previousButton.hidden = true;
      viewer.append(previousButton);
    }
    if (!nextButton) {
      nextButton = document.createElement("button");
      nextButton.className = "viewer-next";
      nextButton.type = "button";
      nextButton.textContent = "›";
      nextButton.setAttribute("aria-label", "View next image");
      nextButton.hidden = true;
      viewer.append(nextButton);
    }

    const isBrandOrUiImage = target => {
      const assetHints = [
        target.currentSrc,
        target.getAttribute("src"),
        target.getAttribute("data-full-src"),
        target.getAttribute("data-src"),
        target.getAttribute("data-lazy-src"),
        target.getAttribute("data-original")
      ].filter(Boolean).join(" ");
      const textHints = [
        target.getAttribute("alt"),
        target.getAttribute("title"),
        target.getAttribute("aria-label")
      ].filter(Boolean).join(" ");
      const chromeSelector = [
        "header", "footer", "nav", '[role="banner"]', '[role="contentinfo"]',
        "#site-header-mount", "#site-announcement-mount", "#site-footer-mount", "#image-viewer",
        ".site-header", ".site-footer", ".site-navigation", ".site-brand", ".site-footer-brand",
        ".kg-logo-link", '[class*="logo" i]', '[id*="logo" i]', '[aria-label*="logo" i]',
        ".social-icon", ".social-links", ".image-viewer", ".kg-rb-booking-dialog",
        ".appointment-option", ".kg-rb-newsletter-form", ".kg-blog-promo"
      ].join(",");
      const decorativeAsset = /(?:^|[\\/_\s-])(?:logo|logos|favicon|icon|icons|social|sprite|badge|watermark|decoration|decorative)(?:[._/?#\s-]|$)|kidsgastro[-_\s]?logo|kg[-_\s]?logo|rezept(?:rx)?[-_\s]?logo/i.test(assetHints);
      const decorativeLabel = /\b(?:logo|icon|social icon|brand mark|watermark|badge)\b/i.test(textHints);
      return Boolean(target.closest(chromeSelector)) || target.hasAttribute("data-no-viewer") ||
        decorativeAsset || decorativeLabel;
    };
    const imageSourceOf = target => {
      if (!(target instanceof HTMLImageElement)) return "";
      const candidates = [
        target.currentSrc,
        target.getAttribute("data-full-src"),
        target.getAttribute("data-src"),
        target.getAttribute("data-lazy-src"),
        target.getAttribute("data-original"),
        target.getAttribute("src")
      ].filter(Boolean);
      return candidates.find(source => !/^data:/i.test(source)) || candidates[0] || "";
    };
    const isGalleryPage = activePage === "gallery" || /^\/gallery(?:\/|\.html?$)/i.test(window.location.pathname);
    const galleryRootSelector = [
      "[data-gallery-photo]", "[data-gallery-photos]", "[data-gallery-grid]", "[data-photo-gallery]",
      ".kg-gallery-grid", ".kg-gallery-photos", ".gallery-grid", ".gallery-photos", ".gallery-images",
      ".gallery-container", ".photo-gallery", '[class*="gallery" i]', '[id*="gallery" i]'
    ].join(",");
    const galleryChromeSelector = [
      "header", "footer", "nav", '[role="banner"]', '[role="contentinfo"]',
      "#site-header-mount", "#site-announcement-mount", "#site-footer-mount", "#image-viewer",
      ".site-header", ".site-footer", ".site-navigation", ".kg-rb-booking-dialog", ".kg-blog-promo"
    ].join(",");
    const galleryPhotoCandidates = () => {
      const scopedRoots = [...document.querySelectorAll(galleryRootSelector)];
      const scopedImages = [];
      scopedRoots.forEach(rootNode => {
        if (rootNode instanceof HTMLImageElement) scopedImages.push(rootNode);
        else scopedImages.push(...rootNode.querySelectorAll("img"));
      });
      const scopedUnique = [...new Set(scopedImages)].filter(target =>
        !isBrandOrUiImage(target) && imageSourceOf(target) && !target.closest(galleryChromeSelector)
      );
      /* Prefer the actual gallery grid when it is marked up. The fallback supports
         legacy gallery layouts that place the three photo cards outside a main tag.
         Shared branding, navigation, social/decorative assets and duplicate files are
         excluded; the viewer intentionally exposes only the three gallery photographs. */
      const candidates = scopedUnique.length
        ? scopedUnique
        : [...document.querySelectorAll("img")].filter(target =>
            !isBrandOrUiImage(target) && imageSourceOf(target) && !target.closest(galleryChromeSelector)
          );
      const seenPhotoFiles = new Set();
      return candidates.filter(target => {
        const source = imageSourceOf(target);
        if (!source) return false;
        let identity = source.split(/[?#]/, 1)[0];
        try {
          const url = new URL(source, document.baseURI);
          url.search = "";
          url.hash = "";
          identity = url.href;
        } catch (_) {}
        if (seenPhotoFiles.has(identity)) return false;
        seenPhotoFiles.add(identity);
        return true;
      }).slice(0, 3);
    };
    const isViewableImage = target => {
      if (!(target instanceof HTMLImageElement) || isBrandOrUiImage(target) || !imageSourceOf(target)) return false;
      if (isGalleryPage) return galleryPhotoCandidates().includes(target);
      if (!target.closest("main,.site-page-content")) return false;
      const hasDeferredSource = ["data-full-src", "data-src", "data-lazy-src", "data-original"]
        .some(attribute => Boolean(target.getAttribute(attribute)));
      if (hasDeferredSource || target.loading === "lazy" || !target.complete) return true;
      const bounds = target.getBoundingClientRect();
      const width = Math.max(target.naturalWidth || 0, target.width || 0, bounds.width || 0);
      const height = Math.max(target.naturalHeight || 0, target.height || 0, bounds.height || 0);
      return width >= 80 || height >= 80;
    };

    const viewableImageSelector = "img";
    const imageIdentity = target => {
      const source = imageSourceOf(target);
      if (!source) return "";
      try {
        const url = new URL(source, window.location.href);
        url.search = "";
        url.hash = "";
        return url.href;
      } catch (_) {
        return source.split(/[?#]/, 1)[0];
      }
    };
    const collectViewableImages = () => {
      const candidates = isGalleryPage
        ? galleryPhotoCandidates()
        : [...document.querySelectorAll(viewableImageSelector)].filter(isViewableImage);

      /* A photo is one slide even if the same file is reused in multiple cards.
         This also prevents repeated logo/photo assets from creating extra dots. */
      const seenSources = new Set();
      return candidates.filter(target => {
        const identity = imageIdentity(target);
        if (!identity || seenSources.has(identity)) return false;
        seenSources.add(identity);
        return true;
      });
    };
    const prepareViewableImages = scope => {
      const rootNode = scope && scope.querySelectorAll ? scope : document;
      if (rootNode instanceof HTMLImageElement) {
        if (isViewableImage(rootNode)) {
          rootNode.tabIndex = 0;
          rootNode.setAttribute("role", "button");
          rootNode.setAttribute("aria-label", rootNode.alt ? `Open image: ${rootNode.alt}` : "Open image in viewer");
          rootNode.classList.add("kg-viewable-image");
        }
        return;
      }
      rootNode.querySelectorAll(viewableImageSelector).forEach(target => {
        if (!isViewableImage(target)) return;
        target.tabIndex = 0;
        target.setAttribute("role", "button");
        target.setAttribute("aria-label", target.alt ? `Open image: ${target.alt}` : "Open image in viewer");
        target.classList.add("kg-viewable-image");
      });
    };
    prepareViewableImages(document);
    /* Support galleries that append more thumbnails after initial page load. */
    if (isGalleryPage && window.MutationObserver) {
      const galleryImageObserver = new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(node => {
          if (node.nodeType !== Node.ELEMENT_NODE) return;
          if (node instanceof HTMLImageElement) prepareViewableImages(node);
          else prepareViewableImages(node);
        }));
      });
      galleryImageObserver.observe(document.body, { childList:true, subtree:true });
    }

    function paginationMetrics() {
      const styles = window.getComputedStyle(pagination);
      const dotSize = parseFloat(styles.getPropertyValue("--dot-size")) || 8;
      const dotGap = parseFloat(styles.getPropertyValue("--dot-gap")) || 10;
      const activeWidth = parseFloat(styles.getPropertyValue("--active-dot-width")) || dotSize;
      const duration = parseFloat(styles.getPropertyValue("--anim-duration")) || 380;
      return { dotSize, activeWidth, activeOffset: (activeWidth - dotSize) / 2, step: dotSize + dotGap, duration };
    }
    function snapPagination(index) {
      if (!paginationWorm) return;
      const { activeWidth, activeOffset, step } = paginationMetrics();
      paginationWorm.style.width = `${activeWidth}px`;
      paginationWorm.style.transform = `translate3d(${index * step - activeOffset}px,-50%,0)`;
    }
    function animatePagination(previousIndex, targetIndex) {
      if (!paginationWorm) return;
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion || typeof paginationWorm.animate !== "function") {
        snapPagination(targetIndex);
        return;
      }
      const { activeWidth, activeOffset, step, duration } = paginationMetrics();
      const startX = previousIndex * step - activeOffset;
      const endX = targetIndex * step - activeOffset;
      const spanLeft = Math.min(startX, endX);
      const spanWidth = Math.abs(endX - startX) + activeWidth;
      if (paginationAnimation) paginationAnimation.cancel();
      const animation = paginationWorm.animate([
        {
          transform: `translate3d(${startX}px,-50%,0)`,
          width: `${activeWidth}px`,
          easing: "cubic-bezier(.25,1,.5,1)"
        },
        {
          offset: .48,
          transform: `translate3d(${spanLeft}px,-50%,0)`,
          width: `${spanWidth}px`,
          easing: "cubic-bezier(.34,1.3,.64,1)"
        },
        {
          transform: `translate3d(${endX}px,-50%,0)`,
          width: `${activeWidth}px`
        }
      ], { duration, fill: "forwards" });
      paginationAnimation = animation;
      animation.onfinish = () => {
        if (paginationAnimation !== animation) return;
        paginationWorm.style.width = `${activeWidth}px`;
        paginationWorm.style.transform = `translate3d(${endX}px,-50%,0)`;
        animation.cancel();
        paginationAnimation = null;
      };
    }
    function updatePagination(previousIndex, animate = true) {
      if (!paginationWorm) return;
      paginationDots.forEach((dot, index) => {
        dot.setAttribute("aria-selected", index === currentImageIndex ? "true" : "false");
      });
      if (animate && previousIndex >= 0 && previousIndex !== currentImageIndex) {
        animatePagination(previousIndex, currentImageIndex);
      } else {
        if (paginationAnimation) paginationAnimation.cancel();
        paginationAnimation = null;
        snapPagination(currentImageIndex);
      }
      const activeDot = paginationDots[currentImageIndex];
      if (activeDot && pagination) {
        const desiredLeft = activeDot.offsetLeft - (pagination.clientWidth - activeDot.offsetWidth) / 2;
        const maximumLeft = Math.max(0, pagination.scrollWidth - pagination.clientWidth);
        pagination.scrollTo({
          left: Math.max(0, Math.min(maximumLeft, desiredLeft)),
          behavior: animate ? "smooth" : "auto"
        });
      }
    }
    function renderPagination() {
      if (!pagination) return;
      if (paginationAnimation) paginationAnimation.cancel();
      paginationAnimation = null;
      pagination.replaceChildren();
      paginationDots = [];
      paginationWorm = null;
      const hasMultiple = galleryImages.length > 1;
      pagination.hidden = !hasMultiple;
      if (!hasMultiple) return;

      pagination.setAttribute("role", "tablist");
      pagination.setAttribute("aria-label", "Image pagination");
      paginationDots = galleryImages.map((target, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "nhs-inchworm__dot";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", `Go to image ${index + 1}`);
        dot.setAttribute("aria-selected", index === currentImageIndex ? "true" : "false");
        dot.addEventListener("click", () => showImage(index));
        pagination.appendChild(dot);
        return dot;
      });
      paginationWorm = document.createElement("span");
      paginationWorm.className = "nhs-inchworm__worm";
      paginationWorm.setAttribute("aria-hidden", "true");
      pagination.appendChild(paginationWorm);
      snapPagination(currentImageIndex);
    }
    function updateNavigation() {
      const hasMultiple = galleryImages.length > 1;
      if (previousButton) previousButton.hidden = !hasMultiple;
      if (nextButton) nextButton.hidden = !hasMultiple;
      renderPagination();
    }
    function cancelImageAnimation() {
      if (imageAnimation) {
        imageAnimation.cancel();
        imageAnimation = null;
      }
      image.style.removeProperty("will-change");
    }
    function animateImage(direction) {
      if (!direction || !image.naturalWidth || typeof image.animate !== "function" ||
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      cancelImageAnimation();
      const travel = Math.min(44, Math.max(28, (stage?.clientWidth || 640) * .045));
      const startX = direction * travel;
      const animation = image.animate([
        {
          offset: 0,
          opacity: 0,
          transform: `translate3d(${startX}px,0,0) scale(.985)`,
          filter: "blur(4px)"
        },
        {
          offset: .68,
          opacity: .96,
          transform: `translate3d(${-direction * 3}px,0,0) scale(1.004)`,
          filter: "blur(.35px)"
        },
        {
          offset: 1,
          opacity: 1,
          transform: "translate3d(0,0,0) scale(1)",
          filter: "blur(0)"
        }
      ], {
        duration: 460,
        easing: "cubic-bezier(.22,.61,.36,1)",
        fill: "both"
      });
      image.style.willChange = "transform, opacity, filter";
      imageAnimation = animation;
      animation.onfinish = () => {
        if (imageAnimation !== animation) return;
        animation.cancel();
        imageAnimation = null;
        image.style.removeProperty("will-change");
      };
    }
    function showImage(index, direction = 0) {
      if (!galleryImages.length) return;
      const previousIndex = currentImageIndex;
      const movement = direction || (index === previousIndex ? 0 : index > previousIndex ? 1 : -1);
      currentImageIndex = (index + galleryImages.length) % galleryImages.length;
      const target = galleryImages[currentImageIndex];
      const source = imageSourceOf(target);
      if (!source) return;
      pendingImageDirection = movement;
      image.src = source;
      image.alt = target.alt || "";
      zoom = 1;
      updateZoom();
      updatePagination(previousIndex, true);
    }
    function updateZoom() {
      if (stage) {
        const stageWidth = stage.clientWidth;
        const stageHeight = stage.clientHeight;
        const naturalWidth = image.naturalWidth;
        const naturalHeight = image.naturalHeight;

        if (stageWidth && stageHeight && naturalWidth && naturalHeight) {
          // Size the image in layout space rather than scaling it with transform.
          // This gives the stage a real scrollable area in both axes, so every
          // corner remains reachable on touch screens and with a desktop mouse.
          const fitScale = Math.min(stageWidth / naturalWidth, stageHeight / naturalHeight);
          const renderedWidth = Math.max(1, Math.round(naturalWidth * fitScale * zoom));
          const renderedHeight = Math.max(1, Math.round(naturalHeight * fitScale * zoom));
          image.style.width = `${renderedWidth}px`;
          image.style.height = `${renderedHeight}px`;
          image.style.maxWidth = "none";
          image.style.maxHeight = "none";
          image.style.transform = "none";

          // Start centered, but align overflowing axes to the start so their
          // full scroll range (including the far edge) is available.
          stage.style.justifyContent = renderedWidth > stageWidth ? "flex-start" : "center";
          stage.style.alignItems = renderedHeight > stageHeight ? "flex-start" : "center";
          stage.scrollLeft = renderedWidth > stageWidth ? Math.round((renderedWidth - stageWidth) / 2) : 0;
          stage.scrollTop = renderedHeight > stageHeight ? Math.round((renderedHeight - stageHeight) / 2) : 0;
        } else {
          image.style.removeProperty("width");
          image.style.removeProperty("height");
          image.style.transform = "none";
          stage.style.justifyContent = "center";
          stage.style.alignItems = "center";
        }

        stage.style.touchAction = zoom > 1 ? "none" : "pan-y";
        stage.style.cursor = zoom > 1 ? "grab" : "auto";
      }
      image.style.cursor = zoom > 1 ? "grab" : "zoom-in";
      if (level) level.textContent = `${Math.round(zoom * 100)}%`;
    }
    function close(withHaptic = false) {
      if (withHaptic) window.KGHaptics?.("tap");
      cancelImageAnimation();
      pendingImageDirection = 0;
      pointerStart = null;
      wheelGestureActive = false;
      window.clearTimeout(wheelGestureTimer);
      viewer.hidden = true;
      image.removeAttribute("src");
      image.alt = "";
      document.body.classList.remove("site-viewer-open");
      if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    }
    function open(target) {
      if (!isViewableImage(target)) return;
      /* Rescan at open time so lazy and dynamically-added photos are included.
         On the main site, repeated copies of the same image file count once.
         A gallery page keeps every gallery item as an individual slide. */
      galleryImages = collectViewableImages();
      const targetIdentity = imageIdentity(target);
      currentImageIndex = galleryImages.findIndex(candidate =>
        candidate === target || (targetIdentity && imageIdentity(candidate) === targetIdentity)
      );
      if (currentImageIndex < 0) {
        galleryImages = [target];
        currentImageIndex = 0;
      }
      previousFocus = target;
      const source = imageSourceOf(target);
      if (!source) return;
      pendingImageDirection = 0;
      cancelImageAnimation();
      image.src = source;
      image.alt = target.alt || "";
      updateNavigation();
      updatePagination(currentImageIndex, false);
      zoom = 1;
      viewer.hidden = false;
      updateZoom();
      document.body.classList.add("site-viewer-open");
      closeButton && closeButton.focus();
    }

    document.addEventListener("click", event => {
      const target = event.target;
      if (target instanceof HTMLImageElement) open(target);
    });
    document.addEventListener("keydown", event => {
      const target = event.target;
      if (target instanceof HTMLImageElement && isViewableImage(target) &&
          (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        open(target);
        window.KGHaptics?.("action");
        return;
      }
      if (event.key === "Escape" && !viewer.hidden) close(true);
    });
    closeButton.addEventListener("click", close);
    previousButton && previousButton.addEventListener("click", () => showImage(currentImageIndex - 1));
    nextButton && nextButton.addEventListener("click", () => showImage(currentImageIndex + 1));
    document.addEventListener("keydown", event => {
      if (viewer.hidden) return;
      if (zoom > 1 && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        const panStep = Math.max(80, Math.round(Math.min(stage.clientWidth, stage.clientHeight) * .12));
        const horizontal = event.key === "ArrowLeft" ? -panStep : event.key === "ArrowRight" ? panStep : 0;
        const vertical = event.key === "ArrowUp" ? -panStep : event.key === "ArrowDown" ? panStep : 0;
        stage.scrollBy({ left: horizontal, top: vertical, behavior: "smooth" });
        event.preventDefault();
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        showImage(currentImageIndex + (event.key === "ArrowLeft" ? -1 : 1));
        window.KGHaptics?.("tap");
      }
    });
    viewer.querySelector(".viewer-zoom-in").addEventListener("click", () => {
      zoom = Math.min(4, +(zoom + .25).toFixed(2)); updateZoom();
    });
    viewer.querySelector(".viewer-zoom-out").addEventListener("click", () => {
      zoom = Math.max(1, +(zoom - .25).toFixed(2)); updateZoom();
    });
    viewer.querySelector(".viewer-reset").addEventListener("click", () => {
      zoom = 1; updateZoom();
    });
    image.addEventListener("load", () => {
      if (!viewer.hidden) {
        updateZoom();
        const direction = pendingImageDirection;
        pendingImageDirection = 0;
        if (direction) animateImage(direction);
      }
    });
    window.addEventListener("resize", () => {
      if (!viewer.hidden) updateZoom();
    });

    image.addEventListener("click", event => {
      if (suppressNextImageClick) {
        suppressNextImageClick = false;
        event.preventDefault();
        return;
      }
      if (zoom > 1) { zoom = 1; updateZoom(); }
      else { zoom = 1.25; updateZoom(); }
      window.KGHaptics?.("tap");
    });

    // One-image-per-gesture horizontal navigation while unzoomed; free two-axis
    // drag-panning while zoomed. The zoomed image has real layout dimensions, so
    // stage.scrollLeft/scrollTop can reach all four edges without transform gaps.
    if (stage) {
      stage.addEventListener("pointerdown", event => {
        if (event.pointerType === "mouse" && event.button !== 0) return;

        if (zoom > 1) {
          pointerStart = {
            mode: "pan",
            x: event.clientX,
            y: event.clientY,
            scrollLeft: stage.scrollLeft,
            scrollTop: stage.scrollTop,
            pointerId: event.pointerId,
            moved: false
          };
          stage.style.cursor = "grabbing";
          image.style.cursor = "grabbing";
          try { stage.setPointerCapture(event.pointerId); } catch (_) {}
          return;
        }

        if (galleryImages.length < 2) return;
        pointerStart = {
          mode: "swipe",
          x: event.clientX,
          y: event.clientY,
          pointerId: event.pointerId
        };
        try { stage.setPointerCapture(event.pointerId); } catch (_) {}
      });
      stage.addEventListener("pointermove", event => {
        if (!pointerStart || pointerStart.pointerId !== event.pointerId || pointerStart.mode !== "pan") return;
        const dx = event.clientX - pointerStart.x;
        const dy = event.clientY - pointerStart.y;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) pointerStart.moved = true;
        if (!pointerStart.moved) return;
        stage.scrollLeft = pointerStart.scrollLeft - dx;
        stage.scrollTop = pointerStart.scrollTop - dy;
      });
      stage.addEventListener("pointerup", event => {
        if (!pointerStart || pointerStart.pointerId !== event.pointerId) return;
        const gesture = pointerStart;
        pointerStart = null;

        if (gesture.mode === "pan") {
          stage.style.cursor = "grab";
          image.style.cursor = "grab";
          if (gesture.moved) {
            suppressNextImageClick = true;
            window.setTimeout(() => { suppressNextImageClick = false; }, 500);
          }
          return;
        }

        const dx = event.clientX - gesture.x;
        const dy = event.clientY - gesture.y;
        if (zoom > 1 || galleryImages.length < 2 || Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
        const direction = dx < 0 ? 1 : -1;
        suppressNextImageClick = true;
        window.setTimeout(() => { suppressNextImageClick = false; }, 500);
        showImage(currentImageIndex + direction, direction);
        window.KGHaptics?.("tap");
      });
      stage.addEventListener("pointercancel", () => {
        pointerStart = null;
        stage.style.cursor = zoom > 1 ? "grab" : "auto";
        image.style.cursor = zoom > 1 ? "grab" : "zoom-in";
      });
      stage.addEventListener("click", event => {
        if (!suppressNextImageClick) return;
        suppressNextImageClick = false;
        event.preventDefault();
        event.stopPropagation();
      }, true);

      stage.addEventListener("wheel", event => {
        if (zoom > 1 || galleryImages.length < 2) return;
        const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.shiftKey ? event.deltaY : 0;
        if (Math.abs(delta) < 10) return;
        event.preventDefault();
        if (!wheelGestureActive) {
          const direction = delta > 0 ? 1 : -1;
          showImage(currentImageIndex + direction, direction);
          window.KGHaptics?.("tap");
        }
        wheelGestureActive = true;
        window.clearTimeout(wheelGestureTimer);
        wheelGestureTimer = window.setTimeout(() => { wheelGestureActive = false; }, 190);
      }, { passive: false });
    }
    viewer.addEventListener("click", event => { if (event.target === viewer) close(true); });
  }
  /* ===== END BLOCK: GALLERY_LIGHTBOX ===== */

  /* ===== BLOCK: FOOTER_SHARE ===== */
  function initFooterShare() {
    const mount = document.getElementById("site-footer-share-mount");
    if (!mount || !feature("footerShare")) return;
    mount.innerHTML = `<strong>Share this website</strong><button type="button" class="site-share-button" id="site-share-button">Share link ↗</button><span id="site-share-status" aria-live="polite"></span>`;
    mount.parentElement.classList.add("has-share");
    const button = document.getElementById("site-share-button");
    const status = document.getElementById("site-share-status");
    if (!button) return;
    button.addEventListener("click", async () => {
      const data = { title: document.title || "KidsGastro", text: "Visit KidsGastro — Paediatric Gastroenterology", url: location.href };
      if (navigator.share) {
        try { await navigator.share(data); if (status) status.textContent = ""; return; }
        catch (reason) { if (reason && reason.name === "AbortError") return; }
      }
      try { await navigator.clipboard.writeText(location.href); if (status) status.textContent = "Website link copied. You can now paste and share it."; }
      catch (_) { if (status) status.textContent = "Copy the website address from your browser to share it."; }
    });
  }
  /* ===== END BLOCK: FOOTER_SHARE ===== */

  /* ===== BLOCK: BACK_TO_TOP ===== */
  function initBackToTop() {
    /* Keep the shared footer control on the current page and scroll to the
       document's actual top; do not navigate or reload the active subsite. */
    document.querySelectorAll("#back-to-top, button.back-to-top").forEach(button => button.remove());
    const button = document.querySelector(".site-back-to-top");
    if (!button) return;

    button.addEventListener("click", () => {
      const reduceMotion = window.matchMedia
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }
  /* ===== END BLOCK: BACK_TO_TOP ===== */


  /* ===== BLOCK: PATIENT_QUESTION ===== */
  function initPatientQuestion() {
    const trigger = document.getElementById("patient-question-trigger");
    if (!trigger) return;

    let dialog = document.getElementById("kg-patient-question-dialog");
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.id = "kg-patient-question-dialog";
      dialog.className = "kg-patient-question-dialog";
      dialog.setAttribute("aria-labelledby", "kg-patient-question-heading");
      dialog.setAttribute("aria-modal", "true");
      dialog.innerHTML = `
        <div class="patient-question-panel">
          <div class="booking-head">
            <h2 id="kg-patient-question-heading">Ask Dr. Nitin Mohan</h2>
            <button type="button" class="dialog-close" data-close-patient-question
              aria-label="Close question form">×</button>
          </div>

          <form id="patient-question-form" class="patient-question-form" novalidate autocomplete="on">
            <div class="patient-question-fields">
              <label for="patient-question-age"><span>Patient age <span class="required-asterisk" aria-hidden="true">*</span></span>
                <input id="patient-question-age" name="age" type="text"
                  autocomplete="on" maxlength="40" required>
              </label>
              <label class="patient-question-message-field" for="patient-question-message"><span>Your question <span class="required-asterisk" aria-hidden="true">*</span></span>
                <textarea id="patient-question-message" name="question" rows="3" maxlength="250"
                  autocomplete="on" aria-describedby="patient-question-count" required></textarea>
                <small id="patient-question-count" class="patient-question-count"
                  aria-live="polite" aria-atomic="true">0/250 characters</small>
              </label>
              <label for="patient-question-name"><span>Parent/guardian name <span class="required-asterisk" aria-hidden="true">*</span></span>
                <input id="patient-question-name" name="guardianName" type="text"
                  autocomplete="name" maxlength="100" required>
              </label>
              <label class="patient-question-contact-field" for="patient-question-contact"><span>Email/Phone no. for communication <span class="required-asterisk" aria-hidden="true">*</span></span>
                <input id="patient-question-contact" name="guardianContact" type="text"
                  inputmode="text" autocomplete="on" required>
              </label>
            </div>

            <div class="patient-question-honeypot" aria-hidden="true">
              <label for="patient-question-website">Leave this field empty</label>
              <input id="patient-question-website" name="website" type="text"
                tabindex="-1" autocomplete="off">
            </div>

            <div id="patient-question-recaptcha-slot" class="recaptcha-slot" role="group" aria-label="reCAPTCHA verification"></div>

            <div id="patient-question-error" class="patient-question-error"
              role="status" aria-live="polite" hidden>
              <strong>Unable to submit your question</strong>
              <p>Something went wrong while submitting your question. Please check your internet connection and try again.</p>
            </div>

            <details class="patient-question-disclaimer-details">
              <summary>View disclaimer</summary>
              <p class="patient-question-disclaimer"><strong>Disclaimer:</strong> This free service is intended for general information and patient awareness only. Replies may be delayed or may not be possible, depending on the doctor's availability and the nature of your question. Responses do not constitute medical advice or a formal consultation. This service is not intended for emergencies. In an emergency, please visit the nearest hospital.</p>
              <p class="patient-question-disclaimer-acknowledgement">By submitting your question, you acknowledge and agree to the disclaimer above.</p>
            </details>

            <div class="patient-question-actions">
              <button type="submit" class="site-button site-button-primary"
                id="patient-question-submit" data-haptic="action">Proceed</button>
            </div>
            <p class="captcha-disclosure">This site is protected by reCAPTCHA.</p>
          </form>

          <section id="patient-question-success" class="patient-question-success"
            aria-live="polite" tabindex="-1" hidden>
            <div class="patient-question-success-mark" aria-hidden="true"><svg viewBox="0 0 52 52" focusable="false"><circle cx="26" cy="26" r="23"/><path d="M14 27l8 8 16-18"/></svg></div>
            <h2>Question Submitted Successfully!</h2>
            <p><strong>Thank you for contacting KidsGastro.</strong></p>
            <details class="patient-question-disclaimer-details patient-question-success-disclaimer">
              <summary>View disclaimer</summary>
              <p class="patient-question-disclaimer"><strong>Disclaimer:</strong> This free service is intended for general information and patient awareness only. Replies may be delayed or may not be possible, depending on the doctor's availability and the nature of your question. Responses do not constitute medical advice or a formal consultation. This service is not intended for emergencies. In an emergency, please visit the nearest hospital.</p>
            </details>
            <a class="site-button site-button-secondary patient-question-home-button" href="${homeUrl()}">Back to home page</a>
          </section>
        </div>`;
      body.append(dialog);
    }

    let questionBackdrop = document.getElementById("kg-patient-question-backdrop");
    if (!questionBackdrop) {
      questionBackdrop = document.createElement("div");
      questionBackdrop.id = "kg-patient-question-backdrop";
      questionBackdrop.className = "kg-booking-backdrop";
      questionBackdrop.hidden = true;
      dialog.before(questionBackdrop);
    }

    const form = dialog.querySelector("#patient-question-form");
    const success = dialog.querySelector("#patient-question-success");
    const error = dialog.querySelector("#patient-question-error");
    const errorMessage = error && error.querySelector("p");
    const submit = dialog.querySelector("#patient-question-submit");
    const honeypot = dialog.querySelector("#patient-question-website");
    const nameInput = dialog.querySelector("#patient-question-name");
    const ageInput = dialog.querySelector("#patient-question-age");
    const contactInput = dialog.querySelector("#patient-question-contact");
    const questionInput = dialog.querySelector("#patient-question-message");
    const questionCount = dialog.querySelector("#patient-question-count");
    const recaptchaSlot = dialog.querySelector("#patient-question-recaptcha-slot");
    const disclaimer = form && form.querySelector(".patient-question-disclaimer-details");
    if (!form || !success || !error || !errorMessage || !submit || !honeypot || !disclaimer ||
        !nameInput || !ageInput || !contactInput || !questionInput || !questionCount || !recaptchaSlot) return;

    let disclaimerLocked = disclaimer.open;
    let disclaimerAutoScrollDone = false;
    let sendQuestionAttention = false;
    let lastOpener = null;
    let submitting = false;
    let recaptchaWidget = null;
    let recaptchaLoading = null;
    let recaptchaToken = "";
    let recaptchaPending = null;
    let submissionAttempt = 0;
    let activeRequestController = null;
    const disclaimerSummary = disclaimer.querySelector("summary");

    function syncPreSubmissionDisclaimerControl() {
      /* Once the pre-submission disclaimer has been opened, keep its content
         visible but remove the now-unneeded "View disclaimer" disclosure. */
      if (disclaimerSummary) {
        disclaimerSummary.hidden = Boolean(disclaimerLocked || disclaimer.open);
      }
    }

    function setSendQuestionAttention(active) {
      sendQuestionAttention = Boolean(active);
      submit.classList.toggle("needs-attention", sendQuestionAttention);
    }

    function syncSubmitLabel() {
      if (!submitting && !submit.disabled) {
        const readyToSend = disclaimer.open;
        submit.textContent = readyToSend ? "Send your question" : "Proceed";
        submit.classList.toggle("needs-attention", readyToSend && sendQuestionAttention);
      }
    }

    function showQuestionError(message) {
      errorMessage.textContent = message || "Something went wrong while submitting your question. Please check your internet connection and try again.";
      error.hidden = !message;
    }

    const questionRequiredFields = [
      { label: "Patient age", element: ageInput },
      { label: "Your question", element: questionInput },
      { label: "Parent/guardian name", element: nameInput },
      { label: "Email/Phone no. for communication", element: contactInput }
    ];
    let questionValidationAttempted = false;

    function getMissingQuestionFields() {
      return questionRequiredFields.filter(field => !field.element.value.trim());
    }

    function questionMissingFieldsMessage(missing) {
      if (!missing.length) return "";
      return missing.length === 1
        ? `Please enter ${missing[0].label.toLowerCase()}.`
        : `Please complete the following: ${missing.map(field => field.label).join(", ")}.`;
    }

    function scrollQuestionToField(field) {
      if (!field?.element || !field.element.isConnected) return;
      const panel = dialog.querySelector(".patient-question-panel");
      const target = field.element;
      /* Scroll the complete label group so its heading and helper text are visible.
         Focus first: on mobile, opening the keyboard can change the panel height. */
      const fieldGroup = target.closest("label") || target;
      try { target.focus({ preventScroll: true }); } catch (_) { target.focus(); }

      const alignFieldGroup = () => {
        if (!panel || !panel.isConnected || !target.isConnected || !fieldGroup.isConnected) return;
        const panelRect = panel.getBoundingClientRect();
        const groupRect = fieldGroup.getBoundingClientRect();
        const visibleTop = panelRect.top + panel.clientTop + 14;
        const visibleBottom = panelRect.bottom - 14;
        const maxScroll = Math.max(0, panel.scrollHeight - panel.clientHeight);
        const groupHeight = groupRect.height;
        const availableHeight = Math.max(0, visibleBottom - visibleTop);
        let delta = 0;

        /* Keep the full label group visible, including its heading above the input.
           If the group fits, align whichever edge is outside the panel; if it is
           taller than the viewport, prioritise bringing its heading into view. */
        if (groupRect.top < visibleTop) {
          delta = groupRect.top - visibleTop;
        } else if (groupRect.bottom > visibleBottom) {
          delta = groupHeight <= availableHeight
            ? groupRect.bottom - visibleBottom
            : groupRect.top - visibleTop;
        }
        const nextTop = Math.min(maxScroll, Math.max(0, panel.scrollTop + delta));
        if (Math.abs(nextTop - panel.scrollTop) > 1) {
          const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (typeof panel.scrollTo === "function") {
            panel.scrollTo({ top: nextTop, behavior: reduceMotion ? "auto" : "smooth" });
          } else {
            panel.scrollTop = nextTop;
          }
        }
      };

      /* Re-align after focus/keyboard layout settles, especially on mobile. */
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(alignFieldGroup);
      });
      window.setTimeout(alignFieldGroup, 240);
      window.setTimeout(alignFieldGroup, 480);
    }

    function updateQuestionValidationFeedback({ scroll = false } = {}) {
      if (!questionValidationAttempted) return [];
      const missing = getMissingQuestionFields();
      questionRequiredFields.forEach(field => {
        if (field.element.value.trim()) field.element.removeAttribute("aria-invalid");
        else field.element.setAttribute("aria-invalid", "true");
      });
      showQuestionError(questionMissingFieldsMessage(missing));
      if (scroll && missing.length) scrollQuestionToField(missing[0]);
      return missing;
    }

    function isQuestionDialogOpen() {
      return Boolean(dialog.open || dialog.hasAttribute("open"));
    }

    function scrollQuestionDialogToActionOnce() {
      if (disclaimerAutoScrollDone) return;
      disclaimerAutoScrollDone = true;
      window.requestAnimationFrame(() => {
        if (!isQuestionDialogOpen()) return;
        const scrollPanel = dialog.querySelector(".patient-question-panel");
        if (!scrollPanel) return;
        const bottom = Math.max(0, scrollPanel.scrollHeight - scrollPanel.clientHeight);
        if (bottom <= scrollPanel.scrollTop + 1) return;
        const reduceMotion = window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        scrollPanel.scrollTo({
          top: bottom,
          behavior: reduceMotion ? "auto" : "smooth"
        });
      });
    }

    function settleQuestionCaptcha(problem, token) {
      if (!recaptchaPending) return;
      const pending = recaptchaPending;
      recaptchaPending = null;
      window.clearTimeout(pending.timeoutId);
      if (problem) pending.reject(problem);
      else pending.resolve(token);
    }

    function resetQuestionRecaptcha() {
      recaptchaToken = "";
      if (recaptchaWidget !== null && window.grecaptcha) {
        try { window.grecaptcha.reset(recaptchaWidget); } catch (_) {}
      }
    }

    function ensureQuestionRecaptcha() {
      if (recaptchaWidget !== null) return Promise.resolve(recaptchaWidget);
      if (recaptchaLoading) return recaptchaLoading;
      recaptchaLoading = loadRecaptchaApi().then(() => {
        try {
          recaptchaWidget = window.grecaptcha.render(recaptchaSlot, {
            sitekey: SITE_CONFIG.contact.recaptchaSiteKey,
            size: "invisible",
            badge: "bottomright",
            theme: "light",
            callback: token => {
              recaptchaToken = token || "";
              if (recaptchaToken) settleQuestionCaptcha(null, recaptchaToken);
            },
            "error-callback": () => {
              const problem = new Error("Google reCAPTCHA encountered a network or configuration error. Please try again.");
              if (isQuestionDialogOpen()) showQuestionError(problem.message);
              settleQuestionCaptcha(problem);
            },
            "expired-callback": () => {
              recaptchaToken = "";
              const problem = new Error("reCAPTCHA verification expired. Please submit again.");
              if (isQuestionDialogOpen()) showQuestionError(problem.message);
              settleQuestionCaptcha(problem);
            }
          });
          return recaptchaWidget;
        } catch (_) {
          throw new Error("Unable to initialize invisible reCAPTCHA. Confirm that the existing site key is registered as Invisible reCAPTCHA v2 for drnitinmohan.com.");
        }
      }).finally(() => { recaptchaLoading = null; });
      return recaptchaLoading;
    }

    async function executeQuestionRecaptcha(expectedAttempt) {
      /* The widget is normally rendered when the dialog opens. Bound the
         readiness wait as well as the token wait so the submit button can
         never remain in the Verifying state indefinitely. */
      let readinessTimeoutId;
      try {
        await Promise.race([
          ensureQuestionRecaptcha(),
          new Promise((_, reject) => {
            readinessTimeoutId = window.setTimeout(() => {
              reject(new Error("Google reCAPTCHA is taking too long to load. Please close and reopen the question form."));
            }, 15000);
          })
        ]);
      } finally {
        if (readinessTimeoutId) window.clearTimeout(readinessTimeoutId);
      }

      if (expectedAttempt !== submissionAttempt || !isQuestionDialogOpen()) {
        throw new DOMException("Question submission cancelled.", "AbortError");
      }
      if (!window.grecaptcha || recaptchaWidget === null || typeof window.grecaptcha.execute !== "function") {
        throw new Error("Invisible reCAPTCHA is not ready. Please close and reopen the question form.");
      }

      /* Do not reset immediately before execute. The booking form uses the
         same Google widget lifecycle: reset on open/after an attempt, then
         execute the already-rendered widget directly from the submit flow. */
      if (recaptchaPending) {
        settleQuestionCaptcha(new Error("A previous reCAPTCHA check was cancelled. Please try again."));
      }

      return new Promise((resolve, reject) => {
        const pending = {
          resolve,
          reject,
          attempt: expectedAttempt,
          timeoutId: null
        };
        pending.timeoutId = window.setTimeout(() => {
          if (recaptchaPending !== pending) return;
          recaptchaPending = null;
          reject(new Error("Google reCAPTCHA did not finish verification. Please try again, and complete any Google challenge that appears."));
        }, 25000);
        recaptchaPending = pending;

        if (expectedAttempt !== submissionAttempt || !isQuestionDialogOpen()) {
          settleQuestionCaptcha(new DOMException("Question submission cancelled.", "AbortError"));
          return;
        }
        try {
          /* loadRecaptchaApi resolves only after Google's ready callback has run;
             execute directly in the submit path to preserve the user gesture. */
          window.grecaptcha.execute(recaptchaWidget);
        } catch (_) {
          settleQuestionCaptcha(new Error("Unable to start invisible reCAPTCHA. Please try again."));
        }
      });
    }

    syncPreSubmissionDisclaimerControl();

    if (disclaimerSummary) {
      disclaimerSummary.addEventListener("click", event => {
        if (disclaimerLocked && disclaimer.open) {
          event.preventDefault();
          return;
        }
        if (!disclaimer.open) {
          disclaimerLocked = true;
          setSendQuestionAttention(true);
        }
      });
    }
    disclaimer.addEventListener("toggle", () => {
      if (disclaimer.open) {
        disclaimerLocked = true;
        syncPreSubmissionDisclaimerControl();
        setSendQuestionAttention(true);
        scrollQuestionDialogToActionOnce();
      } else if (disclaimerLocked) {
        disclaimer.open = true;
        syncPreSubmissionDisclaimerControl();
      }
      syncSubmitLabel();
    });
    syncSubmitLabel();

    /* Remove any draft saved by an older version. Form values are never
       persisted by the site; browser/keyboard autofill suggestions remain on. */
    try { sessionStorage.removeItem("kg_patient_question_draft_v3"); }
    catch (_) { /* Storage may be unavailable; the form still opens blank. */ }
    const QUESTION_CHARACTER_LIMIT = 250;
    questionInput.maxLength = QUESTION_CHARACTER_LIMIT;

    function updateQuestionCharacterCount() {
      if (questionInput.value.length > QUESTION_CHARACTER_LIMIT) {
        questionInput.value = questionInput.value.slice(0, QUESTION_CHARACTER_LIMIT);
      }
      const currentLength = questionInput.value.length;
      questionCount.textContent = `${currentLength}/${QUESTION_CHARACTER_LIMIT} characters`;
      questionCount.classList.toggle(
        "is-limit-reached",
        currentLength >= QUESTION_CHARACTER_LIMIT
      );
    }

    function finishCloseQuestionDialog() {
      questionBackdrop.hidden = true;
      body.classList.remove("kg-question-open");
      trigger.setAttribute("aria-expanded", "false");
      syncWhatsAppFloatForDialogs();
      if (lastOpener && lastOpener.isConnected) lastOpener.focus();
      lastOpener = null;
    }

    function closeQuestionDialog({ fromHistory = false } = {}) {
      if (!fromHistory) requestSiteDialogHistoryClose("patient-question");
      if (!isQuestionDialogOpen()) return;
      submissionAttempt += 1;
      if (activeRequestController) activeRequestController.abort();
      activeRequestController = null;
      settleQuestionCaptcha(new DOMException("Question submission cancelled.", "AbortError"));
      resetQuestionRecaptcha();
      if (isQuestionDialogOpen()) {
        try {
          if (typeof dialog.close === "function") dialog.close();
          else dialog.removeAttribute("open");
        } catch (_) {
          dialog.removeAttribute("open");
        }
      }
      dialog.removeAttribute("open");
      finishCloseQuestionDialog();
    }

    function openQuestionDialog(opener) {
      if (isQuestionDialogOpen()) return;
      lastOpener = opener || trigger;
      form.reset();
      questionValidationAttempted = false;
      questionRequiredFields.forEach(field => field.element.removeAttribute("aria-invalid"));
      contactInput.setCustomValidity("");
      updateQuestionCharacterCount();
      form.hidden = false;
      success.hidden = true;
      dialog.classList.remove("kg-question-submitted");
      showQuestionError("");
      submit.disabled = false;
      submitting = false;
      resetQuestionRecaptcha();
      syncSubmitLabel();
      questionBackdrop.hidden = false;
      body.classList.add("kg-question-open");
      if (typeof dialog.show === "function") {
        try { dialog.show(); }
        catch (_) { dialog.setAttribute("open", ""); }
      } else {
        dialog.setAttribute("open", "");
      }
      trigger.setAttribute("aria-expanded", "true");
      pushSiteDialogHistoryEntry("patient-question", closeQuestionDialog);
      syncWhatsAppFloatForDialogs();
      /* Load the invisible widget as soon as the dialog opens so its official
         Google badge is already visible while the visitor reviews the form. */
      ensureQuestionRecaptcha().catch(problem => {
        if (isQuestionDialogOpen()) showQuestionError(problem?.message || "Google reCAPTCHA could not be loaded. Please try again.");
      });
      ageInput.focus({ preventScroll: true });
    }

    trigger.addEventListener("click", () => openQuestionDialog(trigger));
    submit.addEventListener("click", () => {
      if (sendQuestionAttention) setSendQuestionAttention(false);
    });

    dialog.querySelectorAll("[data-close-patient-question]").forEach(button => {
      button.addEventListener("click", closeQuestionDialog);
    });
    questionBackdrop.addEventListener("click", () => {
      window.KGHaptics?.("tap");
      closeQuestionDialog();
    });

    dialog.addEventListener("click", event => {
      if (event.target === dialog) {
        window.KGHaptics?.("tap");
        closeQuestionDialog();
      }
    });

    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      if (hasVisibleCaptchaChallenge()) return;
      window.KGHaptics?.("toggle");
      closeQuestionDialog();
    });
    dialog.addEventListener("close", finishCloseQuestionDialog);

    document.addEventListener("keydown", event => {
      if (!isQuestionDialogOpen()) return;
      if (hasVisibleCaptchaChallenge()) return;
      if (event.key === "Escape") {
        event.preventDefault();
        window.KGHaptics?.("toggle");
        closeQuestionDialog();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(dialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter(element => element.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    });

    form.addEventListener("input", event => {
      if (event.target === contactInput) contactInput.setCustomValidity("");
      if (event.target.matches("#patient-question-age, #patient-question-message, #patient-question-name, #patient-question-contact")) {
        if (event.target.value.trim()) event.target.removeAttribute("aria-invalid");
        if (questionValidationAttempted) updateQuestionValidationFeedback();
        else showQuestionError("");
      } else {
        showQuestionError("");
      }
      updateQuestionCharacterCount();
      syncSubmitLabel();
    });

    /* Once validation has started, leaving a completed field guides the visitor
       to the next missing field. Do not auto-scroll while they are still typing. */
    form.addEventListener("change", event => {
      if (!questionValidationAttempted || !questionRequiredFields.some(field => field.element === event.target)) return;
      if (event.target.value.trim()) updateQuestionValidationFeedback({ scroll: true });
    });

    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (submitting) return;

      if (!disclaimer.open) {
        disclaimerLocked = true;
        disclaimer.open = true;
        syncPreSubmissionDisclaimerControl();
        setSendQuestionAttention(true);
        syncSubmitLabel();
        scrollQuestionDialogToActionOnce();
        return;
      }

      contactInput.setCustomValidity("");
      updateQuestionCharacterCount();
      questionValidationAttempted = true;
      const missingQuestionFields = updateQuestionValidationFeedback({ scroll: true });
      if (missingQuestionFields.length) return;

      const formEnvironmentError = getFormEnvironmentError();
      if (formEnvironmentError) {
        showQuestionError(formEnvironmentError);
        return;
      }

      submitting = true;
      const thisAttempt = ++submissionAttempt;
      submit.disabled = true;
      submit.textContent = "Verifying…";
      showQuestionError("");

      try {
        const token = await executeQuestionRecaptcha(thisAttempt);
        if (thisAttempt !== submissionAttempt || !isQuestionDialogOpen()) return;
        if (!token) throw new Error("Google reCAPTCHA did not return a verification token. Please try again.");

        submit.textContent = "Sending…";
        const requestController = new AbortController();
        activeRequestController = requestController;
        const requestTimeoutId = window.setTimeout(() => requestController.abort(), 15000);
        let response;
        let result;
        try {
          response = await fetch(SITE_CONFIG.contact.patientQuestionUrl, {
            method: "POST",
            mode: "cors",
            credentials: "omit",
            cache: "no-store",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            signal: requestController.signal,
            body: JSON.stringify({
              age: ageInput.value.trim(),
              question: questionInput.value.trim(),
              guardianName: nameInput.value.trim(),
              guardianContact: contactInput.value.trim(),
              website: honeypot.value,
              recaptchaToken: token
            })
          });
          result = await response.json().catch(() => null);
        } catch (requestError) {
          if (requestController.signal.aborted) {
            throw new Error("Sending your question took too long. Please check your connection and try again.");
          }
          throw requestError;
        } finally {
          window.clearTimeout(requestTimeoutId);
          if (activeRequestController === requestController) activeRequestController = null;
        }
        if (thisAttempt !== submissionAttempt || !isQuestionDialogOpen()) return;
        if (!response.ok || !result || result.success !== true) {
          throw new Error(result && typeof result.error === "string"
            ? result.error
            : "Question submission was not accepted. Please try again.");
        }

        form.reset();
        questionValidationAttempted = false;
        questionRequiredFields.forEach(field => field.element.removeAttribute("aria-invalid"));
        contactInput.setCustomValidity("");
        updateQuestionCharacterCount();
        form.hidden = true;
        success.hidden = false;
        dialog.classList.add("kg-question-submitted");
        success.focus({ preventScroll: true });
      } catch (problem) {
        if (thisAttempt === submissionAttempt && isQuestionDialogOpen() && problem?.name !== "AbortError") {
          showQuestionError(problem?.message || "Something went wrong while submitting your question. Please try again.");
          error.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
      } finally {
        resetQuestionRecaptcha();
        if (thisAttempt === submissionAttempt) {
          activeRequestController = null;
          submitting = false;
          submit.disabled = !success.hidden;
          syncSubmitLabel();
        }
      }
    });
  }
  /* ===== END BLOCK: PATIENT_QUESTION ===== */

  /* ===== BLOCK: NEWSLETTER ===== */
  function initNewsletter() {
    const section = document.getElementById("newsletter-section");
    const form = document.getElementById("kg-rb-newsletter-form");
    const status = document.getElementById("kg-rb-newsletter-status");
    if (!feature("newsletter")) { if (section) section.hidden = true; return; }
    if (section) section.hidden = false;
    if (!form) return;
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const email = new FormData(form).get("email");
      const subject = encodeURIComponent("Newsletter subscription request");
      const bodyText = encodeURIComponent("Please add this email address to the clinic newsletter list: " + email);
      if (status) status.textContent = "Your email app will open with a subscription request for you to review and send.";
      location.href = `mailto:${SITE_CONFIG.contact.email}?subject=${subject}&body=${bodyText}`;
    });
  }
  /* ===== END BLOCK: NEWSLETTER ===== */

  /* ===== BLOCK: SCROLL_PROGRESS ===== */
  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!feature("scrollProgress")) { if (bar) bar.hidden = true; return; }
    if (!bar) return;
    bar.hidden = false;
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - innerHeight;
      const progress = scrollable > 0 ? (scrollY / scrollable) * 100 : 0;
      bar.style.width = `${Math.max(0, Math.min(100, progress))}%`;
    };
    window.addEventListener("scroll", update, { passive:true });
    window.addEventListener("resize", update, { passive:true });
    update();
  }
  /* ===== END BLOCK: SCROLL_PROGRESS ===== */

  /* ===== BLOCK: MOTION ===== */
  function initMotion() {
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const disabled = SITE_CONFIG.features.animations === false || reduced;
    root.classList.toggle("no-motion", disabled);
    root.classList.toggle("kg-motion-enabled", !disabled);
    const standaloneVideos = [...document.querySelectorAll("[data-motion-video]")]
      .filter(video => !video.closest(".home-videos"));
    if (disabled) {
      document.querySelectorAll("[data-motion]").forEach(element => element.classList.add("motion-complete"));
      standaloneVideos.forEach(video => { video.pause(); video.preload = "none"; });
      return;
    }
    const targets = [...document.querySelectorAll("[data-motion]")];
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("motion-complete");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold:0.08 });
      targets.forEach(element => observer.observe(element));
      const videos = standaloneVideos;
      if (videos.length) {
        const videoObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            const video = entry.target;
            if (entry.isIntersecting && !document.hidden) video.play().catch(() => {});
            else video.pause();
          });
        }, { rootMargin:"0px 90px", threshold:0.15 });
        videos.forEach(video => videoObserver.observe(video));
        document.addEventListener("visibilitychange", () => { if (document.hidden) videos.forEach(video => video.pause()); });
      }
    } else {
      targets.forEach(element => element.classList.add("motion-complete"));
      standaloneVideos.forEach(video => { video.pause(); video.preload = "none"; });
    }
    const preference = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference && preference.addEventListener) preference.addEventListener("change", event => {
      if (event.matches) {
        root.classList.add("no-motion");
        standaloneVideos.forEach(video => { video.pause(); video.preload = "none"; });
        targets.forEach(element => element.classList.add("motion-complete"));
      }
    });
  }
  /* ===== END BLOCK: MOTION ===== */

  /* ===== BLOCK: SERVICE_WORKER ===== */
  function initServiceWorker() {
    if (!feature("offlineCache") || !("serviceWorker" in navigator)) return;
    const workerUrl = asset("service-worker.js");
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(workerUrl, { updateViaCache: "none" })
        .then(registration => registration.update().catch(() => {}))
        .catch(() => {});
    }, { once:true });
  }
  /* ===== END BLOCK: SERVICE_WORKER ===== */

  /* ===== BLOCK: HOMEPAGE-ONLY VIEW ANALYTICS ===== */
  function initSiteViewAnalytics() {
    const host = String(location.hostname || "").toLowerCase();
    const pagePath = String(location.pathname || "/");
    // The opt-in flag exists only in the root homepage HTML. Do not count www,
    // any subsite path, or the analytics/admin areas.
    if (window.__kgHomepageOnlyViewTracking !== true) return;
    if (host !== "drnitinmohan.com" || pagePath !== "/" || location.protocol !== "https:") return;

    const endpoint = "https://kidsgastro-booking-analytics.drnitinmohanpaedsgastro.workers.dev/api/v1/site-view";
    const deviceStorageKey = "kg_booking_analytics_device_v1";
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    let tabDeviceId = "";
    let recordedForCurrentPageShow = false;

    function makeUuid() {
      if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
      if (!window.crypto || typeof window.crypto.getRandomValues !== "function") throw new Error("Secure random generator unavailable");
      const bytes = window.crypto.getRandomValues(new Uint8Array(16));
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, value => value.toString(16).padStart(2, "0"));
      return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
    }

    function getBrowserId() {
      try {
        let id = localStorage.getItem(deviceStorageKey);
        if (!id || !uuidPattern.test(id)) {
          id = makeUuid();
          localStorage.setItem(deviceStorageKey, id);
        }
        return id;
      } catch (_) {
        try {
          let id = sessionStorage.getItem(deviceStorageKey);
          if (!id || !uuidPattern.test(id)) {
            id = makeUuid();
            sessionStorage.setItem(deviceStorageKey, id);
          }
          return id;
        } catch (_) {
          if (!tabDeviceId) tabDeviceId = makeUuid();
          return tabDeviceId;
        }
      }
    }

    function sendView() {
      if (recordedForCurrentPageShow || document.visibilityState !== "visible") return;
      let body;
      try {
        body = new Blob([JSON.stringify({ event_id: makeUuid(), device_id: getBrowserId() })], {
          type: "text/plain;charset=UTF-8"
        });
      } catch (_) {
        return;
      }
      recordedForCurrentPageShow = true;
      try {
        if (navigator.sendBeacon && navigator.sendBeacon(endpoint, body)) return;
      } catch (_) {
        // Use the non-blocking fetch fallback below.
      }
      try {
        fetch(endpoint, {
          method: "POST",
          mode: "cors",
          credentials: "omit",
          cache: "no-store",
          keepalive: true,
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body
        }).catch(() => {});
      } catch (_) {
        // Analytics must never interfere with site navigation or forms.
      }
    }

    window.addEventListener("pageshow", () => {
      recordedForCurrentPageShow = false;
      sendView();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") sendView();
    });
  }
  /* ===== END BLOCK: HOMEPAGE-ONLY VIEW ANALYTICS ===== */

  /* ===== BLOCK: BOOKING ANALYTICS ===== */
  function initBookingAnalyticsClickTracking() {
    /* Replace this URL after deploying the dedicated analytics Worker. */
    const endpoint = "https://kidsgastro-booking-analytics.drnitinmohanpaedsgastro.workers.dev/api/v1/click";
    const deviceStorageKey = "kg_booking_analytics_device_v1";
    let tabDeviceId = "";
    let lastContinueBookingClickAt = 0;
    const clickDeduplicationWindowMs = 1000;

    if (!endpoint.startsWith("https://") || endpoint.includes("REPLACE-WITH-YOUR-ANALYTICS-WORKER")) return;

    function makeUuid() {
      if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
      if (!window.crypto || typeof window.crypto.getRandomValues !== "function") throw new Error("Secure random generator unavailable");
      const bytes = window.crypto.getRandomValues(new Uint8Array(16));
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, value => value.toString(16).padStart(2, "0"));
      return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
    }

    function getBrowserId() {
      try {
        let id = localStorage.getItem(deviceStorageKey);
        if (!id) {
          id = makeUuid();
          localStorage.setItem(deviceStorageKey, id);
        }
        return id;
      } catch (_) {
        /* If persistent storage is unavailable, retain an ID for this tab only. */
        try {
          let id = sessionStorage.getItem(deviceStorageKey);
          if (!id) {
            id = makeUuid();
            sessionStorage.setItem(deviceStorageKey, id);
          }
          return id;
        } catch (_) {
          if (!tabDeviceId) tabDeviceId = makeUuid();
          return tabDeviceId;
        }
      }
    }

    function recordContinueBookingClick() {
      let body;
      try {
        const payload = JSON.stringify({ event_id: makeUuid(), device_id: getBrowserId() });
        body = new Blob([payload], { type: "text/plain;charset=UTF-8" });
      } catch (_) {
        // UUID, storage or Blob failures must never affect the booking form.
        return;
      }
      try {
        if (navigator.sendBeacon && navigator.sendBeacon(endpoint, body)) return;
      } catch (_) {
        /* Use the non-blocking fetch fallback below. */
      }
      try {
        fetch(endpoint, {
          method: "POST",
          mode: "cors",
          credentials: "omit",
          cache: "no-store",
          keepalive: true,
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body
        }).catch(() => {});
      } catch (_) {
        /* Analytics must never interrupt the booking process. */
      }
    }

    document.addEventListener("click", event => {
      if (!event.isTrusted) return;
      const button = event.target && event.target.closest
        ? event.target.closest("#booking-submit")
        : null;
      if (!button || button.disabled) return;
      const now = Date.now();
      if (now - lastContinueBookingClickAt < clickDeduplicationWindowMs) return;
      lastContinueBookingClickAt = now;
      recordContinueBookingClick();
    }, true);
  }
  /* ===== END BLOCK: BOOKING ANALYTICS ===== */

  /* ===== BLOCK: BOOTSTRAP ===== */
  const runStartupStep = (name, callback) => {
    try {
      callback();
    } catch (error) {
      console.error(`[KidsGastro] ${name} initialization failed:`, error);
    }
  };

  /* Mount only the essential shared shell before revealing the page. Remote
     fonts are non-blocking in index.html, and an optional feature failure can
     no longer leave the entire website hidden behind kg-site-pending. */
  runStartupStep("shared assets", ensureSharedAssets);
  runStartupStep("shared shell", ensureSharedShell);
  runStartupStep("header and footer", initHeaderFooter);
  runStartupStep("announcement", initAnnouncement);
  root.classList.remove("kg-site-pending");

  runStartupStep("header/footer haptics", initHeaderFooterHaptics);
  window.__kgSiteControlsReady = Promise.resolve()
    .then(() => initPersistentSiteControls())
    .catch(error => {
      console.error("[KidsGastro] Site settings could not be applied:", error);
      applyBookingAvailability(cachedSiteControls ? cachedSiteControls.bookingEnabled : true);
      return null;
    });

  runStartupStep("page routing", initPage);
  runStartupStep("canonical URLs", initCanonicalUrls);
  runStartupStep("brand links", initBrandLogoLinks);
  runStartupStep("navigation", initNav);
  runStartupStep("home content", initHomeContent);
  runStartupStep("booking halo", initBookHaloEcho);
  runStartupStep("hero typing", initHeroTyping);

  /* Keep the protected forms independent from one another and from optional
     site features. A failure in one initializer must not interrupt the rest. */
  runStartupStep("booking form", initBooking);
  runStartupStep("patient-question form", initPatientQuestion);
  runStartupStep("WhatsApp shortcut", initWhatsAppFloat);
  runStartupStep("photo of the month", initPhotoOfMonth);
  runStartupStep("video carousel", initVideoCarousel);
  runStartupStep("gallery lightbox", initGalleryLightbox);
  runStartupStep("footer sharing", initFooterShare);
  runStartupStep("back to top", initBackToTop);
  runStartupStep("newsletter", initNewsletter);
  runStartupStep("scroll progress", initScrollProgress);
  runStartupStep("motion", initMotion);
  runStartupStep("service worker", initServiceWorker);
  runStartupStep("main website view analytics", initSiteViewAnalytics);
  runStartupStep("booking analytics click tracking", initBookingAnalyticsClickTracking);
  ensureGoogleAnalytics();
  /* Homepage scheduled rules await the early settings request above. */
  /* ===== END BLOCK: BOOTSTRAP ===== */
})();
