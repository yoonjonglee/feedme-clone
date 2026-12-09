import { describe, expect, test } from "vitest";

import { INVALID_URL_MESSAGE, normalizeUrl } from "./url";

describe("normalizeUrl", () => {
  test("https 주소는 그대로 받는다", () => {
    expect(normalizeUrl("https://stephango.com/file-over-app")).toEqual({
      ok: true,
      url: "https://stephango.com/file-over-app",
    });
  });

  test("http 주소도 받고 앞뒤 공백은 지운다", () => {
    expect(normalizeUrl("  http://example.com/a  ")).toEqual({
      ok: true,
      url: "http://example.com/a",
    });
  });

  test("스킴 없는 example.com/a는 https://를 붙여 처리한다 (인수 기준 4)", () => {
    expect(normalizeUrl("example.com/a")).toEqual({
      ok: true,
      url: "https://example.com/a",
    });
  });

  test.each(["ftp://x", "file:///etc/passwd", "javascript://x", "not a url", ""])(
    "%j 는 오류 메시지와 함께 거절한다 (인수 기준 4)",
    (input) => {
      expect(normalizeUrl(input)).toEqual({
        ok: false,
        message: INVALID_URL_MESSAGE,
      });
    }
  );

  test("점이 없는 호스트는 URL로 보지 않는다", () => {
    expect(normalizeUrl("localhost").ok).toBe(false);
  });
});
