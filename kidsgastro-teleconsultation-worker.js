/**
 * KidsGastro Private Consultation Lobby — Cloudflare Worker.
 * Appointment-specific 80-bit access code -> one browser session -> doctor admission -> Zoom.
 * No email/SMS OTP provider or email binding is used.
 */
const ALLOWED_ORIGINS = new Set(["https://drnitinmohan.com", "https://www.drnitinmohan.com"]);
const API = "/api";
const SIGNATURE_TTL_SECONDS = 30 * 60; // Zoom requires at least 30 minutes.
const PRIVACY_NOTICE_VERSION = "2026-12-17-private-lobby-v1";
const METADATA_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const PATIENT_EARLY_ENTRY_MS = 15 * 60 * 1000;
const HOST_HEARTBEAT_TTL_MS = 45 * 1000;
const ACCESS_CODE_ATTEMPT_LIMIT = 5;
const ACCESS_CODE_LOCKOUT_MS = 10 * 60 * 1000;
const BASE_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store, max-age=0, must-revalidate",
  "Pragma": "no-cache",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Vary": "Origin"
};

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { ...BASE_HEADERS, ...headers } });
}
function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, X-Clinic-Key",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
async function readJson(request, maxBytes = 8192) {
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > maxBytes) throw new Error("Request body is too large.");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) throw new Error("Request body is too large.");
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
    return data;
  } catch (_) { throw new Error("Request body must be valid JSON."); }
}
function base64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromBase64(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}
function randomToken(byteLength = 32) { return base64Url(crypto.getRandomValues(new Uint8Array(byteLength))); }
function randomAccessCode() {
  // 10 uniformly random bytes = 80 bits. RFC 4648 Base32 uses A-Z and 2-7.
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  let bits = 0;
  let value = 0;
  let encoded = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      encoded += alphabet[(value >>> bits) & 31];
    }
    value &= (1 << bits) - 1;
  }
  return encoded;
}
function normalizeAccessCode(value) {
  const code = typeof value === "string" ? value.toUpperCase() : "";
  return /^[A-Z2-7]{16}$/.test(code) ? code : "";
}
async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}
async function hmacHex(secret, value) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return [...new Uint8Array(signature)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}
function constantTimeEqual(left, right) {
  const a = new TextEncoder().encode(String(left || ""));
  const b = new TextEncoder().encode(String(right || ""));
  let mismatch = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) mismatch |= (a[i] || 0) ^ (b[i] || 0);
  return mismatch === 0;
}
function encryptionKey(env) {
  if (!env.TELECONSULT_ENCRYPTION_KEY) throw new Error("The private data encryption key is not configured.");
  const raw = fromBase64(env.TELECONSULT_ENCRYPTION_KEY);
  if (raw.length !== 32) throw new Error("The private data encryption key must decode to 32 bytes.");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function encryptText(value, env) {
  const key = await encryptionKey(env);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(value));
  return base64Url(iv) + "." + base64Url(new Uint8Array(cipher));
}
async function decryptText(value, env) {
  if (!value) return "";
  const [ivText, cipherText] = String(value).split(".");
  if (!ivText || !cipherText) throw new Error("Encrypted field is malformed.");
  const key = await encryptionKey(env);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(ivText) }, key, fromBase64(cipherText));
  return new TextDecoder().decode(plain);
}
function requireDatabase(env) {
  if (!env.TELECONSULT_DB || typeof env.TELECONSULT_DB.prepare !== "function") {
    throw new Error("The teleconsultation D1 binding is not configured.");
  }
}
function hashKey(env) {
  // TELECONSULT_HASH_KEY is the current name. OTP_PEPPER is accepted as a
  // compatibility alias so an existing deployment can reuse its current
  // secret during cutover without creating a second value.
  const key = typeof env.TELECONSULT_HASH_KEY === "string" && env.TELECONSULT_HASH_KEY.length
    ? env.TELECONSULT_HASH_KEY
    : env.OTP_PEPPER;
  if (typeof key !== "string" || key.length < 32) {
    throw new Error("Set TELECONSULT_HASH_KEY (or retain the existing OTP_PEPPER) to at least 32 random characters.");
  }
  return key;
}
function requireHashKey(env) {
  requireDatabase(env);
  hashKey(env);
}
function requireAdminSecurity(env) {
  requireHashKey(env);
  if (typeof env.TELECONSULT_ADMIN_KEY !== "string" || !/^[a-f0-9]{64}$/i.test(env.TELECONSULT_ADMIN_KEY)) {
    throw new Error("TELECONSULT_ADMIN_KEY must be 64 hexadecimal characters.");
  }
}
function requirePrivateDataKey(env) {
  if (typeof env.TELECONSULT_ENCRYPTION_KEY !== "string") throw new Error("TELECONSULT_ENCRYPTION_KEY is missing.");
  try { if (fromBase64(env.TELECONSULT_ENCRYPTION_KEY).length !== 32) throw new Error(); }
  catch (_) { throw new Error("TELECONSULT_ENCRYPTION_KEY must be Base64 for exactly 32 random bytes."); }
}
function requireZoomCredentials(env) {
  if (typeof env.ZOOM_MEETING_SDK_CLIENT_ID !== "string" || !env.ZOOM_MEETING_SDK_CLIENT_ID ||
      typeof env.ZOOM_MEETING_SDK_CLIENT_SECRET !== "string" || !env.ZOOM_MEETING_SDK_CLIENT_SECRET) {
    throw new Error("Zoom Meeting SDK credentials are not configured.");
  }
}
function clinicKeyMatches(request, env) {
  return constantTimeEqual(request.headers.get("X-Clinic-Key") || "", env.TELECONSULT_ADMIN_KEY || "");
}
function requestIp(request) { return request.headers.get("CF-Connecting-IP") || "unknown"; }
async function rateLimit(env, request, purpose, limit, windowMs, subject = "", includeIp = true) {
  const fingerprint = await hmacHex(
    hashKey(env),
    purpose + "|" + (includeIp ? requestIp(request) : "global") + "|" + subject
  );
  const now = Date.now();
  const row = await env.TELECONSULT_DB.prepare(`
    INSERT INTO teleconsultation_rate_limits (key_hash, window_start, hits) VALUES (?, ?, 1)
    ON CONFLICT(key_hash) DO UPDATE SET
      hits = CASE WHEN teleconsultation_rate_limits.window_start + ? <= ? THEN 1 ELSE teleconsultation_rate_limits.hits + 1 END,
      window_start = CASE WHEN teleconsultation_rate_limits.window_start + ? <= ? THEN excluded.window_start ELSE teleconsultation_rate_limits.window_start END
    RETURNING hits
  `).bind(fingerprint, now, windowMs, now, windowMs, now).first();
  return Number(row?.hits || 0) <= limit;
}
async function accessCodeHash(normalizedCode, env) {
  return hmacHex(hashKey(env), "patient-access-code|" + normalizedCode);
}
async function patientSessionHash(consultationId, accessToken, env) {
  return hmacHex(hashKey(env), consultationId + "|patient-session|" + accessToken);
}
function allowedJoinTime(row, now) {
  return Number(row.starts_at) - PATIENT_EARLY_ENTRY_MS <= now && Number(row.expires_at) > now;
}
function hostIsReady(row, now) {
  return Number(row.host_ready_at || 0) > now - HOST_HEARTBEAT_TTL_MS;
}
async function decryptMeeting(row, env) {
  return {
    meetingNumber: await decryptText(row.zoom_meeting_cipher, env),
    password: await decryptText(row.zoom_passcode_cipher, env)
  };
}
async function createZoomSignature(meetingNumber, role, env) {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const exp = nowSeconds + SIGNATURE_TTL_SECONDS;
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    appKey: env.ZOOM_MEETING_SDK_CLIENT_ID,
    mn: String(meetingNumber),
    role,
    iat: nowSeconds,
    exp,
    tokenExp: exp
  };
  const unsigned = base64Url(new TextEncoder().encode(JSON.stringify(header))) + "." + base64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.ZOOM_MEETING_SDK_CLIENT_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(unsigned));
  return unsigned + "." + base64Url(new Uint8Array(signature));
}
async function createJoinPayload(row, role, displayName, env) {
  const zoom = await decryptMeeting(row, env);
  const signature = await createZoomSignature(zoom.meetingNumber, role, env);
  return {
    success: true,
    signature,
    meetingNumber: zoom.meetingNumber,
    password: zoom.password,
    userName: displayName,
    userEmail: ""
  };
}


