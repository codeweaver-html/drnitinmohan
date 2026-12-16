/* Public configuration only. Never put Zoom secrets or clinic keys here. */
window.KG_TELECONSULTATION_CONFIG = Object.freeze({
  apiBase: "https://kidsgastro-teleconsultation.drnitinmohanpaedsgastro.workers.dev",
  zoomSdkVersion: "6.10.5"
});

(() => {
  "use strict";
  const VERSION = (window.KG_TELECONSULTATION_CONFIG || {}).zoomSdkVersion || "6.10.5";
  const CDN = `https://source.zoom.us/${VERSION}`;
  const SDK_CDN_ROOT = "https://source.zoom.us";
  const vendorFiles = [
    `${CDN}/lib/vendor/react.min.js`,
    `${CDN}/lib/vendor/react-dom.min.js`,
    `${CDN}/lib/vendor/redux.min.js`,
    `${CDN}/lib/vendor/redux-thunk.min.js`,
    `${CDN}/lib/vendor/react-redux.min.js`,
    `${CDN}/lib/vendor/lodash.min.js`
  ];
  let componentLoadPromise = null;
  let clientLoadPromise = null;
  let componentClient = null;
  let componentInitPromise = null;
  let clientInitPromise = null;
  let componentConnectionListenerAdded = false;
  let componentConnectionHandler = null;
  let clientConnectionListenerAdded = false;
  let clientConnectionHandler = null;

  function addScript(src) {
    return new Promise((resolve, reject) => {
      const existing = [...document.scripts].find(script => script.src === src);
      if (existing?.dataset.loaded === "true") return resolve();
      if (existing) {
        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", () => reject(new Error("Zoom resources could not be loaded.")), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.crossOrigin = "anonymous";
      script.onload = () => { script.dataset.loaded = "true"; resolve(); };
      script.onerror = () => { script.remove(); reject(new Error("Zoom resources could not be loaded. Check your internet connection or content blocker.")); };
      document.head.append(script);
    });
  }

  async function loadSdk(mode) {
    const isMobile = mode === "client";
    const existing = isMobile ? clientLoadPromise : componentLoadPromise;
    if (existing) return existing;
    const promise = (async () => {
      for (const src of vendorFiles) await addScript(src);
      await addScript(isMobile
        ? `${SDK_CDN_ROOT}/zoom-meeting-${VERSION}.min.js`
        : `${SDK_CDN_ROOT}/zoom-meeting-embedded-${VERSION}.min.js`);
      if (isMobile && !window.ZoomMtg) throw new Error("Zoom client-view SDK did not initialise.");
      if (!isMobile && !window.ZoomMtgEmbedded) throw new Error("Zoom component-view SDK did not initialise.");
    })();
    if (isMobile) clientLoadPromise = promise; else componentLoadPromise = promise;
    try { await promise; }
    catch (error) { if (isMobile) clientLoadPromise = null; else componentLoadPromise = null; throw error; }
  }

  function callbackPromise(register) {
    return new Promise((resolve, reject) => register(resolve, reject));
  }

  async function join(meetingData, root, options = {}) {
    if (!window.isSecureContext && location.hostname !== "localhost") {
      throw new Error("Camera and microphone access requires a secure HTTPS connection.");
    }
    if (!root) throw new Error("The video meeting area is not available. Reload and try again.");
    const isMobile = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const required = ["signature", "meetingNumber", "password", "userName"];
    for (const key of required) {
      if (meetingData[key] === undefined || meetingData[key] === null || String(meetingData[key]) === "") {
        throw new Error("The secure Zoom joining information is incomplete.");
      }
    }

    if (!isMobile) {
      await loadSdk("component");
      if (!componentClient) componentClient = window.ZoomMtgEmbedded.createClient();
      if (!componentInitPromise) {
        componentInitPromise = componentClient.init({ zoomAppRoot: root, language: "en-US", patchJsMedia: true, leaveOnPageUnload: true })
          .catch(error => { componentInitPromise = null; componentClient = null; throw error; });
      }
      await componentInitPromise;
      componentConnectionHandler = typeof options.onConnectionChange === "function" ? options.onConnectionChange : null;
      if (!componentConnectionListenerAdded && typeof componentClient.on === "function") {
        componentClient.on("connection-change", payload => {
          if (componentConnectionHandler) componentConnectionHandler(String(payload?.state || "Unknown"));
        });
        componentConnectionListenerAdded = true;
      }
      await componentClient.join({
        signature: meetingData.signature,
        meetingNumber: String(meetingData.meetingNumber),
        password: String(meetingData.password),
        userName: String(meetingData.userName),
        userEmail: String(meetingData.userEmail || "")
      });
      return {
        mode: "component",
        async leave() { componentConnectionHandler = null; return componentClient.leaveMeeting(); },
        async end() { componentConnectionHandler = null; return componentClient.endMeeting(); }
      };
    }

    await loadSdk("client");
    const ZoomMtg = window.ZoomMtg;
    if (!clientInitPromise) {
      ZoomMtg.setZoomJSLib(`${CDN}/lib`, "/av");
      ZoomMtg.preLoadWasm();
      ZoomMtg.prepareWebSDK();
      clientInitPromise = callbackPromise((resolve, reject) => {
        ZoomMtg.init({
          leaveUrl: options.leaveUrl || `${location.origin}/consultation.html?left=1`,
          patchJsMedia: true,
          disableRecord: true,
          disableInvite: true,
          screenShare: false,
          success: resolve,
          error: reject
        });
      }).catch(error => { clientInitPromise = null; throw error; });
    }
    await clientInitPromise;
    clientConnectionHandler = typeof options.onConnectionChange === "function" ? options.onConnectionChange : null;
    if (!clientConnectionListenerAdded && typeof ZoomMtg.inMeetingServiceListener === "function") {
      ZoomMtg.inMeetingServiceListener("onMeetingStatus", data => {
        if (!clientConnectionHandler) return;
        const status = Number(data?.status);
        const state = status === 2 ? "Connected" : status === 3 ? "Closed" : status === 4 ? "Reconnecting" : status === 1 ? "Connecting" : "Unknown";
        clientConnectionHandler(state);
      });
      clientConnectionListenerAdded = true;
    }
    await callbackPromise((resolve, reject) => {
      ZoomMtg.join({
        signature: meetingData.signature,
        meetingNumber: String(meetingData.meetingNumber),
        passWord: String(meetingData.password),
        userName: String(meetingData.userName),
        userEmail: String(meetingData.userEmail || ""),
        success: resolve,
        error: reject
      });
    });
    return {
      mode: "client",
      leave() { clientConnectionHandler = null; return callbackPromise((resolve, reject) => ZoomMtg.leaveMeeting({ success: resolve, error: reject })); },
      end() { clientConnectionHandler = null; return callbackPromise((resolve, reject) => ZoomMtg.endMeeting({ success: resolve, error: reject })); }
    };
  }

  window.KGZoomMeeting = Object.freeze({ join });
})();

if (document.body?.dataset.tcPage === "patient") {
  (() => {
    "use strict";
    const config = window.KG_TELECONSULTATION_CONFIG || {};
    const api = String(config.apiBase || "").replace(/\/$/, "");
    const SESSION_KEY = "kg_tc_patient_lobby_v2";
    const accessForm = document.getElementById("patient-access-form");
    const codeInput = document.getElementById("access-code");
    const enterButton = document.getElementById("enter-lobby-button");
    const statusBox = document.getElementById("patient-status");
    const joinPanel = document.getElementById("join-panel");
    const lobbyPanel = document.getElementById("patient-lobby");
    const roomState = document.getElementById("patient-room-state");
    const lobbyBadge = document.getElementById("lobby-badge");
    const appointmentTime = document.getElementById("patient-appointment-time");
    const joinButton = document.getElementById("join-zoom-button");
    const meetingShell = document.getElementById("patient-meeting-shell");
    const zoomStage = document.getElementById("patient-zoom-stage");
    const fallbackPanel = document.getElementById("whatsapp-fallback");
    const identityReminder = document.getElementById("identity-reminder");
    let patientSession = null;
    let zoomCall = null;
    let pollTimer = null;
    let polling = false;

    function setStatus(message, kind = "info") {
      statusBox.textContent = message;
      statusBox.dataset.kind = kind;
    }
    function setRoomState(message, kind = "info") {
      roomState.textContent = message;
      roomState.dataset.kind = kind;
    }
    function apiConfigured() {
      return /^https:\/\//i.test(api) && !api.includes("REPLACE-WITH-");
    }
    async function post(path, payload) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(api + path, {
          method: "POST",
          cache: "no-store",
          credentials: "omit",
          signal: controller.signal,
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success !== true) {
          const error = new Error(data.error || "The clinic service could not complete this request.");
          error.status = response.status;
          throw error;
        }
        return data;
      } catch (error) {
        if (error?.name === "AbortError") throw new Error("The clinic service did not respond in time. Please check your connection and try again.");
        throw error;
      } finally {
        clearTimeout(timer);
      }
    }
    function normalizedCode(value) {
      return String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    }
    function validCode(value) { return /^KG[A-Z2-7]{16}$/.test(normalizedCode(value)); }
    function formatCode(value) {
      const compact = normalizedCode(value);
      if (!/^KG[A-Z2-7]{16}$/.test(compact)) return value;
      const code = compact.slice(2);
      return `KG-${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8, 12)}-${code.slice(12, 16)}`;
    }
    function safeReadSession() {
      try {
        const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
        if (saved && typeof saved.consultationId === "string" &&
            /^[0-9a-f-]{36}$/i.test(saved.consultationId) &&
            typeof saved.accessToken === "string" && /^[A-Za-z0-9_-]{40,60}$/.test(saved.accessToken) &&
            Number(saved.expiresAt) > Date.now()) return saved;
      } catch (_) {}
      try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
      return null;
    }
    function canStoreSession() {
      try {
        const probe = SESSION_KEY + "_check";
        sessionStorage.setItem(probe, "1");
        sessionStorage.removeItem(probe);
        return true;
      } catch (_) {
        return false;
      }
    }
    function saveSession(value) {
      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(value)); }
      catch (_) { throw new Error("This browser could not keep the temporary lobby session. Please allow session storage or contact the clinic before entering the code."); }
      patientSession = value;
    }
    function clearSession() {
      patientSession = null;
      if (pollTimer) clearTimeout(pollTimer);
      pollTimer = null;
      try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
    }
    function showLobby(session) {
      patientSession = session;
      joinPanel.classList.add("kg-hidden");
      lobbyPanel.classList.remove("kg-hidden");
      meetingShell.classList.add("kg-hidden");
      joinButton.hidden = true;
      joinButton.disabled = false;
      joinButton.textContent = "Join video consultation";
      setRoomState("Your access code has been accepted. You are in the private lobby while the clinic checks your request.");
      lobbyBadge.textContent = "Waiting";
      lobbyBadge.className = "kg-pill kg-pill-pending";
      identityReminder.hidden = false;
      const expires = Number(session.expiresAt);
      if (Number.isFinite(expires)) {
        appointmentTime.textContent = "Private access expires: " + new Date(expires).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) + ".";
      }
    }
    function showAccessForm(message, kind = "info") {
      clearSession();
      if (zoomCall && typeof zoomCall.leave === "function") {
        Promise.resolve(zoomCall.leave()).catch(() => {});
      }
      zoomCall = null;
      meetingShell.classList.add("kg-hidden");
      zoomStage.hidden = true;
      fallbackPanel.hidden = true;
      document.getElementById("whatsapp-fallback-link").removeAttribute("href");
      joinButton.hidden = true;
      joinButton.disabled = false;
      joinButton.textContent = "Join video consultation";
      lobbyPanel.classList.add("kg-hidden");
      joinPanel.classList.remove("kg-hidden");
      setStatus(message, kind);
      codeInput.value = "";
      enterButton.disabled = false;
      enterButton.textContent = "Enter private lobby";
    }
    function showFallback(url) {
      if (typeof url !== "string" || !/^https:\/\/call\.whatsapp\.com\//i.test(url)) return;
      document.getElementById("whatsapp-fallback-link").href = url;
      fallbackPanel.hidden = false;
    }
    function schedulePoll(delay = 4000) {
      if (pollTimer) clearTimeout(pollTimer);
      if (!patientSession) return;
      pollTimer = setTimeout(refreshLobbyStatus, delay);
    }
    async function refreshLobbyStatus() {
      if (!patientSession || polling) return;
      polling = true;
      try {
        const result = await post("/api/patient/status", {
          consultationId: patientSession.consultationId,
          accessToken: patientSession.accessToken
        });
        if (result.state === "rejected") {
          showAccessForm("The clinic could not admit this request. The access code has been revoked. Please contact the clinic.", "error");
          return;
        }
        if (result.state === "admitted") {
          lobbyBadge.textContent = result.hostReady ? "Admitted" : "Admitted · doctor reconnecting";
          lobbyBadge.className = result.hostReady ? "kg-pill kg-pill-ready" : "kg-pill kg-pill-pending";
          identityReminder.hidden = true;
          if (result.hostReady) {
            setRoomState("The doctor has admitted you. You may now join the embedded video consultation.", "success");
            joinButton.hidden = false;
            showFallback(result.whatsappGuestUrl || "");
          } else {
            setRoomState("The doctor has admitted you and is reconnecting to the meeting. Please remain on this page.");
            joinButton.hidden = true;
          }
        } else {
          lobbyBadge.textContent = "Waiting";
          lobbyBadge.className = "kg-pill kg-pill-pending";
          identityReminder.hidden = false;
          joinButton.hidden = true;
          setRoomState("Your request is in the private lobby. The clinic will verify the guardian against its appointment details before admission.");
        }
      } catch (error) {
        if (error?.status === 403) {
          showAccessForm(error.message || "Your private lobby session has expired or been closed. Contact the clinic.", "error");
          return;
        }
        setRoomState("Checking your private lobby status. Keep this page open; the clinic will be notified when the service is available again.");
      } finally {
        polling = false;
        if (patientSession) schedulePoll(4000);
      }
    }

    codeInput.addEventListener("blur", () => {
      if (validCode(codeInput.value)) codeInput.value = formatCode(codeInput.value);
    });

    accessForm.addEventListener("submit", async event => {
      event.preventDefault();
      if (!apiConfigured()) return setStatus("The consultation service is not configured. Contact the clinic administrator.", "error");
      const accessCode = normalizedCode(codeInput.value);
      if (!validCode(accessCode)) return setStatus("Enter the complete 80-bit access code supplied by the clinic.", "error");
      if (!canStoreSession()) return setStatus("This browser is blocking temporary session storage. Enable it before entering your one-time code, or contact the clinic.", "error");
      if (!document.getElementById("guardian-confirm").checked || !document.getElementById("privacy-confirm").checked) {
        return setStatus("Please confirm guardian authority and the privacy information.", "error");
      }
      enterButton.disabled = true;
      enterButton.textContent = "Checking access code…";
      setStatus("Checking the appointment code and opening your private lobby…");
      try {
        const result = await post("/api/patient/enter", {
          accessCode: formatCode(accessCode),
          guardianConsent: true,
          privacyConsent: true
        });
        const session = {
          consultationId: result.consultationId,
          accessToken: result.accessToken,
          expiresAt: Date.parse(result.expiresAt)
        };
        saveSession(session);
        codeInput.value = "";
        document.getElementById("guardian-confirm").checked = false;
        document.getElementById("privacy-confirm").checked = false;
        showLobby(session);
        setStatus("");
        refreshLobbyStatus();
      } catch (error) {
        setStatus(error.message || "Unable to enter the private lobby. Contact the clinic.", "error");
        enterButton.disabled = false;
        enterButton.textContent = "Enter private lobby";
      }
    });

    joinButton.addEventListener("click", async () => {
      if (!patientSession) return setRoomState("Your lobby session has expired. Contact the clinic for a new code.", "error");
      if (zoomCall) return setRoomState("You are already connected or joining the consultation.");
      joinButton.disabled = true;
      joinButton.textContent = "Connecting to Zoom…";
      setRoomState("Preparing the embedded Zoom meeting. Your browser may ask for camera and microphone permission.");
      try {
        const meetingData = await post("/api/patient/join", {
          consultationId: patientSession.consultationId,
          accessToken: patientSession.accessToken
        });
        zoomStage.hidden = false;
        meetingShell.classList.remove("kg-hidden");
        zoomCall = await window.KGZoomMeeting.join(
          meetingData,
          document.getElementById("patient-zoom-root"),
          { leaveUrl: `${location.origin}/consultation.html?left=1` }
        );
        setRoomState("You are connected to the KidsGastro consultation. The doctor is available in the meeting.", "success");
        joinButton.hidden = true;
      } catch (error) {
        zoomStage.hidden = true;
        setRoomState("The embedded Zoom call could not connect. You may use the clinic-provided WhatsApp fallback or contact the clinic.", "error");
        joinButton.disabled = false;
        joinButton.textContent = "Try Zoom again";
        if (!fallbackPanel.hidden) fallbackPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });

    const restoredSession = safeReadSession();
    if (restoredSession) {
      showLobby(restoredSession);
      refreshLobbyStatus();
    }

    document.getElementById("exit-lobby-button").addEventListener("click", () => {
      if (!confirm("Exit this waiting room and clear this browser session? The one-time access code cannot be reused.")) return;
      showAccessForm("You have exited the waiting room. Contact the clinic if you need to re-enter.", "info");
    });

  window.addEventListener("pagehide", () => {
      if (pollTimer) clearTimeout(pollTimer);
      pollTimer = null;
      patientSession = null;
    });
  })();
}

