const inputArea = document.getElementById("inputArea");
const outputArea = document.getElementById("outputArea");
const statusEl = document.getElementById("status");

function setStatus(msg, isError = false) {
  statusEl.textContent = msg;
  statusEl.style.color = isError ? "#f87171" : "#38bdf8";
}

function getRawInput() {
  const raw = inputArea.value.trim();
  if (!raw) throw new Error("Input box is empty.");
  return raw;
}

function parseJsonInput() {
  return JSON.parse(getRawInput());
}

function decodeBase64Url(str) {
  const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  return decodeURIComponent(escape(atob(padded)));
}

document.getElementById("formatBtn").addEventListener("click", () => {
  try {
    outputArea.value = JSON.stringify(parseJsonInput(), null, 2);
    setStatus("Valid JSON formatted.");
  } catch (err) { setStatus(`JSON Error: ${err.message}`, true); }
});

document.getElementById("minifyBtn").addEventListener("click", () => {
  try {
    outputArea.value = JSON.stringify(parseJsonInput());
    setStatus("JSON minified.");
  } catch (err) { setStatus(`JSON Error: ${err.message}`, true); }
});

document.getElementById("toEnvBtn").addEventListener("click", () => {
  try {
    const obj = parseJsonInput();
    if (typeof obj !== "object" || Array.isArray(obj) || obj === null) {
      throw new Error("Top-level JSON must be a key-value object.");
    }
    outputArea.value = Object.entries(obj)
      .map(([k, v]) => `${k.toUpperCase().replace(/[^A-Z0-9_]/g, "_")}=${JSON.stringify(v)}`)
      .join("\n");
    setStatus("Converted JSON object to .env format.");
  } catch (err) { setStatus(`Error: ${err.message}`, true); }
});

document.getElementById("b64EncBtn").addEventListener("click", () => {
  try {
    const text = getRawInput();
    outputArea.value = btoa(unescape(encodeURIComponent(text)));
    setStatus("Encoded text to Base64.");
  } catch (err) { setStatus(`Encode Error: ${err.message}`, true); }
});

document.getElementById("b64DecBtn").addEventListener("click", () => {
  try {
    const raw = getRawInput();
    outputArea.value = decodeBase64Url(raw);
    setStatus("Decoded Base64 string.");
  } catch (err) { setStatus("Invalid Base64 string.", true); }
});

document.getElementById("jwtBtn").addEventListener("click", () => {
  try {
    const parts = getRawInput().split(".");
    if (parts.length < 2) throw new Error("JWT must have at least header.payload segments.");
    const header = JSON.parse(decodeBase64Url(parts[0]));
    const payload = JSON.parse(decodeBase64Url(parts[1]));
    outputArea.value = JSON.stringify({ header, payload }, null, 2);
    setStatus("Decoded JWT header & payload offline.");
  } catch (err) { setStatus(`JWT Error: ${err.message}`, true); }
});

document.getElementById("copyBtn").addEventListener("click", async () => {
  if (!outputArea.value) return setStatus("Nothing to copy yet.", true);
  await navigator.clipboard.writeText(outputArea.value);
  setStatus("Copied output to clipboard.");
});