function requireZoomApiCredentials(env) {
  const required = ["ZOOM_S2S_ACCOUNT_ID", "ZOOM_S2S_CLIENT_ID", "ZOOM_S2S_CLIENT_SECRET"];
  for (const key of required) {
    if (typeof env[key] !== "string" || !env[key].trim()) {
      throw new Error("Zoom Server-to-Server OAuth is not configured.");
    }
  }
}

async function getZoomScheduledMeeting(meetingNumber, env) {
  requireZoomApiCredentials(env);
  const basic = btoa(`${env.ZOOM_S2S_CLIENT_ID}:${env.ZOOM_S2S_CLIENT_SECRET}`);
  const tokenUrl = new URL("https://zoom.us/oauth/token");
  tokenUrl.searchParams.set("grant_type", "account_credentials");
  tokenUrl.searchParams.set("account_id", env.ZOOM_S2S_ACCOUNT_ID);
  const tokenResponse = await fetch(tokenUrl.toString(), {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" }
  });
  if (!tokenResponse.ok) throw new Error("Zoom authorisation failed. Check the Server-to-Server OAuth app and its meeting-read permission.");
  const tokenData = await tokenResponse.json();
  if (!tokenData.access_token) throw new Error("Zoom did not return an API access token.");
  const meetingResponse = await fetch(`https://api.zoom.us/v2/meetings/${encodeURIComponent(meetingNumber)}`, {
    headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: "application/json" }
  });
  if (!meetingResponse.ok) {
    if (meetingResponse.status === 404) throw new Error("Zoom could not find this meeting in the connected clinic account.");
    if (meetingResponse.status === 401 || meetingResponse.status === 403) throw new Error("Zoom denied access. Check that the meeting belongs to the connected account and the app has meeting-read permission.");
    throw new Error("Zoom could not return the meeting details. Try again or check the Zoom app configuration.");
  }
  const meeting = await meetingResponse.json();
  const startsAt = Date.parse(String(meeting.start_time || ""));
  const duration = Number(meeting.duration);
  const passcode = typeof meeting.password === "string" ? meeting.password : "";
  if (!Number.isFinite(startsAt)) throw new Error("This appears to be an instant or unscheduled meeting. Use a scheduled meeting with a start time.");
  if (!Number.isInteger(duration) || duration < 1 || duration > 1440) throw new Error("The meeting service did not return a valid scheduled duration.");
  if (!/^[A-Za-z0-9@*._-]{1,10}$/.test(passcode)) throw new Error("This meeting does not have a supported passcode. Set a meeting passcode and try again.");
  return { startsAt, duration, passcode };
}

