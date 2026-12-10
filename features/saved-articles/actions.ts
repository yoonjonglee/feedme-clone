"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient, getCurrentUser } from "@/lib/supabase/server";

import { SAVED_LIST_PATH } from "./paths";
import type { ArticleSnapshot, DeleteResult, SaveResult } from "./types";

function isSnapshot(value: ArticleSnapshot): boolean {
  return (
    typeof value?.title === "string" &&
    value.title.trim() !== "" &&
    typeof value.markdown === "string" &&
    (value.author === null || typeof value.author === "string") &&
    typeof value.url === "string" &&
    /^https?:\/\//i.test(value.url)
  );
}

/** 사용자와 URL 한 쌍에 하나만 둔다. 같은 URL이면 내용과 저장 시각을 교체한다. */
export async function saveArticle(snapshot: ArticleSnapshot): Promise<SaveResult> {
  const user = await getCurrentUser();
  if (!user) return { status: "unauthenticated" };
  if (!isSnapshot(snapshot)) return { status: "error" };

  const { url, title, author, markdown } = snapshot;
  const supabase = await createClient();

  // RLS limits both statements to the signed-in user's rows.
  const replaced = await supabase
    .from("saved_articles")
    .update({ title, author, markdown, saved_at: new Date().toISOString() })
    .eq("url", url)
    .select("id");
  if (replaced.error) return { status: "error" };

  let status: SaveResult["status"] = "replaced";
  if (!replaced.data.length) {
    const created = await supabase.from("saved_articles").insert({ url, title, author, markdown });
    if (created.error) return { status: "error" };
    status = "created";
  }

  revalidatePath(SAVED_LIST_PATH, "layout");
  return { status };
}

/** 본인 글만 지운다(RLS). 성공하면 목록으로 돌아간다. */
export async function deleteSavedArticle(id: string): Promise<DeleteResult> {
  const user = await getCurrentUser();
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(SAVED_LIST_PATH)}`);

  const supabase = await createClient();
  const { error } = await supabase.from("saved_articles").delete().eq("id", id);
  if (error) return { status: "error" };

  revalidatePath(SAVED_LIST_PATH, "layout");
  redirect(`${SAVED_LIST_PATH}?deleted=1`);
}
