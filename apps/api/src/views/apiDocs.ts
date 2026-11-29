import { DiscoveredEndpoint } from "../utils/routeScanner";

export function renderApiDocsHtml(endpoints: DiscoveredEndpoint[]): string {
  // Group endpoints by category dynamically
  const categoryMap = new Map<string, DiscoveredEndpoint[]>();
  for (const ep of endpoints) {
    if (!categoryMap.has(ep.category)) {
      categoryMap.set(ep.category, []);
    }
    categoryMap.get(ep.category)!.push(ep);
  }

  const categoryColorDots: Record<string, string> = {
    "System & Telemetry": "bg-emerald-400",
    "Authentication & Access Control": "bg-indigo-400",
    "Candidate Offer Management": "bg-cyan-400",
    "HR & Recruiter Operations": "bg-amber-400",
    "Fraud & Blacklist Governance": "bg-rose-400",
    "Metrics & Transparency Dashboards": "bg-purple-400",
    "Organization Registry": "bg-blue-400",
  };

  const sectionsHtml = Array.from(categoryMap.entries())
    .map(([category, items]) => {
      const dotColor = categoryColorDots[category] || "bg-indigo-400";
      return `
        <section class="space-y-3 endpoint-group">
          <div class="flex items-center justify-between pb-1 border-b border-slate-800/60">
            <h2 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <span class="h-2 w-2 rounded-full ${dotColor}"></span>
              ${category}
            </h2>
            <span class="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
              ${items.length} endpoint${items.length > 1 ? "s" : ""}
            </span>
          </div>
          <div class="grid gap-2.5">
            ${items.map((item) => renderEndpointCard(item.method, item.path, item.isDirectlyTestable)).join("")}
          </div>
        </section>
      `;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OfferSentra — Auto-Discovered Developer API</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace'],
          }
        }
      }
    }
  </script>
  <style>
    body { background-color: #0b0f19; color: #f1f5f9; }
    .glass-card { background: rgba(17, 24, 39, 0.7); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.08); }
    .glass-card:hover { border-color: rgba(99, 102, 241, 0.35); }
  </style>