async function clinicCreateFromZoom(request, env) {
  requireAdminSecurity(env);
  requirePrivateDataKey(env);
  requireZoomCredentials(env);
  requireZoomApiCredentials(env);
  if (!(await rateLimit(env, request, "clinic-create-zoom", 15, 10 * 60 * 1000))) {
    return json({ success: false, error: "Too many clinic-console attempts. Wait a few minutes and try again." }, 429);
  }
  if (!clinicKeyMatches(request, env)) return json({ success: false, error: "Master code was not accepted." }, 403);
  const body = await readJson(request, 4096);
  const meetingNumber = typeof body.meetingNumber === "string" ? body.meetingNumber.replace(/\s+/g, "") : "";
  const passcode = typeof body.passcode === "string" ? body.passcode.trim() : "";
  const whatsappLink = typeof body.whatsappGuestLink === "string" ? body.whatsappGuestLink.trim() : "";
  if (!/^[0-9]{9,13}$/.test(meetingNumber)) return json({ success: false, error: "Enter the scheduled meeting ID." }, 400);
  if (!/^[A-Za-z0-9@*._-]{1,10}$/.test(passcode)) return json({ success: false, error: "Enter the meeting passcode (1–10 permitted characters)." }, 400);
  if (whatsappLink) {
    try { const parsed = new URL(whatsappLink); if (parsed.protocol !== "https:" || parsed.hostname !== "call.whatsapp.com") throw new Error(); }
    catch (_) { return json({ success: false, error: "The WhatsApp fallback must be an HTTPS call.whatsapp.com guest-call link." }, 400); }
  }
  const zoomMeeting = await getZoomScheduledMeeting(meetingNumber, env);
  if (passcode !== zoomMeeting.passcode) {
    return json({ success: false, error: "The passcode does not match the passcode set for this scheduled meeting. Check it and try again." }, 400);
  }
  const now = Date.now();
  if (zoomMeeting.startsAt < now - 15 * 60 * 1000 || zoomMeeting.startsAt > now + 30 * 24 * 60 * 60 * 1000) {
    return json({ success: false, error: "The meeting must be scheduled between 15 minutes ago and 30 days from now." }, 400);
  }
  const startsAt = zoomMeeting.startsAt;
  const endsAt = startsAt + zoomMeeting.duration * 60 * 1000;
  const expiresAt = endsAt + 5 * 60 * 1000;
  const consultationId = crypto.randomUUID();
  const accessCode = randomAccessCode();
  const normalizedCode = normalizeAccessCode(accessCode);
  const inviteHash = await accessCodeHash(normalizedCode, env);
  const meetingHash = await hmacHex(hashKey(env), "zoom-meeting|" + meetingNumber);
  const meetingCipher = await encryptText(meetingNumber, env);
  const passcodeCipher = await encryptText(passcode, env);
  const whatsappCipher = whatsappLink ? await encryptText(whatsappLink, env) : null;
  try {
    await env.TELECONSULT_DB.prepare(`
      INSERT INTO teleconsultations
      (id, zoom_meeting_hash, zoom_meeting_cipher, zoom_passcode_cipher, invite_hash,
       guardian_email_hash, guardian_email_cipher, whatsapp_link_cipher, status,
       starts_at, ends_at, expires_at, created_at, invite_used, flow_version)
      VALUES (?, ?, ?, ?, ?, '', '', ?, 'active', ?, ?, ?, ?, 0, 2)
    `).bind(consultationId, meetingHash, meetingCipher, passcodeCipher, inviteHash,
      whatsappCipher, startsAt, endsAt, expiresAt, now).run();
  } catch (_) {
    return json({ success: false, error: "This meeting ID is already assigned to an active or retained appointment. Schedule a new meeting for this consultation." }, 409);
  }
  return json({
    success: true,
    consultationId,
    accessCode,
    startsAt: new Date(startsAt).toISOString(),
    endsAt: new Date(endsAt).toISOString(),
    expiresAt: new Date(expiresAt).toISOString(),
    durationMinutes: zoomMeeting.duration
  });
}

