import type { ConvertError, ConvertedPage, ConvertResult } from "./types";

// 서버의 가져오기 제한(15초)보다 조금 길게 기다린다.
const REQUEST_TIMEOUT_MS = 25_000;

const UNREACHABLE: ConvertError = {
  kind: "fetch-failed",
  detail: "변환 서버에 연결하지 못했어요. 네트워크를 확인하고 다시 시도하세요.",
};

/** `/api/convert`를 호출한다. 네트워크 실패와 시간 초과도 오류 결과로 돌려준다. */
export async function convertUrl(
  url: string,
  signal: AbortSignal
): Promise<ConvertResult> {
  const request = new AbortController();
  const abort = () => request.abort();
  signal.addEventListener("abort", abort);
  const timer = setTimeout(abort, REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch("/api/convert", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url }),
      signal: request.signal,
    });
    const body: unknown = await response.json();
    if (response.ok) return { ok: true, page: body as ConvertedPage };
    return { ok: false, error: body as ConvertError };
  } catch {
    return { ok: false, error: UNREACHABLE };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
  }
}