</head>
<body class="min-h-screen font-sans selection:bg-indigo-500 selection:text-white flex flex-col">

  <!-- Header -->
  <header class="border-b border-slate-800/80 bg-slate-950/80 sticky top-0 z-50 backdrop-blur">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <div>
          <span class="text-lg font-extrabold tracking-tight text-white">Offer<span class="text-indigo-400">Sentra</span></span>
          <span class="ml-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-indigo-950 border border-indigo-700/50 text-indigo-300">Auto-Discovered API</span>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <a href="/api/health" class="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 hover:bg-emerald-900/60 transition">
          <span class="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Health Check</span>
        </a>
        <a href="/api?format=json" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800 transition">
          Raw JSON
        </a>
        <a href="http://localhost:3000" class="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition">
          Web App →
        </a>
      </div>
    </div>
  </header>

  <!-- Main Hero -->
  <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
    <div class="space-y-3">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-400">
        <span class="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-ping"></span>
        <span>Auto-Scanner Active · ${endpoints.length} Registered Endpoints Detected</span>
      </div>
      <h1 class="text-3xl sm:text-4xl font-black tracking-tight text-white">
        Developer API Explorer
      </h1>
      <p class="text-slate-400 text-sm max-w-2xl leading-relaxed">
        All endpoints below are discovered dynamically from Express router layers in real-time. Any new route added to the code automatically populates here without editing HTML.
      </p>
    </div>

    <!-- Telemetry Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="glass-card p-4 rounded-xl flex items-center justify-between">
        <div>
          <span class="text-xs text-slate-400 block font-medium">Relational Database</span>
          <span class="text-sm font-bold text-white mt-0.5 block">Neon PostgreSQL</span>
        </div>
        <span class="px-2.5 py-1 text-[11px] font-semibold bg-emerald-950/80 border border-emerald-800/60 text-emerald-400 rounded-full flex items-center gap-1.5">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> Live
        </span>
      </div>

      <div class="glass-card p-4 rounded-xl flex items-center justify-between">
        <div>
          <span class="text-xs text-slate-400 block font-medium">Private Storage</span>
          <span class="text-sm font-bold text-white mt-0.5 block">Cloudinary Vault</span>
        </div>
        <span class="px-2.5 py-1 text-[11px] font-semibold bg-emerald-950/80 border border-emerald-800/60 text-emerald-400 rounded-full flex items-center gap-1.5">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> Signed URLs
        </span>
      </div>

      <div class="glass-card p-4 rounded-xl flex items-center justify-between">
        <div>
          <span class="text-xs text-slate-400 block font-medium">Auto-Discovery Engine</span>
          <span class="text-sm font-bold text-white mt-0.5 block">Express Layer Inspector</span>
        </div>
        <span class="px-2.5 py-1 text-[11px] font-semibold bg-indigo-950/80 border border-indigo-800/60 text-indigo-400 rounded-full flex items-center gap-1.5">
          <span class="h-1.5 w-1.5 rounded-full bg-indigo-400"></span> Synchronized
        </span>
      </div>
    </div>

    <!-- Search / Filter -->
    <div class="flex items-center gap-3">
      <div class="relative flex-1">
        <input 
          id="searchInput" 
          type="text" 
          placeholder="Type to filter dynamically (e.g., POST, offers, hr, verify, admin)..." 
          class="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono transition"
          oninput="filterEndpoints()"
        />
      </div>
    </div>

    <!-- Dynamic Endpoint Sections -->
    <div class="space-y-6" id="endpointContainer">
      ${sectionsHtml}
    </div>
  </main>

  <!-- Footer -->
  <footer class="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
    <div class="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
      <span>OfferSentra © 2026 · PromptWars 2026</span>
      <span class="font-mono text-slate-600">Zero Manual HTML · Real-Time Express Introspection</span>
    </div>
  </footer>

  <script>
    function filterEndpoints() {
      const query = document.getElementById('searchInput').value.toLowerCase();
      const cards = document.querySelectorAll('.endpoint-card');
      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(query) ? 'flex' : 'none';
      });
    }

    function copyToClipboard(text) {
      navigator.clipboard.writeText(text);
      alert('Copied endpoint: ' + text);
    }
  </script>
</body>
</html>`;
}

function renderEndpointCard(method: string, path: string, isDirectlyTestable: boolean): string {
  const methodColors: Record<string, string> = {
    GET: "bg-blue-950 text-blue-400 border-blue-800/80",
    POST: "bg-emerald-950 text-emerald-400 border-emerald-800/80",
    PATCH: "bg-amber-950 text-amber-400 border-amber-800/80",
    PUT: "bg-orange-950 text-orange-400 border-orange-800/80",
    DELETE: "bg-rose-950 text-rose-400 border-rose-800/80",
  };

  const badgeClass = methodColors[method] || "bg-slate-900 text-slate-400 border-slate-800";

  return `
    <div class="glass-card endpoint-card rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition">
      <div class="flex items-center gap-3 min-w-0 flex-1">
        <span class="px-2.5 py-1 text-[11px] font-bold font-mono rounded-lg border ${badgeClass} shrink-0">
          ${method}
        </span>
        <span class="font-mono text-xs font-semibold text-slate-200 tracking-tight truncate">${path}</span>
        <button onclick="copyToClipboard('${path}')" class="text-slate-500 hover:text-slate-300 text-xs font-mono p-1 shrink-0" title="Copy endpoint">
          📋
        </button>
      </div>

      <div class="flex items-center gap-2 shrink-0 self-end sm:self-center">
        ${
          isDirectlyTestable
            ? `
          <a href="${path}" target="_blank" class="px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-600/20 text-indigo-300 border border-indigo-700/40 hover:bg-indigo-600 hover:text-white transition inline-flex items-center gap-1">
            <span>Execute GET</span>
            <span>↗</span>
          </a>
        `
            : `
          <span class="text-[10px] font-mono text-slate-500 bg-slate-900/60 px-2 py-1 rounded border border-slate-800">
            ${method === "GET" ? "Requires Route Params" : "Payload / Session Gated"}
          </span>
        `
        }
      </div>
    </div>
  `;
}
