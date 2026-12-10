import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import Home from "@/app/page";

// Home reads the session on the server; render its resolved output signed out.
vi.mock("@/lib/supabase/server", () => ({ getCurrentUser: async () => null }));

test("홈 화면은 변환기 제목, 주소 입력란, 비활성 변환 버튼, 테마 토글을 보여준다", async () => {
  render(await Home());

  expect(
    screen.getByRole("heading", { level: 1, name: "URL을 Markdown으로" })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("textbox", { name: "웹 페이지 주소" })
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "변환" })).toBeDisabled();
  expect(
    screen.getByRole("button", { name: "다크 모드로 전환" })
  ).toBeInTheDocument();
  expect(screen.getByText("변환할 주소를 입력하세요")).toBeInTheDocument();
});
