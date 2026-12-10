import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { saveArticle } from "@/features/saved-articles/actions";
import type { SaveResult } from "@/features/saved-articles/types";

import { HomeConverter } from "./home-converter";

vi.mock("@/features/saved-articles/actions", () => ({
  saveArticle: vi.fn(),
  deleteSavedArticle: vi.fn(),
}));

const PAGE = {
  title: "File over app",
  author: "Steph Ango",
  url: "https://stephango.com/file-over-app",
  markdown: "*File over app* is a philosophy.",
};

const save = vi.mocked(saveArticle);

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(PAGE), { headers: { "content-type": "application/json" } }))
  );
  save.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function convert() {
  fireEvent.change(screen.getByRole("textbox", { name: "웹 페이지 주소" }), {
    target: { value: PAGE.url },
  });
  fireEvent.click(screen.getByRole("button", { name: /^변환/ }));
  await screen.findByRole("heading", { level: 2 });
}

function saveButton() {
  return screen.getByRole("button", { name: /^저장/ });
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

describe("저장 (로그인함)", () => {
  test("변환에 성공하면 내보내기 영역에 저장 버튼이 보인다 (수용 기준 1)", async () => {
    render(<HomeConverter signedIn />);
    await convert();
    const exportArea = screen.getByRole("region", { name: "내보내기" });
    expect(exportArea).toContainElement(saveButton());
    expect(saveButton()).toHaveTextContent("저장");
    expect(saveButton()).toBeEnabled();
  });

  test("저장하면 화면에 보인 제목·저자·URL·Markdown을 그대로 넘기고 저장했어요와 목록 링크를 보인다 (수용 기준 2)", async () => {
    save.mockResolvedValue({ status: "created" });
    render(<HomeConverter signedIn />);
    await convert();
    fireEvent.click(saveButton());

    expect(await screen.findByText("저장했어요.")).toBeInTheDocument();
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(PAGE);
    expect(screen.getByRole("link", { name: "저장한 글 보기" })).toHaveAttribute("href", "/saved");
  });

  test("이미 저장한 URL을 다시 저장하면 최신 내용으로 바꿨다고 알린다 (수용 기준 3)", async () => {
    save.mockResolvedValue({ status: "replaced" });
    render(<HomeConverter signedIn />);
    await convert();
    fireEvent.click(saveButton());

    expect(await screen.findByText("저장한 글을 최신 내용으로 바꿨어요.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "저장한 글 보기" })).toHaveAttribute("href", "/saved");
  });

  test("저장 중에는 버튼이 비활성이고 진행 중임을 보이며, 성공하면 저장됨으로 바뀌어 다시 누를 수 없다 (수용 기준 4, 5)", async () => {
    const pending = deferred<SaveResult>();
    save.mockReturnValue(pending.promise);
    render(<HomeConverter signedIn />);
    await convert();
    fireEvent.click(saveButton());

    expect(saveButton()).toBeDisabled();
    expect(saveButton()).toHaveTextContent("저장 중…");

    await act(async () => pending.resolve({ status: "created" }));
    expect(saveButton()).toHaveTextContent("저장됨");
    expect(saveButton()).toBeDisabled();
    fireEvent.click(saveButton());
    expect(save).toHaveBeenCalledTimes(1);
  });

  test("새로 변환하거나 지우면 저장됨이 다시 저장으로 돌아온다 (수용 기준 4)", async () => {
    save.mockResolvedValue({ status: "created" });
    render(<HomeConverter signedIn />);
    await convert();
    fireEvent.click(saveButton());
    await waitFor(() => expect(saveButton()).toHaveTextContent("저장됨"));

    await convert();
    expect(saveButton()).toHaveTextContent(/^저장$/);
    expect(saveButton()).toBeEnabled();

    fireEvent.click(saveButton());
    await waitFor(() => expect(saveButton()).toHaveTextContent("저장됨"));
    fireEvent.click(screen.getByRole("button", { name: "지우기" }));
    await convert();
    expect(saveButton()).toHaveTextContent(/^저장$/);
  });

  test("저장에 실패하면 다시 시도하라고 알리고 버튼과 변환 결과는 그대로 남는다 (수용 기준 6)", async () => {
    save.mockResolvedValue({ status: "error" });
    render(<HomeConverter signedIn />);
    await convert();
    fireEvent.click(saveButton());

    expect(await screen.findByText("저장하지 못했어요. 다시 시도하세요.")).toBeInTheDocument();
    expect(saveButton()).toBeEnabled();
    expect(saveButton()).toHaveTextContent(/^저장$/);
    expect(screen.getByRole("heading", { level: 2, name: PAGE.title })).toBeInTheDocument();
  });

  test("저장하는 동안 로그인이 풀려 있었다면 로그인 안내와 로그인 링크를 보인다 (수용 기준 7)", async () => {
    save.mockResolvedValue({ status: "unauthenticated" });
    render(<HomeConverter signedIn />);
    await convert();
    fireEvent.click(saveButton());

    expect(await screen.findByText("로그인하면 저장할 수 있어요.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "로그인" })).toHaveAttribute("href", "/auth/login?next=%2F");
    expect(saveButton()).toBeEnabled();
  });
});

describe("저장 (로그인하지 않음)", () => {
  test("저장 버튼은 보이지만 누르면 저장하지 않고 로그인 안내와 링크를 보인다 (수용 기준 9)", async () => {
    render(<HomeConverter signedIn={false} />);
    await convert();
    fireEvent.click(saveButton());

    expect(await screen.findByText("로그인하면 저장할 수 있어요.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "로그인" })).toHaveAttribute("href", "/auth/login?next=%2F");
    expect(save).not.toHaveBeenCalled();
  });
});
