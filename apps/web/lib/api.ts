/**
 * Typed API Client with automatic CSRF token header & HttpOnly cookie support
 */

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
}

export function resolveApiUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const publicApiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (publicApiUrl) {
    return `${publicApiUrl}${path.startsWith("/") ? path : `/${path}`}`;
  }
  return path;
}

export async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  const method = (options.method || "GET").toUpperCase();
  const headers = new Headers(options.headers || {});
  const resolvedUrl = resolveApiUrl(url);

  // Attach Bearer token from localStorage for seamless cross-domain auth
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("offertrust_token");
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  // For state-changing requests, attach CSRF token header from cookie
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    let csrfToken = getCookie("offertrust_csrf");

    // If no CSRF cookie exists yet, fetch one first
    if (!csrfToken && typeof window !== "undefined") {
      try {
        await fetch(resolveApiUrl("/api/auth/csrf"), { credentials: "include" });
        csrfToken = getCookie("offertrust_csrf");
      } catch (ignored) {}
    }

    if (csrfToken) {
      headers.set("x-csrf-token", csrfToken);
    }
  }

  // Ensure JSON content type unless sending FormData
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(resolvedUrl, {
    ...options,
    headers,
    credentials: "include", // Send & receive HttpOnly cookies
  });

  return response;
}