async function clinicCreate(request, env) {
  requireAdminSecurity(env);
  requirePrivateDataKey(env);
  requireZoomCredentials(env);
  if (!(await rateLimit(env, request, "clinic-create", 15, 10 * 60 * 1000))) {
    return json({ success: false, error: "Too many clinic-console attempts. Wait a few minutes and try again." }, 429);
  }
  if (!clinicKeyMatches(request, env)) return json({ success: false, error: "Master code was not accepted." }, 403);
  const body = await readJson(request, 4096);
  const meetingNumber = typeof body.meetingNumber === "string" ? body.meetingNumber.replace(/\s+/g, "") : "";
  const passcode = typeof body.passcode === "string" ? body.passcode.trim() : "";
  const startsAt = Date.parse(String(body.startsAt || ""));
  const duration = Number(body.durationMinutes);
  const whatsappLink = typeof body.whatsappGuestLink === "string" ? body.whatsappGuestLink.trim() : "";
  if (!/^[0-9]{9,11}$/.test(meetingNumber)) return json({ success: false, error: "Enter the meeting ID shown in the scheduled meeting." }, 400);
  if (!/^[A-Za-z0-9@*._-]{1,10}$/.test(passcode)) return json({ success: false, error: "Enter the Zoom meeting passcode (up to 10 permitted characters)." }, 400);
  if (![20, 30, 40].includes(duration)) return json({ success: false, error: "Choose a 20, 30 or 40-minute appointment window." }, 400);
  const now = Date.now();
  if (!Number.isFinite(startsAt) || startsAt < now - 15 * 60 * 1000 || startsAt > now + 30 * 24 * 60 * 60 * 1000) {
    return json({ success: false, error: "Choose an appointment start time between 15 minutes ago and 30 days from now." }, 400);
  }
  if (whatsappLink) {
    try { const parsed = new URL(whatsappLink); if (parsed.protocol !== "https:" || parsed.hostname !== "call.whatsapp.com") throw new Error(); }
    catch (_) { return json({ success: false, error: "The WhatsApp fallback must be an HTTPS call.whatsapp.com guest-call link." }, 400); }
  }
  const endsAt = startsAt + duration * 60 * 1000;
  const expiresAt = endsAt + 5 * 60 * 1000;
  const consultationId = crypto.randomUUID();
  const accessCode = randomAccessCode();
  const normalizedCode = normalizeAccessCode(accessCode);
  const inviteHash = await accessCodeHash(normalizedCode, env);
  const meetingHash = await hmacHex(hashKey(env), "zoom-meeting|" + meetingNumber);
  const meetingCipher = await encryptText(meetingNumber, env);
  const passcodeCipher = await encryptText(passcode, env);
  const whatsappCipher = whatsappLink ? await encryptText(whatsappLink, env) : null;
  try {
    await env.TELECONSULT_DB.prepare(`
      INSERT INTO teleconsultations
      (id, zoom_meeting_hash, zoom_meeting_cipher, zoom_passcode_cipher, invite_hash,
       guardian_email_hash, guardian_email_cipher, whatsapp_link_cipher, status,
       starts_at, ends_at, expires_at, created_at, invite_used, flow_version)
      VALUES (?, ?, ?, ?, ?, '', '', ?, 'active', ?, ?, ?, ?, 0, 2)
    `).bind(consultationId, meetingHash, meetingCipher, passcodeCipher, inviteHash,
      whatsappCipher, startsAt, endsAt, expiresAt, now).run();
  } catch (_) {
    return json({ success: false, error: "This meeting ID is already assigned to an active or retained appointment. Schedule a new meeting for this consultation." }, 409);
  }
  return json({
    success: true,
    consultationId,
    accessCode,
    startsAt: new Date(startsAt).toISOString(),
    endsAt: new Date(endsAt).toISOString(),
    expiresAt: new Date(expiresAt).toISOString()
  });
}

async function clinicList(request, env) {
  requireAdminSecurity(env);
  // The dashboard polls every five seconds; allow a little headroom for manual refreshes.
  if (!(await rateLimit(env, request, "clinic-list", 240, 10 * 60 * 1000))) return json({ success: false, error: "Please wait before refreshing the clinic dashboard again." }, 429);
  if (!clinicKeyMatches(request, env)) return json({ success: false, error: "Master code was not accepted." }, 403);
  const now = Date.now();
  const result = await env.TELECONSULT_DB.prepare(`
    SELECT id, starts_at, ends_at, expires_at, status, created_at, invite_used,
      patient_waiting_at, patient_admitted_at, patient_rejected_at,
      patient_session_expires_at, host_ready_at, flow_version
    FROM teleconsultations
    WHERE status = 'active' AND expires_at > ?
    ORDER BY starts_at ASC, created_at ASC
    LIMIT 100
  `).bind(now).all();
  const consultations = (result.results || []).map(row => {
    let patientState = "none";
    if (Number(row.patient_rejected_at || 0) > 0) patientState = "rejected";
    else if (Number(row.patient_admitted_at || 0) > 0) patientState = "admitted";
    else if (Number(row.patient_waiting_at || 0) > 0 && Number(row.patient_session_expires_at || 0) > now) patientState = "waiting";
    return {
      consultationId: row.id,
      startsAt: new Date(Number(row.starts_at)).toISOString(),
      endsAt: new Date(Number(row.ends_at)).toISOString(),
      expiresAt: new Date(Number(row.expires_at)).toISOString(),
      createdAt: new Date(Number(row.created_at)).toISOString(),
      inviteUsed: Number(row.invite_used) === 1,
      patientState,
      waitingAt: row.patient_waiting_at ? new Date(Number(row.patient_waiting_at)).toISOString() : null,
      admittedAt: row.patient_admitted_at ? new Date(Number(row.patient_admitted_at)).toISOString() : null,
      rejectedAt: row.patient_rejected_at ? new Date(Number(row.patient_rejected_at)).toISOString() : null,
      hostReady: hostIsReady(row, now),
      hostReadyAt: row.host_ready_at ? new Date(Number(row.host_ready_at)).toISOString() : null,
      flowVersion: Number(row.flow_version || 1)
    };
  });
  return json({ success: true, consultations, checkedAt: new Date(now).toISOString() });
}

