// @vitest-environment node
import { describe, expect, test } from "vitest";

import { extractPage } from "./extract";

const ARTICLE = `<!doctype html><html lang="en"><head>
<title>File over app</title>
<meta name="author" content="Steph Ango">
</head><body><nav>메뉴 메뉴</nav><article>
<h1>File over app</h1>
<p><em>File over app</em> is a philosophy: if you want to create digital artifacts that last, they must be files you can control, in formats that are easy to retrieve and read. Use tools that give you this freedom.</p>
<p>File over app is an appeal to tool makers: accept that all software is ephemeral, and give people the ability to take their data with them. This second paragraph keeps the article long enough to be detected as main content.</p>
</article></body></html>`;

function htmlResponse(body: string, init: ResponseInit = {}) {
  return new Response(body, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
    ...init,
  });
}

const PAGE_URL = "https://stephango.com/file-over-app";

describe("extractPage", () => {
  test("HTML 페이지에서 제목, 저자, Markdown 본문을 뽑는다 (인수 기준 1)", async () => {
    const result = await extractPage(PAGE_URL, {
      fetcher: async () => htmlResponse(ARTICLE),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.page.title).toBe("File over app");
    expect(result.page.author).toBe("Steph Ango");
    expect(result.page.url).toBe(PAGE_URL);
    expect(result.page.markdown).toContain("*File over app* is a philosophy");
  });

  test("저자가 없으면 author는 null이다 (인수 기준 2)", async () => {
    const html = ARTICLE.replace(/<meta name="author"[^>]*>/, "");
    const result = await extractPage(PAGE_URL, {
      fetcher: async () => htmlResponse(html),
    });
    expect(result.ok && result.page.author).toBeNull();
  });

  test("제목이 없으면 도메인을 제목으로 쓴다", async () => {
    const html = ARTICLE.replace(/<title>.*<\/title>/, "").replace(
      /<h1>.*<\/h1>/,
      ""
    );
    const result = await extractPage("https://www.stephango.com/x", {
      fetcher: async () => htmlResponse(html),
    });
    expect(result.ok && result.page.title).toBe("stephango.com");
  });

  test("404 응답은 상태 코드를 담은 가져오기 실패다 (인수 기준 5)", async () => {
    const result = await extractPage("https://blog.example.dev/nowhere", {
      fetcher: async () =>
        new Response("nope", { status: 404, statusText: "Not Found" }),
    });
    expect(result).toEqual({
      ok: false,
      error: {
        kind: "fetch-failed",
        detail:
          "blog.example.dev 서버가 404 Not Found로 응답했어요. 주소를 확인하고 다시 시도하세요.",
      },
    });
  });

  test("연결 실패는 가져오기 실패다 (인수 기준 5)", async () => {
    const result = await extractPage("https://nope.invalid/", {
      fetcher: async () => {
        throw new TypeError("fetch failed");
      },
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.kind).toBe("fetch-failed");
    expect(result.error.detail).toContain("nope.invalid");
  });

  test("시간 안에 끝나지 않으면 가져오기 실패다 (동작 2)", async () => {
    const result = await extractPage(PAGE_URL, {
      timeoutMs: 20,
      fetcher: (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(init.signal?.reason)
          );
        }),
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.kind).toBe("fetch-failed");
    expect(result.error.detail).toContain("응답하지 않았어요");
  });

  test("PDF 응답은 HTML 아님 오류다 (인수 기준 5)", async () => {
    const result = await extractPage("https://files.example.dev/r.pdf", {
      fetcher: async () =>
        new Response("%PDF-1.7", {
          headers: { "content-type": "application/pdf" },
        }),
    });
    expect(result).toEqual({
      ok: false,
      error: {
        kind: "not-html",
        detail:
          "이 주소는 PDF 파일(application/pdf)이에요. HTML 웹 페이지 주소만 변환할 수 있어요.",
      },
    });
  });

  test("본문이 비는 페이지는 본문 비어 있음 오류다 (인수 기준 5)", async () => {
    const result = await extractPage("https://app.example.dev/", {
      fetcher: async () =>
        htmlResponse(
          '<html><head><title>App</title></head><body><div id="root"></div><script>render()</script></body></html>'
        ),
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.kind).toBe("empty");
  });
});
