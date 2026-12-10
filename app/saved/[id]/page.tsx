import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeftIcon, CircleAlertIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { DeleteButton, formatSavedAt, SAVED_LIST_PATH } from "@/features/saved-articles";
import { getSavedArticle } from "@/features/saved-articles/server";
import { ConvertedPageView } from "@/features/url-to-markdown";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "저장한 글" };

export default async function SavedArticlePage({ params }: PageProps<"/saved/[id]">) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(`${SAVED_LIST_PATH}/${id}`)}`);

  // RLS returns nothing for another user's article, same as a missing one.
  const article = await getSavedArticle(id);

  return (
    <main className="mx-auto flex w-full max-w-180 flex-1 flex-col gap-5 px-4 py-5 pb-12 text-sm leading-relaxed break-keep wrap-anywhere">
      <div className="flex items-center justify-between gap-3">
        <Link href={SAVED_LIST_PATH} className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeftIcon data-icon="inline-start" />
          저장한 글
        </Link>
        {article && <DeleteButton id={article.id} />}
      </div>
      {article ? (
        <ConvertedPageView page={article} note={`${formatSavedAt(article.savedAt)}에 저장`} />
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia>
              <CircleAlertIcon className="size-7 text-muted-foreground" />
            </EmptyMedia>
            <EmptyTitle className="text-[15px] font-semibold">글을 찾을 수 없어요</EmptyTitle>
            <EmptyDescription>삭제했거나 이 계정에서 저장한 글이 아니에요.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href={SAVED_LIST_PATH} className={buttonVariants({ variant: "outline" })}>
              저장한 글로 돌아가기
            </Link>
          </EmptyContent>
        </Empty>
      )}
    </main>
  );
}