if (document.body?.dataset.tcPage === "doctor") {
  (() => {
    "use strict";
    const config = window.KG_TELECONSULTATION_CONFIG || {};
    const api = String(config.apiBase || "").replace(/\/$/, "");
    const form = document.getElementById("doctor-create-form");
    const keyInput = document.getElementById("clinic-key");
    const createButton = document.getElementById("create-button");
    const statusBox = document.getElementById("doctor-status");
    const appointmentsList = document.getElementById("appointments-list");
    const dashboardSummary = document.getElementById("dashboard-summary");
    const refreshButton = document.getElementById("refresh-dashboard");
    const meetingShell = document.getElementById("doctor-meeting-shell");
    const activeCount = document.getElementById("active-count");
    const waitingCount = document.getElementById("waiting-count");
    const admittedCount = document.getElementById("admitted-count");
    const filterSelect = document.getElementById("appointment-filter");
    const lockButton = document.getElementById("lock-console");
    const leaveMeetingButton = document.getElementById("doctor-leave-meeting");
    const appointments = new Map();
    let clinicKey = "";
    let zoomCall = null;
    let zoomConsultationId = "";
    let pollTimer = null;
    let heartbeatTimer = null;
    let heartbeatBusy = false;

    function status(message, kind = "info") {
      statusBox.textContent = message;
      statusBox.dataset.kind = kind;
    }
    function apiReady() {
      return /^https:\/\//i.test(api) && !api.includes("REPLACE-WITH-");
    }
    function validClinicKey(value) { return /^[a-f0-9]{64}$/i.test(value); }
    function currentClinicKey() {
      const value = keyInput.value.trim();
      if (validClinicKey(value)) clinicKey = value;
      return clinicKey;
    }
    async function post(path, payload = {}) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const headers = { "Content-Type": "application/json", "Accept": "application/json" };
        if (clinicKey) headers["X-Clinic-Key"] = clinicKey;
        const response = await fetch(api + path, {
          method: "POST",
          cache: "no-store",
          credentials: "omit",
          signal: controller.signal,
          headers,
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success !== true) {
          const error = new Error(data.error || "The clinic service could not complete this action.");
          error.status = response.status;
          throw error;
        }
        return data;
      } catch (error) {
        if (error?.name === "AbortError") throw new Error("The clinic service did not respond in time. Check the consultation status before retrying.");
        throw error;
      } finally {
        clearTimeout(timer);
      }
    }
    function localDate(value) {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return "Time unavailable";
      return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
    }
    // Access codes are deliberately kept in memory only. They are not written to
    // sessionStorage/localStorage; after a reload an unused code can be replaced.
    function element(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined && text !== null) node.textContent = text;
      return node;
    }
    function actionButton(text, action, consultationId, className = "kg-button kg-button-small") {
      const button = element("button", className, text);
      button.type = "button";
      button.dataset.action = action;
      button.dataset.id = consultationId;
      return button;
    }
    function addAction(container, text, action, id, className, disabled = false) {
      const button = actionButton(text, action, id, className);
      button.disabled = disabled;
      container.append(button);
      return button;
    }
    function stateLabel(item) {
      if (item.flowVersion !== 2) return "Legacy invitation";
      if (item.patientState === "waiting") return "Waiting for guardian";
      if (item.patientState === "admitted") return "Guardian admitted";
      if (item.patientState === "rejected") return "Rejected";
      return item.inviteUsed ? "Code used" : "Waiting for code entry";
    }
    function renderAppointment(item) {
      const card = element("article", "kg-appointment-card");
      const heading = element("div", "kg-appointment-head");
      const headingText = element("div", "kg-appointment-heading");
      headingText.append(
        element("h3", "", "Consultation"),
        element("p", "kg-appointment-time", localDate(item.startsAt))
      );
      const state = element("span", `kg-pill ${item.patientState === "waiting" ? "kg-pill-waiting" : item.patientState === "admitted" ? "kg-pill-ready" : "kg-pill-pending"}`, stateLabel(item));
      heading.append(headingText, state);
      card.append(heading);

      if (item.flowVersion !== 2) {
        card.append(element("div", "kg-legacy-note", "This appointment was created with the previous email-OTP flow. It cannot accept access codes. End it here and create a new appointment using the private-lobby flow."));
      } else {
        const codePanel = element("div", "kg-code-readout");
        codePanel.append(element("span", "kg-code-caption", "ACCESS CODE · SHARE PRIVATELY"));
        if (item.accessCode) {
          codePanel.append(element("code", "kg-code-value", item.accessCode));
          const note = element("small", "kg-help", "Send only to the booked guardian using a contact number already known to the clinic.");
          codePanel.append(note);
        } else if (!item.inviteUsed) {
          codePanel.append(element("p", "kg-note", "Code not available in this tab. Generate a new one; the previous code will stop working."));
          addAction(codePanel, "Generate replacement code", "rotate-code", item.consultationId, "kg-button kg-button-secondary kg-button-small");
        } else {
          codePanel.append(element("p", "kg-note", item.patientState === "admitted"
            ? "Guardian admitted. This code cannot be reused."
            : "Code used or unavailable. You can issue a replacement if the guardian has not been admitted."));
          if (item.patientState !== "admitted") {
            addAction(codePanel, "Generate replacement code", "rotate-code", item.consultationId, "kg-button kg-button-secondary kg-button-small");
          }
        }
        card.append(codePanel);

        const details = element("div", "kg-appointment-details");
        details.append(
          element("span", "", `Valid until ${localDate(item.expiresAt)}`),
          element("span", "", item.hostReady ? "Doctor connection active" : "Doctor connection not active")
        );
        card.append(details);

        if (item.patientState === "waiting") {
          const waiting = element("div", "kg-waiting-request");
          waiting.append(
            element("strong", "", "Guardian waiting in lobby"),
            element("p", "", `Waiting since ${localDate(item.waitingAt)}. Verify identity against the clinic appointment record before admitting.`)
          );
          const controls = element("div", "kg-wait-actions");
          addAction(controls, "Admit guardian", "admit", item.consultationId, "kg-button kg-button-small", !item.hostReady);
          addAction(controls, "Reject", "reject", item.consultationId, "kg-button kg-button-danger kg-button-small");
          waiting.append(controls);
          if (!item.hostReady) waiting.append(element("small", "kg-help", "Connect to this Zoom meeting as doctor before admitting the guardian."));
          card.append(waiting);
        } else if (item.patientState === "admitted") {
          card.append(element("div", "kg-admitted-note", "Guardian admitted. They can now join while your Zoom connection remains active."));
        } else if (item.patientState === "rejected") {
          card.append(element("div", "kg-rejected-note", "Request rejected. This access code has been revoked."));
        } else if (item.inviteUsed) {
          card.append(element("div", "kg-legacy-note", "This code has been redeemed, but no active waiting request is shown. Check with the clinic before ending this appointment."));
        } else {
          card.append(element("div", "kg-empty-state kg-empty-state-compact", "No guardian waiting yet. Share the code with the booked guardian."));
        }

        const controls = element("div", "kg-appointment-actions");
        if (item.accessCode) {
          addAction(controls, "Copy code", "copy-code", item.consultationId, "kg-button kg-button-secondary kg-button-small");
          addAction(controls, "Copy guardian message", "copy-message", item.consultationId, "kg-button kg-button-secondary kg-button-small");
        }
        addAction(controls, "Open guardian portal", "open-lobby", item.consultationId, "kg-button kg-button-secondary kg-button-small");
        addAction(controls, zoomConsultationId === item.consultationId ? "Doctor connected" : "Join as doctor", "join", item.consultationId, "kg-button kg-button-small", Boolean(zoomCall && zoomConsultationId !== item.consultationId));
        card.append(controls);
      }

      const footer = element("div", "kg-appointment-footer");
      addAction(footer, "End appointment", "end", item.consultationId, "kg-button kg-button-danger kg-button-small");
      card.append(footer);
      return card;
    }
    function renderDashboard() {
      const items = [...appointments.values()].sort((a, b) => Date.parse(a.startsAt || 0) - Date.parse(b.startsAt || 0));
      const waiting = items.filter(item => item.patientState === "waiting").length;
      const admitted = items.filter(item => item.patientState === "admitted").length;
      activeCount.textContent = String(items.length);
      waitingCount.textContent = String(waiting);
      admittedCount.textContent = String(admitted);
      dashboardSummary.textContent = items.length
        ? `${items.length} active · ${waiting} waiting · ${admitted} admitted.`
        : "No active appointments.";

      const filter = filterSelect.value;
      const visible = items.filter(item => {
        if (filter === "waiting") return item.patientState === "waiting";
        if (filter === "admitted") return item.patientState === "admitted";
        if (filter === "pending") return item.patientState !== "waiting" && item.patientState !== "admitted";
        return true;
      });

      if (!visible.length) {
        const message = !items.length
          ? "No active appointments. Create one above."
          : "No appointments match this filter.";
        appointmentsList.replaceChildren(element("div", "kg-empty-state", message));
        return;
      }
      const fragment = document.createDocumentFragment();
      visible.forEach(item => fragment.append(renderAppointment(item)));
      appointmentsList.replaceChildren(fragment);
    }
    function stopPolling() {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = null;
    }
    function startPolling() {
      if (pollTimer) return;
      pollTimer = setInterval(() => refreshDashboard(true), 5000);
    }
    async function refreshDashboard(silent = false) {
      if (!apiReady()) {
        if (!silent) status("The consultation service is not configured. Contact the clinic administrator.", "error");
        return;
      }
      if (!validClinicKey(currentClinicKey())) {
        if (!silent) status("Enter the 64-character clinic access key, then refresh the dashboard.", "error");
        stopPolling();
        return;
      }
      refreshButton.disabled = true;
      try {
        const result = await post("/api/clinic.htmllist", {});
        const receivedIds = new Set();
        (result.consultations || []).forEach(row => {
          receivedIds.add(row.consultationId);
          const previous = appointments.get(row.consultationId) || {};
          appointments.set(row.consultationId, { ...previous, ...row });
        });
        for (const id of [...appointments.keys()]) {
          if (!receivedIds.has(id)) {
            if (zoomConsultationId === id) {
              if (zoomCall && typeof zoomCall.end === "function") await zoomCall.end().catch(() => {});
              zoomCall = null;
              zoomConsultationId = "";
              stopHostHeartbeat();
              meetingShell.classList.add("kg-hidden");
            }
            appointments.delete(id);
          }
        }
        renderDashboard();
        if (!silent) status("Appointments refreshed.", "success");
        startPolling();
      } catch (error) {
        if (!silent) status(error.message || "Unable to refresh the clinic dashboard.", "error");
      } finally {
        refreshButton.disabled = false;
      }
    }
    function stopHostHeartbeat() {
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      heartbeatTimer = null;
      heartbeatBusy = false;
    }
    function startHostHeartbeat(consultationId) {
      stopHostHeartbeat();
      heartbeatTimer = setInterval(async () => {
        if (heartbeatBusy || zoomConsultationId !== consultationId || !zoomCall) return;
        heartbeatBusy = true;
        try {
          await post("/api/clinic.htmlhost-ready", { consultationId });
        } catch (_) {
          const item = appointments.get(consultationId);
          if (item) item.hostReady = false;
          renderDashboard();
        } finally {
          heartbeatBusy = false;
        }
      }, 15000);
    }

    function handleHostConnectionChange(consultationId, state) {
      if (zoomConsultationId !== consultationId || !zoomCall) return;
      const item = appointments.get(consultationId);
      if (state === "Connected") {
        if (item?.hostReady) return;
        post("/api/clinic.htmlhost-ready", { consultationId, connected: true }).then(() => {
          if (zoomConsultationId !== consultationId || !zoomCall) return;
          if (item) item.hostReady = true;
          startHostHeartbeat(consultationId);
          renderDashboard();
        }).catch(() => {
          stopHostHeartbeat();
          if (item) item.hostReady = false;
          renderDashboard();
        });
        return;
      }
      stopHostHeartbeat();
      if (item) item.hostReady = false;
      post("/api/clinic.htmlhost-ready", { consultationId, connected: false }).catch(() => {});
      if (state === "Closed") {
        zoomCall = null;
        zoomConsultationId = "";
        meetingShell.classList.add("kg-hidden");
      }
      renderDashboard();
    }

    // Default appointment time is local, rounded up to the next five minutes.
    const startInput = document.getElementById("starts-at");
    const now = new Date();
    now.setMinutes(Math.ceil(now.getMinutes() / 5) * 5, 0, 0);
    const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    startInput.value = localDateTime;

    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!apiReady()) return status("Enter your deployed teleconsultation Worker URL in teleconsultation.js first.", "error");
      clinicKey = keyInput.value.trim();
      if (!validClinicKey(clinicKey)) return status("Enter the 64-character clinic access key configured in Cloudflare.", "error");
      const meetingNumber = document.getElementById("zoom-meeting-number").value.replace(/\s+/g, "");
      const passcode = document.getElementById("zoom-passcode").value.trim();
      const localStart = startInput.value;
      const startsAt = localStart ? new Date(localStart).toISOString() : "";
      const durationMinutes = Number(document.getElementById("duration").value);
      const whatsappGuestLink = document.getElementById("whatsapp-url").value.trim();
      if (!/^[0-9]{9,11}$/.test(meetingNumber)) return status("Enter the 9–11 digit Zoom meeting ID from the scheduled meeting.", "error");
      if (!/^[A-Za-z0-9@*._-]{1,10}$/.test(passcode)) return status("Enter the Zoom passcode (up to 10 permitted characters).", "error");
      if (!startsAt || Number.isNaN(Date.parse(startsAt))) return status("Choose the appointment start date and time.", "error");
      if (!document.getElementById("meeting-confirm").checked) return status("Confirm the Zoom meeting and security settings.", "error");
      if (whatsappGuestLink) {
        try { const url = new URL(whatsappGuestLink); if (url.protocol !== "https:" || url.hostname !== "call.whatsapp.com") throw new Error(); }
        catch (_) { return status("Use the HTTPS guest-call link created by WhatsApp (call.whatsapp.com), or leave it blank.", "error"); }
      }
      createButton.disabled = true;
      createButton.textContent = "Generating access code…";
      status("Creating the appointment and generating a one-time private code…");
      try {
        const result = await post("/api/clinic.htmlcreate", {
          meetingNumber,
          passcode,
          startsAt,
          durationMinutes,
          whatsappGuestLink
        });
        appointments.set(result.consultationId, {
          consultationId: result.consultationId,
          accessCode: result.accessCode,
          startsAt: result.startsAt,
          endsAt: result.endsAt,
          expiresAt: result.expiresAt,
          flowVersion: 2,
          inviteUsed: false,
          patientState: "none",
          hostReady: false
        });
        renderDashboard();
        document.getElementById("zoom-passcode").value = "";
        document.getElementById("whatsapp-url").value = "";
        document.getElementById("meeting-confirm").checked = false;
        status("Appointment created. Copy the access code and share it privately with the booked guardian.", "success");
        await refreshDashboard(true);
        document.getElementById("appointments-panel").scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (error) {
        status(error.message || "Unable to create the consultation. Check Worker configuration.", "error");
      } finally {
        createButton.disabled = false;
        createButton.textContent = "Generate private access code";
      }
    });

    refreshButton.addEventListener("click", () => refreshDashboard(false));
    filterSelect.addEventListener("change", renderDashboard);

    lockButton.addEventListener("click", () => {
      if (zoomCall) {
        status("Leave the live Zoom meeting before locking the clinic console. This avoids interrupting an active consultation unexpectedly.", "error");
        return;
      }
      stopPolling();
      clinicKey = "";
      keyInput.value = "";
      appointments.clear();
      renderDashboard();
      status("Clinic console locked. Re-enter the clinic access key to load appointments.", "success");
    });

    leaveMeetingButton.addEventListener("click", async () => {
      if (!zoomCall || !zoomConsultationId) return;
      const consultationId = zoomConsultationId;
      leaveMeetingButton.disabled = true;
      try {
        await zoomCall.leave();
        await post("/api/clinic.htmlhost-ready", { consultationId, connected: false }).catch(() => {});
        const item = appointments.get(consultationId);
        if (item) item.hostReady = false;
        stopHostHeartbeat();
        zoomCall = null;
        zoomConsultationId = "";
        meetingShell.classList.add("kg-hidden");
        renderDashboard();
        status("You left Zoom. The appointment remains active; rejoin before admitting a guardian.", "info");
      } catch (error) {
        status(error.message || "Unable to leave the Zoom meeting cleanly.", "error");
      } finally {
        leaveMeetingButton.disabled = false;
      }
    });

    keyInput.addEventListener("change", () => {
      if (validClinicKey(keyInput.value.trim())) {
        clinicKey = keyInput.value.trim();
        refreshDashboard(true);
      }
    });

    appointmentsList.addEventListener("click", async event => {
      const button = event.target.closest("button[data-action]");
      if (!button || button.disabled) return;
      const action = button.dataset.action;
      const consultationId = button.dataset.id;
      const item = appointments.get(consultationId);
      if (!item) return;
      if (!validClinicKey(currentClinicKey())) return status("Enter the clinic access key before using dashboard controls.", "error");
      if (action === "copy-code") {
        if (!item.accessCode) return status("The access code is unavailable in this tab. Generate a replacement if it has not been used.", "error");
        try {
          await navigator.clipboard.writeText(item.accessCode);
          status("Access code copied. Share it only with the intended guardian.", "success");
        } catch (_) { status("Clipboard access was blocked. Select and copy the code from the appointment card.", "error"); }
        return;
      }
      if (action === "copy-message") {
        if (!item.accessCode) return status("The access code is no longer available in this tab. Generate a replacement first.", "error");
        const message = `KidsGastro video consultation\nOpen the guardian portal: ${location.origin}/consultation.html\nEnter this one-time access code: ${item.accessCode}\nPlease share this code only with the booked parent or guardian.`;
        try {
          await navigator.clipboard.writeText(message);
          status("Guardian instructions copied. Send them only to the booked guardian.", "success");
        } catch (_) { status("Clipboard access was blocked. Copy the code and portal link separately.", "error"); }
        return;
      }
      if (action === "open-lobby") {
        window.open(`${location.origin}/consultation.html`, "_blank", "noopener,noreferrer");
        return;
      }
      button.disabled = true;
      try {
        if (action === "rotate-code") {
          const result = await post("/api/clinic.htmlrotate-code", { consultationId });
          item.accessCode = result.accessCode;
            status("A replacement access code was generated. The previous code is now invalid.", "success");
        } else if (action === "join") {
          if (zoomCall && zoomConsultationId !== consultationId) throw new Error("End the currently connected consultation before joining another Zoom meeting in this clinic console.");
          if (zoomCall && zoomConsultationId === consultationId) return status("The doctor is already connected to this Zoom meeting.");
          status("Requesting a short-lived Zoom host signature…");
          const meetingData = await post("/api/clinic.htmljoin", { consultationId });
          meetingShell.classList.remove("kg-hidden");
          meetingShell.scrollIntoView({ behavior: "smooth", block: "start" });
          zoomCall = await window.KGZoomMeeting.join(
            meetingData,
            document.getElementById("doctor-zoom-root"),
            {
              leaveUrl: `${location.origin}/clinic.html?left=1`,
              onConnectionChange: state => handleHostConnectionChange(consultationId, state)
            }
          );
          zoomConsultationId = consultationId;
          try {
            await post("/api/clinic.htmlhost-ready", { consultationId });
          } catch (error) {
            if (zoomCall && typeof zoomCall.leave === "function") await zoomCall.leave().catch(() => {});
            zoomCall = null;
            zoomConsultationId = "";
            meetingShell.classList.add("kg-hidden");
            item.hostReady = false;
            throw new Error(`Zoom opened, but the clinic could not register the live host connection: ${error.message || "Worker request failed"}. Reconnect and try again.`);
          }
          item.hostReady = true;
          startHostHeartbeat(consultationId);
          status("You are connected to Zoom. Verify the guardian using the clinic's existing appointment details before admitting them.", "success");
        } else if (action === "admit") {
          if (!item.hostReady) throw new Error("Connect to the Zoom meeting as doctor before admitting the guardian.");
          await post("/api/clinic.htmladmit", { consultationId });
          status("Guardian admitted. The patient page can now join the embedded Zoom meeting.", "success");
        } else if (action === "reject") {
          if (!confirm("Reject this waiting request and revoke its access code? The guardian will need a new consultation code.")) return;
          await post("/api/clinic.htmlreject", { consultationId });
          item.accessCode = "";
          status("The waiting request was rejected and its access code revoked.", "success");
        } else if (action === "end") {
          if (!confirm("End this consultation and revoke the access code and patient session? Also verify that the Zoom meeting ends.")) return;
          await post("/api/clinic.htmlend", { consultationId });
          if (zoomConsultationId === consultationId && zoomCall && typeof zoomCall.end === "function") {
            try { await zoomCall.end(); } catch (_) { status("Access has been revoked. Please verify in Zoom that the live meeting has ended.", "error"); }
            zoomCall = null;
            zoomConsultationId = "";
            stopHostHeartbeat();
            meetingShell.classList.add("kg-hidden");
          }
          appointments.delete(consultationId);
            status("Consultation closed. The access code and patient session have been revoked.", "success");
        }
        await refreshDashboard(true);
      } catch (error) {
        status(error.message || "The clinic action could not be completed.", "error");
      } finally {
        if (button.isConnected) button.disabled = false;
      }
    });

    renderDashboard();
    try { sessionStorage.removeItem("kg_tc_doctor_appointments_v2"); } catch (_) {}
    window.addEventListener("pagehide", () => {
      stopPolling();
      stopHostHeartbeat();
      clinicKey = "";
      keyInput.value = "";
      appointments.clear();
      appointmentsList.replaceChildren(element("div", "kg-empty-state", "Clinic console closed."));
    });
  })();
}
