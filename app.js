const inputArea = document.getElementById("inputArea");
const outputArea = document.getElementById("outputArea");
const statusEl = document.getElementById("status");

function setStatus(msg, isError = false) {
  statusEl.textContent = msg;
  statusEl.style.color = isError ? "#f87171" : "#38bdf8";
}
function parseInput() {
  const raw = inputArea.value.trim();
  if (!raw) throw new Error("Paste some JSON into the input box first.");
  return JSON.parse(raw);
}
document.getElementById("formatBtn").addEventListener("click", () => {
  try { outputArea.value = JSON.stringify(parseInput(), null, 2); setStatus("Valid JSON formatted."); }
  catch (err) { setStatus(`Error: ${err.message}`, true); }
});
document.getElementById("minifyBtn").addEventListener("click", () => {
  try { outputArea.value = JSON.stringify(parseInput()); setStatus("JSON minified."); }
  catch (err) { setStatus(`Error: ${err.message}`, true); }
});
document.getElementById("toEnvBtn").addEventListener("click", () => {
  try {
    const obj = parseInput();
    if (typeof obj !== "object" || Array.isArray(obj) || obj === null) throw new Error("Top-level JSON must be an object.");
    outputArea.value = Object.entries(obj).map(([k, v]) => `${k.toUpperCase().replace(/[^A-Z0-9_]/g, "_")}=${JSON.stringify(v)}`).join("\n");
    setStatus("Converted to .env format.");
  } catch (err) { setStatus(`Error: ${err.message}`, true); }
});
document.getElementById("copyBtn").addEventListener("click", async () => {
  if (!outputArea.value) return setStatus("Nothing to copy yet.", true);
  await navigator.clipboard.writeText(outputArea.value);
  setStatus("Copied output to clipboard.");
});
