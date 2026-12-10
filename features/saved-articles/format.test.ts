import { describe, expect, test } from "vitest";

import { formatSavedAt } from "./format";

// 기준 시각: 2026-12-10 10:20 (한국 시간)
const NOW = new Date("2026-12-10T01:20:00Z");

describe("저장 시각 표기 (수용 기준 12)", () => {
  test("오늘 저장한 글은 오늘과 시각만 보인다", () => {
    expect(formatSavedAt("2026-12-10T01:21:00Z", NOW)).toBe("오늘 오전 10:21");
  });

  test("다른 날은 월·일과 오전/오후 시각을 보인다", () => {
    expect(formatSavedAt("2026-12-09T06:42:00Z", NOW)).toBe("12월 9일 오후 3:42");
  });

  test("자정과 정오를 12시로 적는다", () => {
    expect(formatSavedAt("2026-11-01T15:05:00Z", NOW)).toBe("11월 2일 오전 12:05");
    expect(formatSavedAt("2026-11-02T03:00:00Z", NOW)).toBe("11월 2일 오후 12:00");
  });

  test("올해가 아니면 연도를 앞에 붙인다", () => {
    expect(formatSavedAt("2025-12-31T14:59:00Z", NOW)).toBe("2025년 12월 31일 오후 11:59");
  });
});
