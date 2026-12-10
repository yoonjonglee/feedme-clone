import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { SavedArticleList } from "./saved-article-list";
import type { SavedArticle } from "./types";

const NOW = new Date("2026-12-10T01:20:00Z");

const ARTICLES: SavedArticle[] = [
  {
    id: "7d0c4f9e-1111-4a3b-9c2d-000000000001",
    url: "https://www.stephango.com/file-over-app",
    title: "File over app",
    author: "Steph Ango",
    markdown: "body",
    savedAt: "2026-12-10T01:21:00Z",
  },
  {
    id: "7d0c4f9e-1111-4a3b-9c2d-000000000002",
    url: "https://en.wikipedia.org/wiki/Markdown",
    title: "Markdown - Wikipedia",
    author: null,
    markdown: "body",
    savedAt: "2026-12-08T00:05:00Z",
  },
];

describe("저장한 글 목록", () => {
  test("받은 순서대로 제목, 호스트, 저장 시각을 보이고 각 글 화면으로 연결한다 (수용 기준 12, 15)", () => {
    render(<SavedArticleList articles={ARTICLES} now={NOW} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);

    const first = within(items[0]);
    expect(first.getByRole("link", { name: /File over app/ })).toHaveAttribute(
      "href",
      "/saved/7d0c4f9e-1111-4a3b-9c2d-000000000001"
    );
    expect(items[0]).toHaveTextContent("stephango.com · Steph Ango · 오늘 오전 10:21 저장");
    expect(items[1]).toHaveTextContent("Markdown - Wikipedia");
    expect(items[1]).toHaveTextContent("en.wikipedia.org · 12월 8일 오전 9:05 저장");
  });

  test("글이 없으면 빈 상태와 홈으로 가는 링크를 보인다 (수용 기준 13)", () => {
    render(<SavedArticleList articles={[]} now={NOW} />);
    expect(screen.getByText("아직 저장한 글이 없어요")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "글 변환하러 가기" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });
});
