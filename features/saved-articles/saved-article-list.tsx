import Link from "next/link";
import { BookmarkIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import { hostOf } from "@/lib/host";

import { formatSavedAt } from "./format";
import { savedArticlePath } from "./paths";
import type { SavedArticle } from "./types";

/** 받은 순서(최근 저장순)대로 그린다. 정렬은 조회가 맡는다. */
export function SavedArticleList({ articles, now }: { articles: SavedArticle[]; now?: Date }) {
  if (!articles.length) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia>
            <BookmarkIcon className="size-7 text-muted-foreground" />
          </EmptyMedia>
          <EmptyTitle className="text-[15px] font-semibold">아직 저장한 글이 없어요</EmptyTitle>
          <EmptyDescription>변환한 글에서 저장을 누르면 여기에 모여요.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/" className={buttonVariants()}>
            글 변환하러 가기
          </Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <Card className="gap-0 py-0">
      <ul>
        {articles.map((article) => (
          <li key={article.id} className="border-t first:border-t-0">
            <Link
              href={savedArticlePath(article.id)}
              className="block px-4 py-3.5 transition-colors hover:bg-muted/70 sm:px-5"
            >
              <span className="block text-[15px] leading-snug font-semibold">{article.title}</span>
              <span className="mt-0.5 block text-[13px] text-muted-foreground">
                {[hostOf(article.url), article.author, `${formatSavedAt(article.savedAt, now)} 저장`]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
