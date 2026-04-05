const BACKEND = "http://localhost:8000/api/v1/analyze";
const analyzed = new WeakSet();

async function analyzePost(text, imageUrl) {
  try {
    const res = await fetch(BACKEND, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, image_url: imageUrl, lang: "fr" }),
    });
    return await res.json();
  } catch {
    return null;
  }
}

function createBadge(result) {
  const badge = document.createElement("div");
  badge.className = "verifai-badge";

  if (!result) {
    badge.classList.add("loading");
    badge.textContent = "⏳ VerifAI...";
    return badge;
  }

  if (result.verdict === "RELIABLE") {
    badge.classList.add("reliable");
    badge.textContent = "🟢 Fiable";
  } else if (result.verdict === "DOUBTFUL") {
    badge.classList.add("doubtful");
    badge.textContent = "🟠 Douteux";
  } else {
    badge.classList.add("fake");
    badge.textContent = "🔴 Fake";
  }

  // Panel détail au clic
  badge.addEventListener("click", () => {
    const existing = document.getElementById("verifai-panel");
    if (existing) existing.remove();

    const panel = document.createElement("div");
    panel.id = "verifai-panel";
    panel.style.cssText = `
      position:fixed; bottom:20px; right:20px; width:320px;
      background:white; border:1px solid #e5e7eb; border-radius:12px;
      padding:16px; z-index:999999; box-shadow:0 4px 20px rgba(0,0,0,0.15);
      font-family:system-ui,sans-serif; font-size:13px; color:#111827;
    `;

    const emoji = result.verdict === "RELIABLE" ? "🟢"
                : result.verdict === "DOUBTFUL" ? "🟠" : "🔴";

    const serviceLabels = { deepfake: "Deepfake/IA", vision: "Vision", reverse: "Contexte image", content: "Contenu", source: "Source" };
    const svcHtml = result.service_scores
      ? Object.entries(result.service_scores).map(([k, v]) => {
          const pct = Math.round(v * 100);
          const color = pct >= 75 ? "#16a34a" : pct >= 40 ? "#d97706" : "#dc2626";
          return `<div style="display:flex;justify-content:space-between;align-items:center;margin:3px 0">
            <span style="color:#6b7280;font-size:11px">${serviceLabels[k] || k}</span>
            <span style="font-weight:600;color:${color};font-size:11px">${pct}%</span>
          </div>`;
        }).join("")
      : "";

    const confidenceColor = result.confidence === "high" ? "#16a34a" : result.confidence === "medium" ? "#d97706" : "#9ca3af";

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <strong style="font-size:15px">🛡️ VerifAI</strong>
        <span id="verifai-close" style="cursor:pointer;font-size:18px;color:#6b7280">&times;</span>
      </div>
      <div style="text-align:center;font-size:22px;font-weight:700;margin-bottom:4px">
        ${emoji} ${result.label}
      </div>
      <div style="text-align:center;color:#6b7280;margin-bottom:4px">
        Score : <strong>${Math.round(result.score * 100)}%</strong>
        <span style="margin-left:8px;font-size:11px;color:${confidenceColor}">● confiance ${result.confidence || ""}</span>
      </div>
      ${result.content_type ? `<div style="text-align:center;font-size:11px;color:#9ca3af;margin-bottom:8px">Type: ${result.content_type}</div>` : ""}
      <div style="background:#f9fafb;border-radius:8px;padding:10px;margin-bottom:8px;line-height:1.5;font-size:12px">
        ${result.explanation || "Analyse complétée."}
      </div>
      ${svcHtml ? `<div style="background:#f3f4f6;border-radius:8px;padding:8px;margin-bottom:8px">${svcHtml}</div>` : ""}
      ${result.flags && result.flags.length ? `
        <div style="color:#ef4444;font-size:11px;line-height:1.6">
          ${result.flags.map(f => "⚠ " + f).join("<br>")}
        </div>` : ""}
    `;

    document.body.appendChild(panel);
    document.getElementById("verifai-close").addEventListener("click", () => panel.remove());
  });

  return badge;
}

function extractPostData(el) {
  const text = el.innerText?.slice(0, 500) || "";
  const img = el.querySelector("img");
  const imageUrl = img?.src?.startsWith("http") ? img.src : null;
  return { text, imageUrl };
}

function injectBadge(postEl) {
  if (analyzed.has(postEl)) return;
  analyzed.add(postEl);

  const { text, imageUrl } = extractPostData(postEl);
  if (!text || text.length < 20) return;

  const badge = createBadge(null);
  postEl.appendChild(badge);

  analyzePost(text, imageUrl).then((result) => {
    if (result) badge.replaceWith(createBadge(result));
  });
}

function scanPosts() {
  document.querySelectorAll('[data-testid="tweet"]').forEach(injectBadge);
  document.querySelectorAll('[data-ad-preview="message"]').forEach(injectBadge);
  document.querySelectorAll("article").forEach(injectBadge);
}

const observer = new MutationObserver(() => scanPosts());
observer.observe(document.body, { childList: true, subtree: true });
scanPosts();