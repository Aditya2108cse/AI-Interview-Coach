// Android uses HTTPS only. Connection checks never include account credentials.
export function normalizeServerUrl(value) {
  let parsed;
  try { parsed = new URL(value.trim()); }
  catch { throw new Error("Enter a valid HTTPS server address."); }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error("Enter a trusted HTTPS API URL without credentials, query parameters or fragments.");
  }
  const path = parsed.pathname.replace(/\/+$/, "");
  return parsed.origin + (path || "/api");
}

export function nativeServerUrl({saved, defaultUrl, setupRequested}) {
  if (setupRequested) return "";
  try { return normalizeServerUrl(saved || defaultUrl || ""); }
  catch { return ""; }
}

export async function checkServerConnection(value, fetcher = fetch) {
  const url = normalizeServerUrl(value);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  async function get(path) {
    let response;
    try {
      response = await fetcher(url + path, {
        method: "GET", credentials: "omit", redirect: "error",
        cache: "no-store", signal: controller.signal,
        headers: {Accept: "application/json"}
      });
    } catch {
      throw new Error("Could not reach the server. Check your internet and HTTPS address. A protected hosting preview may require browser sign-in.");
    }
    if (response.status === 401 || response.status === 403) {
      throw new Error("This server requires hosting-platform sign-in. Use a publicly reachable InterviewCoach API.");
    }
    if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
      throw new Error("This address did not return the expected InterviewCoach API. Check that the URL ends in /api and the server is online.");
    }
    try { return await response.json(); }
    catch { throw new Error("The server returned an invalid API response."); }
  }
  try {
    const health = await get("/healthz");
    if (health?.status !== "ready") throw new Error("The server database is not ready. Try again later.");
    // The recovery-options endpoint is public and confirms the updated API.
    const compatibility = await get("/auth/recovery-options");
    if (typeof compatibility?.email_enabled !== "boolean") {
      throw new Error("This server is not compatible with the updated InterviewCoach app.");
    }
    return url;
  } finally { clearTimeout(timeout); }
}
