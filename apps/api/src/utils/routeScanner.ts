import { Express } from "express";

export interface DiscoveredEndpoint {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  category: string;
  isDirectlyTestable: boolean;
}

function parseMountPrefix(regexp: any): string {
  if (!regexp) return "";
  const source = regexp.source || regexp.toString();
  const cleaned = source
    .replace(/^\^\\?\/?/, "")
    .replace(/\\?\/\?.*$/, "")
    .replace(/\\/g, "")
    .replace(/\/+/g, "/");

  return cleaned ? (cleaned.startsWith("/") ? cleaned : "/" + cleaned) : "";
}

function getCategoryFromPath(path: string): string {
  if (path.startsWith("/api/auth")) return "Authentication & Access Control";
  if (path.startsWith("/api/offers")) return "Candidate Offer Management";
  if (path.startsWith("/api/hr")) return "HR & Recruiter Operations";
  if (path.startsWith("/api/fraud-reports")) return "Fraud & Blacklist Governance";
  if (path.startsWith("/api/dashboard")) return "Metrics & Transparency Dashboards";
  if (path.startsWith("/api/organizations")) return "Organization Registry";
  return "System & Telemetry";
}

export function scanExpressRoutes(app: Express): DiscoveredEndpoint[] {
  const routes: DiscoveredEndpoint[] = [];
  const router = (app as any)._router;

  if (!router || !router.stack) {
    return routes;
  }

  function processStack(stack: any[], currentPrefix: string) {
    for (const layer of stack) {
      if (layer.route && layer.route.path) {
        const methods = Object.keys(layer.route.methods).map((m) => m.toUpperCase());
        const fullPath = (currentPrefix + layer.route.path).replace(/\/+/g, "/");

        for (const method of methods) {
          if (["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method)) {
            // Do not list internal documentation root to avoid recursion
            if (fullPath === "/" || fullPath === "") continue;

            const hasParam = fullPath.includes(":");
            routes.push({
              method: method as any,
              path: fullPath,
              category: getCategoryFromPath(fullPath),
              isDirectlyTestable: method === "GET" && !hasParam,
            });
          }
        }
      } else if (layer.name === "router" && layer.handle && layer.handle.stack) {
        const prefix = parseMountPrefix(layer.regexp);
        processStack(layer.handle.stack, currentPrefix + prefix);
      }
    }
  }

  processStack(router.stack, "");

  // Remove duplicate method+path entries and sort
  const uniqueMap = new Map<string, DiscoveredEndpoint>();
  for (const r of routes) {
    uniqueMap.set(`${r.method}:${r.path}`, r);
  }

  return Array.from(uniqueMap.values()).sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.path.localeCompare(b.path);
  });
}