async function clinicRotateCode(request, env) {
  requireAdminSecurity(env);
  if (!(await rateLimit(env, request, "clinic-rotate-code", 20, 10 * 60 * 1000))) return json({ success: false, error: "Too many code-generation attempts. Wait and try again." }, 429);
  if (!clinicKeyMatches(request, env)) return json({ success: false, error: "Master code was not accepted." }, 403);
  const body = await readJson(request, 1024);
  const consultationId = typeof body.consultationId === "string" ? body.consultationId : "";
  if (!/^[0-9a-f-]{36}$/i.test(consultationId)) return json({ success: false, error: "Invalid consultation reference." }, 400);
  const row = await env.TELECONSULT_DB.prepare(`SELECT id, status, expires_at, invite_used, patient_admitted_at, flow_version FROM teleconsultations WHERE id = ? LIMIT 1`).bind(consultationId).first();
  const now = Date.now();
  if (!row || row.status !== "active" || Number(row.expires_at) <= now || Number(row.flow_version) !== 2) {
    return json({ success: false, error: "This consultation is not eligible for a replacement access code." }, 404);
  }
  if (Number(row.patient_admitted_at || 0) > 0) {
    return json({ success: false, error: "The guardian has already been admitted. End this consultation before creating another session." }, 409);
  }
  const accessCode = randomAccessCode();
  const inviteHash = await accessCodeHash(normalizeAccessCode(accessCode), env);
  const updated = await env.TELECONSULT_DB.prepare(`
    UPDATE teleconsultations SET invite_hash = ?, invite_used = 0,
      patient_session_hash = NULL, patient_session_expires_at = NULL,
      patient_waiting_at = NULL, patient_admitted_at = NULL, patient_rejected_at = NULL
    WHERE id = ? AND status = 'active' AND flow_version = 2
      AND patient_admitted_at IS NULL AND expires_at > ?
  `).bind(inviteHash, consultationId, now).run();
  if (!updated.meta || Number(updated.meta.changes) !== 1) return json({ success: false, error: "The appointment code could not be replaced because the consultation was admitted or closed." }, 409);
  return json({ success: true, accessCode, note: "The previous code and any unadmitted browser session have been revoked." });
}

async function patientEnter(request, env) {
  requireHashKey(env);
  if (!(await rateLimit(env, request, "patient-code-entry-ip", ACCESS_CODE_ATTEMPT_LIMIT, ACCESS_CODE_LOCKOUT_MS))) {
    return json({ success: false, error: "Too many attempts. Access is temporarily locked for 10 minutes. Contact the clinic if you need help." }, 429);
  }
  const body = await readJson(request, 2048);
  if (body.guardianConsent !== true || body.privacyConsent !== true) {
    return json({ success: false, error: "Please confirm guardian authority and the privacy information." }, 400);
  }
  const normalizedCode = normalizeAccessCode(body.accessCode);
  if (!normalizedCode) return json({ success: false, error: "The appointment code is invalid, expired, already used or not yet available. Check it with the clinic." }, 403);
  const inviteHash = await accessCodeHash(normalizedCode, env);
  const row = await env.TELECONSULT_DB.prepare(`
    SELECT id, status, starts_at, expires_at, invite_used, flow_version
    FROM teleconsultations WHERE invite_hash = ? LIMIT 1
  `).bind(inviteHash).first();
  const now = Date.now();
  if (!row || row.status !== "active" || Number(row.flow_version) !== 2 || Number(row.invite_used) !== 0 ||
      Number(row.expires_at) <= now || Number(row.starts_at) - PATIENT_EARLY_ENTRY_MS > now) {
    return json({ success: false, error: "The appointment code is invalid, expired, already used or not yet available. Check it with the clinic." }, 403);
  }
  const accessToken = randomToken(32);
  const sessionHash = await patientSessionHash(row.id, accessToken, env);
  const updated = await env.TELECONSULT_DB.prepare(`
    UPDATE teleconsultations SET invite_used = 1, patient_session_hash = ?, patient_session_expires_at = ?,
      patient_waiting_at = ?, patient_admitted_at = NULL, patient_rejected_at = NULL,
      guardian_consent_at = ?, privacy_notice_version = ?
    WHERE id = ? AND status = 'active' AND flow_version = 2 AND invite_used = 0
      AND expires_at > ? AND starts_at - ? <= ?
  `).bind(sessionHash, Number(row.expires_at), now, now, PRIVACY_NOTICE_VERSION,
    row.id, now, PATIENT_EARLY_ENTRY_MS, now).run();
  if (!updated.meta || Number(updated.meta.changes) !== 1) {
    return json({ success: false, error: "This code has already been used or the consultation is no longer available." }, 409);
  }
  return json({
    success: true,
    consultationId: row.id,
    accessToken,
    expiresAt: new Date(Number(row.expires_at)).toISOString(),
    state: "waiting"
  });
}

