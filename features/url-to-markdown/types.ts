/** 추출에 성공한 페이지. 화면과 내보내기 텍스트가 같은 정보를 쓴다. */
export type ConvertedPage = {
  title: string;
  author: string | null;
  url: string;
  markdown: string;
};

export type ConvertErrorKind =
  | "invalid-url"
  | "fetch-failed"
  | "not-html"
  | "empty";

/** `detail`은 사용자에게 그대로 보여줄 한국어 문장이다. */
export type ConvertError = { kind: ConvertErrorKind; detail: string };

export type ConvertResult =
  | { ok: true; page: ConvertedPage }
  | { ok: false; error: ConvertError };
