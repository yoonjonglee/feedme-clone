import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { THEME_INIT_SCRIPT, ThemeToggle } from "./index";

function stubSystemTheme(dark: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("dark") ? dark : !dark,
    }))
  );
}

function runInitScript() {
  new Function(THEME_INIT_SCRIPT)();
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

afterEach(() => vi.unstubAllGlobals());

describe("첫 페인트 전에 실행되는 초기 테마 스크립트 (인수 기준 12)", () => {
  test("저장된 선택이 없으면 OS 설정을 따른다", () => {
    stubSystemTheme(true);
    runInitScript();
    expect(document.documentElement).toHaveClass("dark");

    document.documentElement.classList.remove("dark");
    stubSystemTheme(false);
    runInitScript();
    expect(document.documentElement).not.toHaveClass("dark");
  });

  test("저장된 선택이 OS 설정보다 우선한다", () => {
    stubSystemTheme(true);
    localStorage.setItem("theme", "light");
    runInitScript();
    expect(document.documentElement).not.toHaveClass("dark");

    stubSystemTheme(false);
    localStorage.setItem("theme", "dark");
    runInitScript();
    expect(document.documentElement).toHaveClass("dark");
  });
});

describe("ThemeToggle", () => {
  test("누르면 즉시 전환하고 선택을 저장한다 (인수 기준 12)", async () => {
    render(<ThemeToggle />);

    fireEvent.click(screen.getByRole("button", { name: "다크 모드로 전환" }));
    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("theme")).toBe("dark");

    // 버튼 라벨은 MutationObserver 알림 뒤에 바뀌므로 비동기로 기다린다.
    fireEvent.click(
      await screen.findByRole("button", { name: "라이트 모드로 전환" })
    );
    expect(document.documentElement).not.toHaveClass("dark");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  test("이미 다크 모드로 시작했다면 라이트 모드로 전환하는 버튼을 보인다", () => {
    document.documentElement.classList.add("dark");
    render(<ThemeToggle />);
    expect(
      screen.getByRole("button", { name: "라이트 모드로 전환" })
    ).toBeInTheDocument();
  });
});