async function loadPatientSession(consultationId, accessToken, env) {
  if (!/^[0-9a-f-]{36}$/i.test(consultationId) || !/^[A-Za-z0-9_-]{40,60}$/.test(accessToken)) return null;
  const row = await env.TELECONSULT_DB.prepare(`
    SELECT id, status, starts_at, ends_at, expires_at, patient_session_hash,
      patient_session_expires_at, patient_waiting_at, patient_admitted_at,
      patient_rejected_at, host_ready_at, whatsapp_link_cipher,
      zoom_meeting_cipher, zoom_passcode_cipher, flow_version
    FROM teleconsultations WHERE id = ? LIMIT 1
  `).bind(consultationId).first();
  const now = Date.now();
  if (!row || row.status !== "active" || Number(row.flow_version) !== 2 ||
      Number(row.expires_at) <= now || Number(row.patient_session_expires_at) <= now) return null;
  const expectedHash = await patientSessionHash(consultationId, accessToken, env);
  if (!constantTimeEqual(row.patient_session_hash, expectedHash)) return null;
  return row;
}

async function patientStatus(request, env) {
  requireHashKey(env);
  if (!(await rateLimit(env, request, "patient-status", 180, 10 * 60 * 1000))) return json({ success: false, error: "Please wait a moment before checking the lobby again." }, 429);
  const body = await readJson(request, 2048);
  const consultationId = typeof body.consultationId === "string" ? body.consultationId : "";
  const accessToken = typeof body.accessToken === "string" ? body.accessToken : "";
  const row = await loadPatientSession(consultationId, accessToken, env);
  if (!row) return json({ success: false, error: "Your lobby session has expired or been closed. Contact the clinic for a new code." }, 403);
  const now = Date.now();
  let state = "waiting";
  if (Number(row.patient_rejected_at || 0) > 0) state = "rejected";
  else if (Number(row.patient_admitted_at || 0) > 0) state = "admitted";
  const hostReady = hostIsReady(row, now);
  let whatsappGuestUrl = "";
  if (state === "admitted" && row.whatsapp_link_cipher) {
    try { whatsappGuestUrl = await decryptText(row.whatsapp_link_cipher, env); }
    catch (_) { /* The primary Zoom consultation remains available. */ }
  }
  return json({
    success: true,
    state,
    hostReady,
    startsAt: new Date(Number(row.starts_at)).toISOString(),
    expiresAt: new Date(Number(row.expires_at)).toISOString(),
    whatsappGuestUrl
  });
}

async function patientJoin(request, env) {
  requireHashKey(env);
  requirePrivateDataKey(env);
  requireZoomCredentials(env);
  if (!(await rateLimit(env, request, "patient-join-ip", 12, 10 * 60 * 1000))) {
    return json({ success: false, error: "Too many join attempts. Wait a few minutes and try again." }, 429);
  }
  const body = await readJson(request, 2048);
  const consultationId = typeof body.consultationId === "string" ? body.consultationId : "";
  const accessToken = typeof body.accessToken === "string" ? body.accessToken : "";
  const row = await loadPatientSession(consultationId, accessToken, env);
  const now = Date.now();
  if (!row || Number(row.patient_rejected_at || 0) > 0) {
    return json({ success: false, error: "Your private lobby session is no longer active. Contact the clinic." }, 403);
  }
  if (!row.patient_admitted_at) return json({ success: false, error: "You are still in the private lobby. The doctor must admit you first." }, 403);
  if (!hostIsReady(row, now)) return json({ success: false, error: "The doctor is reconnecting. Please wait in the lobby and try again." }, 409);
  if (!allowedJoinTime(row, now)) return json({ success: false, error: "The consultation joining window has ended." }, 403);
  if (!(await rateLimit(env, request, "patient-signature", 10, 10 * 60 * 1000, consultationId))) {
    return json({ success: false, error: "Too many reconnect attempts. Wait a moment and try again." }, 429);
  }
  return json(await createJoinPayload(row, 0, "Parent / Guardian", env));
}

