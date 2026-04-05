const BACKEND = "http://localhost:8000/api/v1/analyze";

async function analyze() {
    const text = document.getElementById("text").value.trim();
    const url = document.getElementById("url").value.trim();
    const result = document.getElementById("result");

    if (!text && !url) return;

    result.style.display = "block";
    result.innerHTML = '<p class="loading">⏳ Analyse en cours...</p>';

    try {
        const res = await fetch(BACKEND, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, source_url: url || null, lang: "fr" }),
        });
        const data = await res.json();

        const emoji = data.verdict === "RELIABLE" ? "🟢"
            : data.verdict === "DOUBTFUL" ? "🟠" : "🔴";

        result.innerHTML = `
      <div class="verdict">${emoji} ${data.label}</div>
      <div class="score">Score : ${Math.round(data.score * 100)}%</div>
      <div class="explanation">${data.explanation}</div>
      <div class="flags">${data.flags.map(f => "⚠ " + f).join("<br>")}</div>
    `;
    } catch {
        result.innerHTML = '<p class="loading">❌ Erreur — backend démarré ?</p>';
    }
    document.getElementById("analyzeBtn").addEventListener("click", analyze);
}