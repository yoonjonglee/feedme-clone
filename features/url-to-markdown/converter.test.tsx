import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Converter } from "./index";
import type { ConvertedPage } from "./types";

const PAGE: ConvertedPage = {
  title: "File over app",
  author: "Steph Ango",
  url: "https://stephango.com/file-over-app",
  markdown: "*File over app* is a philosophy.",
};

const EXPORT_TEXT =
  "# File over app\n\n- 저자: Steph Ango\n- 출처: https://stephango.com/file-over-app\n\n*File over app* is a philosophy.";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

let fetchMock: ReturnType<typeof vi.fn>;
let writeText: ReturnType<typeof vi.fn>;
let openSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  fetchMock = vi.fn(async () => json(PAGE));
  vi.stubGlobal("fetch", fetchMock);
  writeText = vi.fn(async () => undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function urlInput() {
  return screen.getByRole("textbox", { name: "웹 페이지 주소" });
}

function convertButton() {
  return screen.getByRole("button", { name: /^변환/ });
}

async function convert(url = "https://stephango.com/file-over-app") {
  fireEvent.change(urlInput(), { target: { value: url } });
  fireEvent.click(convertButton());
  await screen.findByRole("heading", { level: 2 });
}

describe("입력", () => {
  test("비어 있으면 변환 버튼은 비활성이고 입력하면 활성이다 (인수 기준 4)", () => {
    render(<Converter />);
    expect(convertButton()).toBeDisabled();

    fireEvent.change(urlInput(), { target: { value: "example.com" } });
    expect(convertButton()).toBeEnabled();
  });

  test("http(s)가 아닌 입력은 요청 없이 입력란 아래에 오류를 보인다 (인수 기준 4)", () => {
    render(<Converter />);

    for (const bad of ["ftp://x", "not a url"]) {
      fireEvent.change(urlInput(), { target: { value: bad } });
      fireEvent.click(convertButton());
      expect(screen.getByRole("alert")).toHaveTextContent(
        "http 또는 https 주소를 입력해 주세요"
      );
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("스킴 없는 example.com/a는 https://를 붙여 요청한다 (인수 기준 4)", async () => {
    render(<Converter />);
    await convert("example.com/a");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [path, init] = fetchMock.mock.calls[0];
    expect(path).toBe("/api/convert");
    expect(JSON.parse(init.body)).toEqual({ url: "https://example.com/a" });
  });
});

describe("변환 결과", () => {
  test("제목, 저자, 원본 링크를 헤더로 보여주고 본문을 서식대로 렌더링한다 (인수 기준 1)", async () => {
    render(<Converter />);
    await convert();

    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "File over app"
    );
    expect(screen.getByText("Steph Ango")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /stephango\.com/ })
    ).toHaveAttribute("href", "https://stephango.com/file-over-app");
    // *기울임*이 <em>으로 렌더링되고 기호는 남지 않는다.
    expect(screen.getByText("File over app", { selector: "em" })).toBeVisible();
    expect(document.body.textContent).not.toContain("*File over app*");
  });

  test("저자가 없으면 저자 줄을 그리지 않는다 (인수 기준 2)", async () => {
    fetchMock.mockResolvedValue(
      json({
        title: "Example Domain",
        author: null,
        url: "https://example.com",
        markdown: "본문입니다.",
      })
    );
    render(<Converter />);
    await convert("https://example.com");

    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Example Domain"
    );
    expect(screen.queryByText("null")).not.toBeInTheDocument();
    expect(screen.queryByText("·")).not.toBeInTheDocument();
  });

  test("제목 계층, 굵게, 링크, 표, 각주를 서식으로 보여주고 HTML은 렌더링하지 않는다 (인수 기준 3)", async () => {
    fetchMock.mockResolvedValue(
      json({
        ...PAGE,
        markdown: [
          "## 소제목",
          "",
          "**Markdown**[^10] 은 [링크](https://a.dev/x) 입니다.<script>window.__pwned = 1</script> <b>raw</b>",
          "",
          "| 이름 | 값 |",
          "| --- | --- |",
          "| a | 1 |",
          "",
          "[^10]: 각주 내용",
        ].join("\n"),
      })
    );
    render(<Converter />);
    await convert();

    expect(
      screen.getByRole("heading", { level: 3, name: "소제목" })
    ).toBeInTheDocument();
    expect(screen.getByText("Markdown", { selector: "strong" })).toBeVisible();
    expect(screen.getByRole("link", { name: "링크" })).toHaveAttribute(
      "href",
      "https://a.dev/x"
    );
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("각주 내용")).toBeInTheDocument();

    const text = document.body.textContent ?? "";
    expect(text).not.toContain("**");
    expect(text).not.toContain("[^");
    expect(document.querySelector("article script")).toBeNull();
    expect(text).not.toContain("<b>");
    expect((window as unknown as { __pwned?: number }).__pwned).toBeUndefined();
  });

  test("카드는 헤더, 내보내기 영역, 본문 순서다 (인수 기준 14)", async () => {
    render(<Converter />);
    await convert();

    const heading = screen.getByRole("heading", { level: 2 });
    const exportRegion = screen.getByRole("region", { name: "내보내기" });
    const body = screen.getByText("File over app", { selector: "em" });
    expect(
      heading.compareDocumentPosition(exportRegion) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      exportRegion.compareDocumentPosition(body) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  test("변환 중에는 로딩을 보이고 같은 요청을 다시 보내지 않는다 (동작 2)", async () => {
    let resolve!: (r: Response) => void;
    fetchMock.mockReturnValue(new Promise<Response>((r) => (resolve = r)));
    render(<Converter />);

    fireEvent.change(urlInput(), { target: { value: "example.com" } });
    fireEvent.click(convertButton());
    expect(screen.getByLabelText("변환 중")).toHaveAttribute("aria-busy", "true");
    expect(convertButton()).toBeDisabled();

    fireEvent.submit(urlInput().closest("form")!);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => resolve(json(PAGE)));
    await screen.findByRole("heading", { level: 2 });
  });
});

describe("오류", () => {
  test.each([
    ["fetch-failed", "페이지를 가져오지 못했어요", "서버가 404로 응답했어요."],
    ["not-html", "웹 페이지가 아니에요", "이 주소는 PDF 파일이에요."],
    ["empty", "추출할 본문이 없어요", "본문을 찾지 못했어요."],
  ])(
    "%s 오류는 구분된 제목과 원인 문장을 보이고 이전 결과를 지운다 (인수 기준 5)",
    async (kind, title, detail) => {
      render(<Converter />);
      await convert();
      expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();

      fetchMock.mockResolvedValue(json({ kind, detail }, 502));
      fireEvent.change(urlInput(), { target: { value: "example.com/x" } });
      fireEvent.click(convertButton());

      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent(title);
      expect(alert).toHaveTextContent(detail);
      expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
      expect(screen.queryByText("File over app")).toBeNull();

      // URL을 고쳐 다시 변환할 수 있다.
      fetchMock.mockResolvedValue(json(PAGE));
      fireEvent.change(urlInput(), { target: { value: "example.com/y" } });
      fireEvent.click(convertButton());
      await screen.findByRole("heading", { level: 2 });
    }
  );

  test("서버에 연결하지 못해도 가져오기 실패로 보여준다", async () => {
    fetchMock.mockRejectedValue(new TypeError("network"));
    render(<Converter />);
    fireEvent.change(urlInput(), { target: { value: "example.com" } });
    fireEvent.click(convertButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "페이지를 가져오지 못했어요"
    );
  });
});

describe("지우기", () => {
  test("URL, 결과, 오류, 프롬프트 선택, 직접 입력을 모두 처음 상태로 되돌린다 (인수 기준 6)", async () => {
    render(<Converter />);
    await convert();
    fireEvent.click(screen.getByRole("button", { name: "직접 입력" }));
    fireEvent.change(screen.getByLabelText("직접 입력한 프롬프트"), {
      target: { value: "세 줄로" },
    });

    fireEvent.click(screen.getByRole("button", { name: /지우기/ }));

    expect(urlInput()).toHaveValue("");
    expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
    expect(screen.getByText("변환할 주소를 입력하세요")).toBeInTheDocument();

    // 다시 변환하면 프롬프트는 "없음"이고 직접 입력은 비어 있다.
    await convert();
    expect(screen.getByRole("button", { name: "없음" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.queryByLabelText("직접 입력한 프롬프트")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "직접 입력" }));
    expect(screen.getByLabelText("직접 입력한 프롬프트")).toHaveValue("");
  });

  test("변환 중에 지우면 늦게 온 응답이 화면을 되살리지 않는다", async () => {
    let resolve!: (r: Response) => void;
    fetchMock.mockReturnValue(new Promise<Response>((r) => (resolve = r)));
    render(<Converter />);
    fireEvent.change(urlInput(), { target: { value: "example.com" } });
    fireEvent.click(convertButton());

    fireEvent.click(screen.getByRole("button", { name: /지우기/ }));
    await act(async () => resolve(json(PAGE)));

    expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
    expect(screen.getByText("변환할 주소를 입력하세요")).toBeInTheDocument();
  });
});

describe("내보내기", () => {
  test("복사하기는 내보내기 텍스트만 정확히 복사하고 알려준다 (인수 기준 7)", async () => {
    render(<Converter />);
    await convert();
    fireEvent.click(screen.getByRole("button", { name: "요약해줘" }));

    fireEvent.click(screen.getByRole("button", { name: /복사하기/ }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith(EXPORT_TEXT));
    expect(await screen.findByRole("status")).toHaveTextContent("복사했어요");
  });

  test(".md 다운로드는 복사와 같은 내용을 제목에서 만든 파일 이름으로 받는다 (인수 기준 8)", async () => {
    const blobs: Blob[] = [];
    URL.createObjectURL = vi.fn((blob: Blob) => {
      blobs.push(blob);
      return "blob:test";
    });
    URL.revokeObjectURL = vi.fn();
    let downloadName = "";
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      downloadName = this.download;
    });
    fetchMock.mockResolvedValue(
      json({ ...PAGE, title: "로컬 우선: 파일이 앱보다 오래 갑니다" })
    );
    render(<Converter />);
    await convert();

    fireEvent.click(screen.getByRole("button", { name: /\.md 다운로드/ }));

    expect(downloadName).toBe("로컬 우선- 파일이 앱보다 오래 갑니다.md");
    expect(blobs).toHaveLength(1);
    expect(blobs[0].type).toContain("text/markdown");
    const text = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.readAsText(blobs[0]);
    });
    expect(text).toBe(
      EXPORT_TEXT.replace("# File over app", "# 로컬 우선: 파일이 앱보다 오래 갑니다")
    );
  });

  test.each([
    ["Claude로 열기", "https://claude.ai/new", "Claude"],
    ["ChatGPT로 열기", "https://chatgpt.com/", "ChatGPT"],
  ])(
    "프롬프트 요약해줘 + %s: 클립보드에 프롬프트와 본문을 담고 새 탭을 연다 (인수 기준 9)",
    async (label, target, service) => {
      render(<Converter />);
      await convert();
      fireEvent.click(screen.getByRole("button", { name: "요약해줘" }));

      fireEvent.click(screen.getByRole("button", { name: new RegExp(label) }));

      await waitFor(() => expect(openSpy).toHaveBeenCalledTimes(1));
      expect(writeText).toHaveBeenCalledWith(`요약해줘\n\n${EXPORT_TEXT}`);
      expect(openSpy).toHaveBeenCalledWith(target, "_blank", "noopener");
      // 본문은 URL에 싣지 않는다.
      expect(String(openSpy.mock.calls[0][0])).not.toContain("?");
      expect(await screen.findByRole("status")).toHaveTextContent(
        `${service} 새 채팅에 붙여넣으세요`
      );
    }
  );

  test("프롬프트가 없음이면 클립보드는 내보내기 텍스트만 담는다 (인수 기준 10)", async () => {
    render(<Converter />);
    await convert();

    fireEvent.click(screen.getByRole("button", { name: /Claude로 열기/ }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith(EXPORT_TEXT));
  });

  test("직접 입력을 고르면 입력란이 나타나 그 문구가 앞에 붙고, 다른 선택지를 고르면 사라진다 (인수 기준 11)", async () => {
    render(<Converter />);
    await convert();
    expect(screen.queryByLabelText("직접 입력한 프롬프트")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "직접 입력" }));
    fireEvent.change(screen.getByLabelText("직접 입력한 프롬프트"), {
      target: { value: "핵심만 세 줄로 정리해줘" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Claude로 열기/ }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(
        `핵심만 세 줄로 정리해줘\n\n${EXPORT_TEXT}`
      )
    );

    fireEvent.click(screen.getByRole("button", { name: "쉽게 설명해줘" }));
    expect(screen.queryByLabelText("직접 입력한 프롬프트")).toBeNull();
  });

  test("직접 입력이 비어 있으면 없음과 같이 취급한다 (동작 5)", async () => {
    render(<Converter />);
    await convert();
    fireEvent.click(screen.getByRole("button", { name: "직접 입력" }));

    fireEvent.click(screen.getByRole("button", { name: /ChatGPT로 열기/ }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith(EXPORT_TEXT));
  });

  test("프롬프트는 하나만 선택되고 선택된 항목을 다시 눌러도 해제되지 않는다 (동작 5)", async () => {
    render(<Converter />);
    await convert();

    fireEvent.click(screen.getByRole("button", { name: "요약해줘" }));
    fireEvent.click(screen.getByRole("button", { name: "요약해줘" }));

    const pressed = screen
      .getAllByRole("button")
      .filter((b) => b.getAttribute("aria-pressed") === "true");
    expect(pressed.map((b) => b.textContent)).toEqual(["요약해줘"]);
  });

  test("클립보드 복사에 실패하면 서비스를 열지 않고 실패를 알린다 (동작 4)", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    render(<Converter />);
    await convert();

    fireEvent.click(screen.getByRole("button", { name: /Claude로 열기/ }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "복사하지 못했어요"
    );
    expect(openSpy).not.toHaveBeenCalled();
  });
});