async function clinicJoin(request, env) {
  requireAdminSecurity(env);
  requirePrivateDataKey(env);
  requireZoomCredentials(env);
  if (!(await rateLimit(env, request, "clinic-join-ip", 20, 10 * 60 * 1000))) return json({ success: false, error: "Too many clinic-console attempts. Wait and try again." }, 429);
  if (!clinicKeyMatches(request, env)) return json({ success: false, error: "Master code was not accepted." }, 403);
  const body = await readJson(request, 1024);
  const consultationId = typeof body.consultationId === "string" ? body.consultationId : "";
  if (!/^[0-9a-f-]{36}$/i.test(consultationId)) return json({ success: false, error: "Invalid consultation reference." }, 400);
  const row = await env.TELECONSULT_DB.prepare(`
    SELECT id, zoom_meeting_cipher, zoom_passcode_cipher, status, starts_at, expires_at, flow_version
    FROM teleconsultations WHERE id = ? LIMIT 1
  `).bind(consultationId).first();
  const now = Date.now();
  if (!row || row.status !== "active" || Number(row.flow_version) !== 2 || Number(row.expires_at) <= now) {
    return json({ success: false, error: "This is not an active private-lobby consultation." }, 404);
  }
  if (!allowedJoinTime(row, now)) return json({ success: false, error: "The doctor joining window has not opened yet or has ended." }, 403);
  return json(await createJoinPayload(row, 1, "Dr. Nitin Mohan", env));
}

async function clinicHostReady(request, env) {
  requireAdminSecurity(env);
  if (!(await rateLimit(env, request, "clinic-host-heartbeat", 80, 10 * 60 * 1000))) return json({ success: false, error: "The clinic host heartbeat is being rate limited. Reconnect to the video call and refresh the dashboard." }, 429);
  if (!clinicKeyMatches(request, env)) return json({ success: false, error: "Master code was not accepted." }, 403);
  const body = await readJson(request, 1024);
  const consultationId = typeof body.consultationId === "string" ? body.consultationId : "";
  if (!/^[0-9a-f-]{36}$/i.test(consultationId)) return json({ success: false, error: "Invalid consultation reference." }, 400);
  const now = Date.now();
  const row = await env.TELECONSULT_DB.prepare(`
    SELECT id, starts_at, expires_at, status, flow_version
    FROM teleconsultations WHERE id = ? LIMIT 1
  `).bind(consultationId).first();
  if (!row || row.status !== "active" || Number(row.flow_version) !== 2 || Number(row.expires_at) <= now || !allowedJoinTime(row, now)) {
    return json({ success: false, error: "This consultation is not active or outside its joining window." }, 404);
  }
  if (body.connected === false) {
    await env.TELECONSULT_DB.prepare(`UPDATE teleconsultations SET host_ready_at = NULL WHERE id = ? AND status = 'active' AND expires_at > ?`).bind(consultationId, now).run();
    return json({ success: true, hostReady: false });
  }
  await env.TELECONSULT_DB.prepare(`UPDATE teleconsultations SET host_ready_at = ? WHERE id = ? AND status = 'active' AND expires_at > ?`).bind(now, consultationId, now).run();
  return json({ success: true, hostReady: true, hostReadyUntil: new Date(now + HOST_HEARTBEAT_TTL_MS).toISOString() });
}

async function clinicAdmit(request, env) {
  requireAdminSecurity(env);
  if (!(await rateLimit(env, request, "clinic-admit", 60, 10 * 60 * 1000))) return json({ success: false, error: "Too many clinic actions. Wait and try again." }, 429);
  if (!clinicKeyMatches(request, env)) return json({ success: false, error: "Master code was not accepted." }, 403);
  const body = await readJson(request, 1024);
  const consultationId = typeof body.consultationId === "string" ? body.consultationId : "";
  if (!/^[0-9a-f-]{36}$/i.test(consultationId)) return json({ success: false, error: "Invalid consultation reference." }, 400);
  const now = Date.now();
  const result = await env.TELECONSULT_DB.prepare(`
    UPDATE teleconsultations SET patient_admitted_at = ?, guardian_verified_at = ?
    WHERE id = ? AND status = 'active' AND flow_version = 2 AND expires_at > ?
      AND patient_waiting_at IS NOT NULL AND patient_session_hash IS NOT NULL
      AND patient_session_expires_at > ? AND patient_admitted_at IS NULL
      AND patient_rejected_at IS NULL AND host_ready_at > ?
  `).bind(now, now, consultationId, now, now, now - HOST_HEARTBEAT_TTL_MS).run();
  if (!result.meta || Number(result.meta.changes) !== 1) {
    return json({ success: false, error: "The guardian is not waiting, the session has expired, or the doctor is not currently connected to the video call. Refresh the dashboard and try again." }, 409);
  }
  return json({ success: true, admittedAt: new Date(now).toISOString() });
}

async function clinicReject(request, env) {
  requireAdminSecurity(env);
  if (!(await rateLimit(env, request, "clinic-reject", 60, 10 * 60 * 1000))) return json({ success: false, error: "Too many clinic actions. Wait and try again." }, 429);
  if (!clinicKeyMatches(request, env)) return json({ success: false, error: "Master code was not accepted." }, 403);
  const body = await readJson(request, 1024);
  const consultationId = typeof body.consultationId === "string" ? body.consultationId : "";
  if (!/^[0-9a-f-]{36}$/i.test(consultationId)) return json({ success: false, error: "Invalid consultation reference." }, 400);
  const now = Date.now();
  const result = await env.TELECONSULT_DB.prepare(`
    UPDATE teleconsultations SET patient_rejected_at = ?, invite_hash = NULL
    WHERE id = ? AND status = 'active' AND flow_version = 2 AND expires_at > ?
      AND patient_waiting_at IS NOT NULL AND patient_session_hash IS NOT NULL
      AND patient_session_expires_at > ? AND patient_admitted_at IS NULL AND patient_rejected_at IS NULL
  `).bind(now, consultationId, now, now).run();
  if (!result.meta || Number(result.meta.changes) !== 1) {
    return json({ success: false, error: "There is no pending request to reject, or the request has already been admitted or closed." }, 409);
  }
  return json({ success: true, rejectedAt: new Date(now).toISOString() });
}

