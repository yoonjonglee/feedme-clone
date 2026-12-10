import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

import { ConvertedPageView } from "./index";

const PAGE = {
  title: "File over app",
  author: "Steph Ango",
  url: "https://stephango.com/file-over-app",
  markdown: "*File over app* is a philosophy.",
};

let writeText: ReturnType<typeof vi.fn>;
beforeEach(() => {
  writeText = vi.fn(async () => undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

test("이미 가진 결과를 같은 카드로 보이고 보조 줄을 붙이며, 복사는 변환 직후와 같은 텍스트다 (수용 기준 15, 16)", async () => {
  render(<ConvertedPageView page={PAGE} note="12월 9일 오후 3:42에 저장" />);

  expect(screen.getByRole("heading", { level: 2, name: "File over app" })).toBeInTheDocument();
  expect(screen.getByText("12월 9일 오후 3:42에 저장")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^저장/ })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "없음" })).toHaveAttribute("aria-pressed", "true");

  fireEvent.click(screen.getByRole("button", { name: "복사하기" }));
  await screen.findByText("복사했어요");
  expect(writeText).toHaveBeenCalledWith(
    "# File over app\n\n- 저자: Steph Ango\n- 출처: https://stephango.com/file-over-app\n\n*File over app* is a philosophy."
  );
});
