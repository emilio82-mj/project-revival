const PHOTO_TYPES: ReadonlySet<string> = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

// Whether a stored file is a plain photo format. Drawings that can carry scripts are refused.
export function isListingPhotoType(type: string): boolean {
  return PHOTO_TYPES.has(type.toLowerCase());
}

// A listing's website as a link visitors can safely follow, or null when it is not a web address.
// Only http and https links are shown, so a listing can never run code when its link is clicked.
export function safeWebsiteUrl(website: string | null): string | null {
  if (website === null) {
    return null;
  }
  const trimmed = website.trim();
  if (trimmed === "") {
    return null;
  }
  const candidate = /^[a-z][a-z0-9+.-]*:/iu.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }
  return parsed.href;
}