async function clinicEnd(request, env) {
  // Access revocation must remain possible even if Zoom credentials are unavailable.
  requireAdminSecurity(env);
  if (!(await rateLimit(env, request, "clinic-end-ip", 30, 10 * 60 * 1000))) return json({ success: false, error: "Too many clinic-console attempts. Wait and try again." }, 429);
  if (!clinicKeyMatches(request, env)) return json({ success: false, error: "Master code was not accepted." }, 403);
  const body = await readJson(request, 1024);
  const consultationId = typeof body.consultationId === "string" ? body.consultationId : "";
  if (!/^[0-9a-f-]{36}$/i.test(consultationId)) return json({ success: false, error: "Invalid consultation reference." }, 400);
  const result = await env.TELECONSULT_DB.prepare(`
    UPDATE teleconsultations SET status = 'ended', invite_hash = NULL,
      patient_session_hash = NULL, patient_session_expires_at = NULL,
      whatsapp_link_cipher = NULL, zoom_meeting_cipher = '', zoom_passcode_cipher = '',
      guardian_email_hash = '', guardian_email_cipher = '', otp_hash = NULL,
      otp_expires_at = NULL, otp_sent_at = NULL, verification_claimed_at = NULL,
      host_ready_at = NULL
    WHERE id = ? AND status = 'active'
  `).bind(consultationId).run();
  if (!result.meta || Number(result.meta.changes) !== 1) return json({ success: false, error: "The consultation was already closed or could not be found." }, 404);
  return json({ success: true, note: "The appointment code and patient session are revoked. Verify that the live video call has also ended." });
}

async function cleanup(env) {
  const now = Date.now();
  await env.TELECONSULT_DB.prepare(`
    UPDATE teleconsultations SET status = 'ended', invite_hash = NULL,
      patient_session_hash = NULL, patient_session_expires_at = NULL,
      whatsapp_link_cipher = NULL, zoom_meeting_cipher = '', zoom_passcode_cipher = '',
      guardian_email_hash = '', guardian_email_cipher = '', otp_hash = NULL,
      otp_expires_at = NULL, otp_sent_at = NULL, verification_claimed_at = NULL,
      host_ready_at = NULL
    WHERE status = 'active' AND expires_at <= ?
  `).bind(now).run();
  await env.TELECONSULT_DB.prepare("DELETE FROM teleconsultation_rate_limits WHERE window_start < ?").bind(now - 48 * 60 * 60 * 1000).run();
  await env.TELECONSULT_DB.prepare("DELETE FROM teleconsultations WHERE status = 'ended' AND expires_at < ?").bind(now - METADATA_RETENTION_MS).run();
}

const ROUTES = new Map([
  [API + "/clinic/create", clinicCreate],
  [API + "/clinic/create-from-zoom", clinicCreateFromZoom],
  [API + "/clinic/list", clinicList],
  [API + "/clinic/rotate-code", clinicRotateCode],
  [API + "/clinic/join", clinicJoin],
  [API + "/clinic/host-ready", clinicHostReady],
  [API + "/clinic/admit", clinicAdmit],
  [API + "/clinic/reject", clinicReject],
  [API + "/clinic/end", clinicEnd],
  [API + "/patient/enter", patientEnter],
  [API + "/patient/status", patientStatus],
  [API + "/patient/join", patientJoin]
]);

export default {
  async scheduled(_controller, env, ctx) {
    if (env.TELECONSULT_DB) ctx.waitUntil(cleanup(env));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === API + "/health") {
      return json({ success: true, service: "kidsgastro-private-consultation-lobby", accessCodeBits: 80 });
    }
    const origin = request.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.has(origin)) return json({ success: false, error: "Forbidden origin." }, 403);
    const headers = corsHeaders(origin);
    const handler = ROUTES.get(url.pathname);
    if (!handler) return json({ success: false, error: "Not found." }, 404, headers);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...BASE_HEADERS, ...headers } });
    if (request.method !== "POST") return json({ success: false, error: "Method not allowed." }, 405, headers);
    try {
      const result = await handler(request, env);
      const text = await result.text();
      return new Response(text, { status: result.status, headers: { ...Object.fromEntries(result.headers), ...headers } });
    } catch (error) {
      // Never log access codes, session tokens, meeting numbers, passcodes or patient identifiers.
      console.error("Teleconsultation Worker request failed", { name: error?.name || "Error" });
      return json({ success: false, error: "The consultation service could not complete this request. Please contact the clinic." }, 500, headers);
    }
  }
};
