export const MAX_POST_LENGTH = 280;
export const WARN_REMAINING = 20;
const X_URL_WEIGHT = 23;
const URL_REGEX = /https?:\/\/\S+/g;

export function weightedLength(text: string): number {
  const withoutUrls = text.replace(URL_REGEX, "");
  const urlCount = (text.match(URL_REGEX) ?? []).length;
  return Array.from(withoutUrls).length + urlCount * X_URL_WEIGHT;
}

function draftKey(userId?: number) {
  return userId ? `postx-draft-${userId}` : "postx-draft-guest";
}

export function readDraft(userId?: number): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(draftKey(userId)) ?? "";
  } catch {
    return "";
  }
}

export function saveDraft(value: string, userId?: number): void {
  if (typeof window === "undefined") return;
  try {
    const key = draftKey(userId);
    if (value) {
      window.localStorage.setItem(key, value);
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}
