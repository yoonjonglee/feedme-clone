import { parseHTML } from "linkedom";
import { Defuddle } from "defuddle/node";

import type { ConvertError, ConvertResult } from "./types";
import { hostOf } from "./url";

const DEFAULT_TIMEOUT_MS = 15_000;

function failure(kind: ConvertError["kind"], detail: string): ConvertResult {
  return { ok: false, error: { kind, detail } };
}

function isHtml(contentType: string | null): boolean {
  if (!contentType) return true;
  return /text\/html|application\/xhtml\+xml/i.test(contentType);
}

function notHtmlDetail(contentType: string): string {
  const type = contentType.split(";")[0].trim().toLowerCase();
  const label =
    type === "application/pdf" ? `PDF 파일(${type})` : `HTML이 아닌 ${type} 형식`;
  return `이 주소는 ${label}이에요. HTML 웹 페이지 주소만 변환할 수 있어요.`;
}

/** 서버에서 페이지 HTML을 가져와 defuddle로 제목·저자·Markdown 본문을 뽑는다. */
export async function extractPage(
  url: string,
  options: { fetcher?: typeof fetch; timeoutMs?: number } = {}
): Promise<ConvertResult> {
  const { fetcher = fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = options;
  const host = hostOf(url);

  let response: Response;
  let html: string;
  try {
    response = await fetcher(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        accept: "text/html,application/xhtml+xml",
        "user-agent":
          "Mozilla/5.0 (compatible; UrlToMarkdown/1.0)",
      },
    });
    if (!response.ok) {
      const status = [response.status, response.statusText]
        .filter(Boolean)
        .join(" ");
      return failure(
        "fetch-failed",
        `${host} 서버가 ${status}로 응답했어요. 주소를 확인하고 다시 시도하세요.`
      );
    }
    const contentType = response.headers.get("content-type");
    if (!isHtml(contentType)) {
      return failure("not-html", notHtmlDetail(contentType ?? ""));
    }
    html = await response.text();
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return failure(
      "fetch-failed",
      timedOut
        ? `${host} 서버가 ${Math.round(timeoutMs / 1000)}초 안에 응답하지 않았어요. 잠시 뒤에 다시 시도하세요.`
        : `${host}에 연결하지 못했어요. 주소를 확인하고 다시 시도하세요.`
    );
  }

  try {
    const { document } = parseHTML(html);
    const result = await Defuddle(document, response.url || url, {
      markdown: true,
    });
    const markdown = result.content?.trim() ?? "";
    if (!markdown) throw new Error("empty");
    return {
      ok: true,
      page: {
        title: result.title?.trim() || host,
        author: result.author?.trim() || null,
        url,
        markdown,
      },
    };
  } catch {
    return failure(
      "empty",
      "페이지는 열었지만 본문을 찾지 못했어요. 스크립트로 내용을 그리는 페이지는 변환할 수 없어요."
    );
  }
}
