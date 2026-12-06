const FALLBACK_PATH = "/account";
// A stand-in origin: a return path must still resolve to it, or it points at another website.
const LOCAL_ORIGIN = "https://emnoright.invalid";

function hasUnsafeCharacter(value: string): boolean {
  if (value.includes("\\")) {
    return true;
  }
  for (const character of value) {
    const code = character.codePointAt(0) ?? 0;
    if (code <= 0x20 || code === 0x7f) {
      return true;
    }
  }
  return false;
}

// Where to send someone after sign-in: only a page on this site, otherwise their account page.
// Browsers treat "\" like "/" and drop tabs and line breaks, so "/\host" would leave the site.
export function safeReturnPath(returnTo?: string): string {
  if (returnTo === undefined || !returnTo.startsWith("/") || returnTo.startsWith("//")) {
    return FALLBACK_PATH;
  }
  if (hasUnsafeCharacter(returnTo)) {
    return FALLBACK_PATH;
  }
  let resolved: URL;
  try {
    resolved = new URL(returnTo, LOCAL_ORIGIN);
  } catch {
    return FALLBACK_PATH;
  }
  if (resolved.origin !== LOCAL_ORIGIN) {
    return FALLBACK_PATH;
  }
  return `${resolved.pathname}${resolved.search}${resolved.hash}`;
}
