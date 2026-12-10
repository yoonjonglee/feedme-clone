/** 저장한 글: 사용자가 직접 저장한 변환 결과의 스냅샷. */
export type SavedArticle = {
  id: string;
  url: string;
  title: string;
  author: string | null;
  markdown: string;
  savedAt: string;
};

/** 저장할 변환 결과. 화면에 보인 값 그대로다. */
export type ArticleSnapshot = Pick<SavedArticle, "url" | "title" | "author" | "markdown">;

export type SaveResult =
  | { status: "created" }
  | { status: "replaced" }
  | { status: "unauthenticated" }
  | { status: "error" };

export type DeleteResult = { status: "error" };
