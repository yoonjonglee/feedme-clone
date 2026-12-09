export const INVALID_URL_MESSAGE =
  "http 또는 https 주소를 입력해 주세요. 예: https://example.com/article";

export type NormalizedUrl =
  | { ok: true; url: string }
  | { ok: false; message: string };

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;
const LOOKS_LIKE_HOST = /^[^\s/]+\.[^\s/]+/;

/** 입력을 요청에 쓸 http(s) URL로 바꾼다. 스킴이 없으면 https://를 붙인다. */
export function normalizeUrl(raw: string): NormalizedUrl {
  const invalid = { ok: false, message: INVALID_URL_MESSAGE } as const;
  let value = raw.trim();
  if (!value) return invalid;

  if (HAS_SCHEME.test(value)) {
    if (!/^https?:\/\//i.test(value)) return invalid;
  } else if (LOOKS_LIKE_HOST.test(value) && !/\s/.test(value)) {
    value = `https://${value}`;
  } else {
    return invalid;
  }

  try {
    new URL(value);
  } catch {
    return invalid;
  }
  return { ok: true, url: value };
}

/** 화면과 파일 이름에 쓰는 도메인 표기(www. 제외). */
export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
