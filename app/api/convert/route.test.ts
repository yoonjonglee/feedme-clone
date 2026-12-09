// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";

import { POST } from "./route";

const ARTICLE = `<!doctype html><html><head><title>Example Domain</title></head><body><article>
<h1>Example Domain</h1>
<p>This domain is for use in documentation examples without needing permission. Avoid use in operations, because it is only meant for illustrative purposes in written material.</p>
<p>More information is available on the IANA pages, which describe how reserved example domains are managed and why they exist for documentation.</p>
</article></body></html>`;

function request(body: unknown) {
  return new Request("http://localhost/api/convert", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

afterEach(() => vi.unstubAllGlobals());

test("정상 URL은 페이지 정보를 JSON으로 돌려준다 (인수 기준 2)", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response(ARTICLE, { headers: { "content-type": "text/html" } })
    )
  );

  const response = await POST(request({ url: "https://example.com" }));

  expect(response.status).toBe(200);
  const body = await response.json();
  expect(body).toMatchObject({
    title: "Example Domain",
    author: null,
    url: "https://example.com",
  });
  expect(body.markdown).toContain("This domain is for use in documentation");
});

test.each([
  ["ftp 주소", { url: "ftp://x" }],
  ["URL이 아닌 값", { url: "not a url" }],
  ["url 필드 없음", {}],
  ["JSON이 아닌 본문", "{{"],
])("%s는 가져오기를 시도하지 않고 400 invalid-url이다 (인수 기준 4)", async (_name, body) => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);

  const response = await POST(request(body));

  expect(response.status).toBe(400);
  expect((await response.json()).kind).toBe("invalid-url");
  expect(fetchMock).not.toHaveBeenCalled();
});

test("가져오기 실패는 kind와 사용자용 문장을 담아 돌려준다 (인수 기준 5)", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("", { status: 404, statusText: "Not Found" }))
  );

  const response = await POST(request({ url: "https://blog.example.dev/x" }));

  expect(response.status).toBeGreaterThanOrEqual(400);
  expect(await response.json()).toEqual({
    kind: "fetch-failed",
    detail:
      "blog.example.dev 서버가 404 Not Found로 응답했어요. 주소를 확인하고 다시 시도하세요.",
  });
});
