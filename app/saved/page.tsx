import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckIcon } from "lucide-react";

import { SavedArticleList } from "@/features/saved-articles";
import { listSavedArticles } from "@/features/saved-articles/server";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "저장한 글" };

export default async function SavedPage({ searchParams }: PageProps<"/saved">) {
  // Authorize from the server-verified identity, not from client state.
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?next=/saved");

  const [articles, { deleted }] = await Promise.all([listSavedArticles(), searchParams]);

  return (
    <main className="mx-auto flex w-full max-w-180 flex-1 flex-col gap-5 px-4 py-5 pb-12 text-sm leading-relaxed break-keep wrap-anywhere">
      <header>
        <h1 className="font-heading text-[22px] leading-snug font-semibold tracking-tight max-sm:text-xl">
          저장한 글
        </h1>
        <p className="mt-1 text-muted-foreground">
          {articles.length
            ? `${articles.length}개 · 최근에 저장한 순서예요.`
            : "저장한 시점의 내용 그대로 다시 볼 수 있어요."}
        </p>
      </header>
      {deleted === "1" && (
        <p role="status" className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <CheckIcon className="size-4 text-foreground" />
          글을 삭제했어요.
        </p>
      )}
      <SavedArticleList articles={articles} />
    </main>
  );
}
