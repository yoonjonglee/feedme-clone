import { describe, expect, test } from "vitest";

import {
  buildExportText,
  buildFileName,
  buildHandoffText,
} from "./export-text";

const page = {
  title: "File over app",
  author: "Steph Ango",
  url: "https://stephango.com/file-over-app",
  markdown: "*File over app* is a philosophy.",
};

describe("buildExportText", () => {
  test("제목, 저자, 출처, 본문 순서의 Markdown을 만든다 (인수 기준 7)", () => {
    expect(buildExportText(page)).toBe(
      [
        "# File over app",
        "",
        "- 저자: Steph Ango",
        "- 출처: https://stephango.com/file-over-app",
        "",
        "*File over app* is a philosophy.",
      ].join("\n")
    );
  });

  test("저자가 없으면 저자 줄을 생략한다 (인수 기준 2)", () => {
    expect(
      buildExportText({
        title: "Example Domain",
        author: null,
        url: "https://example.com",
        markdown: "본문",
      })
    ).toBe("# Example Domain\n\n- 출처: https://example.com\n\n본문");
  });
});

describe("buildHandoffText", () => {
  test("프롬프트가 있으면 프롬프트, 빈 줄, 내보내기 텍스트 순서다 (인수 기준 9)", () => {
    expect(buildHandoffText("요약해줘", "# 제목")).toBe("요약해줘\n\n# 제목");
  });

  test("프롬프트가 비어 있거나 공백뿐이면 내보내기 텍스트만 쓴다 (인수 기준 10, 11)", () => {
    expect(buildHandoffText("", "# 제목")).toBe("# 제목");
    expect(buildHandoffText("   ", "# 제목")).toBe("# 제목");
  });
});

describe("buildFileName", () => {
  test("한글 제목은 그대로 .md 파일 이름이 된다 (인수 기준 8)", () => {
    expect(buildFileName("로컬 우선 소프트웨어", "https://a.dev/x")).toBe(
      "로컬 우선 소프트웨어.md"
    );
  });

  test("파일 이름에 쓸 수 없는 문자는 바꾼다", () => {
    expect(buildFileName('a/b\\c:d*e?f"g<h>i|j', "https://a.dev")).toBe(
      "a-b-c-d-e-f-g-h-i-j.md"
    );
  });

  test("제목이 비어 있으면 도메인을 쓴다", () => {
    expect(buildFileName("  ", "https://www.example.com/a")).toBe(
      "example.com.md"
    );
  });
});
