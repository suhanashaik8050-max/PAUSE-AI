const message = document.getElementById("message");
const count = document.getElementById("count");
const analyzeBtn = document.getElementById("analyzeBtn");
const samples = {
  police: "URGENT: This is the Cyber Crime Police Department. Your Aadhaar is linked to an illegal money-laundering case. A digital arrest warrant has been issued. Do not disconnect this call or tell your family. Transfer ₹25,000 immediately or you will be arrested.",
  bank: "Dear customer, your bank account will be BLOCKED in 10 minutes due to KYC expiry. Click this link and enter your card number, PIN and OTP to avoid suspension. Act now!",
  job: "Congratulations! You are selected for a work-from-home job with salary ₹45,000. Pay a refundable registration fee of ₹1,999 today to confirm your offer. Keep this offer confidential. Limited seats!"
};
const $ = id => document.getElementById(id);
function show(id) { ["emptyState","loadingState","errorState","report"].forEach(x => $(x).classList.toggle("hidden", x !== id)); }
message.addEventListener("input", () => count.textContent = `${message.value.length.toLocaleString()} / 12,000`);
document.querySelectorAll(".sample").forEach(btn => btn.addEventListener("click", () => {
  message.value = samples[btn.dataset.sample] || "";
  message.dispatchEvent(new Event("input")); message.focus();
}));
function safeText(value) { return String(value ?? ""); }
function renderReport(data) {
  const level = safeText(data.risk_level || "Unknown");
  $("riskLevel").textContent = level.toUpperCase();
  $("riskLevel").className = "risk-" + level.toLowerCase();
  $("riskScore").textContent = Math.max(0, Math.min(100, Number(data.risk_score) || 0));
  $("meterFill").style.width = $("riskScore").textContent + "%";
  $("meterFill").className = "fill-" + level.toLowerCase();
  $("summary").textContent = safeText(data.summary);
  const flags = Array.isArray(data.red_flags) ? data.red_flags : [];
  $("flagCount").textContent = `${flags.length} FOUND`;
  $("flags").replaceChildren();
  flags.forEach(flag => {
    const item = document.createElement("article"); item.className = "flag-card";
    const title = document.createElement("b"); title.textContent = safeText(flag.title);
    const evidence = document.createElement("p"); evidence.textContent = `“${safeText(flag.evidence)}”`;
    const why = document.createElement("small"); why.textContent = safeText(flag.why_it_matters);
    item.append(title, evidence, why); $("flags").append(item);
  });
  $("actions").replaceChildren();
  (Array.isArray(data.recommended_actions) ? data.recommended_actions : []).forEach(action => {
    const li = document.createElement("li"); li.textContent = safeText(action); $("actions").append(li);
  });
  $("safeReply").textContent = safeText(data.safe_reply || "Do not reply.");
  $("reportId").textContent = "PA-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  show("report");
}
analyzeBtn.addEventListener("click", async () => {
  const text = message.value.trim();
  if (text.length < 8) { show("errorState"); $("errorState").textContent = "Please paste a message with at least 8 characters."; return; }
  analyzeBtn.disabled = true; analyzeBtn.querySelector(".btn-label").textContent = "ANALYSING...";
  show("loadingState");
  try {
    const response = await fetch("/analyze", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({message:text})});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Analysis failed. Please try again.");
    renderReport(data);
  } catch (err) { show("errorState"); $("errorState").textContent = err.message || "Could not connect. Check your internet and API key."; }
  finally { analyzeBtn.disabled = false; analyzeBtn.querySelector(".btn-label").textContent = "ANALYSE THREAT"; }
});
$("scanAgain").addEventListener("click", () => { message.value = ""; message.dispatchEvent(new Event("input")); show("emptyState"); message.focus(); });
$("copyReply").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("safeReply").textContent); $("copyReply").textContent = "COPIED ✓"; }
  catch { $("copyReply").textContent = "SELECT TEXT TO COPY"; }
});
