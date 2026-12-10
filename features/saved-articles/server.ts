import { createClient } from "@/lib/supabase/server";

import type { SavedArticle } from "./types";

type Row = {
  id: string;
  url: string;
  title: string;
  author: string | null;
  markdown: string;
  saved_at: string;
};

const COLUMNS = "id, url, title, author, markdown, saved_at";

const toArticle = (row: Row): SavedArticle => ({
  id: row.id,
  url: row.url,
  title: row.title,
  author: row.author,
  markdown: row.markdown,
  savedAt: row.saved_at,
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// RLS limits every read to the signed-in user's own rows.
export async function listSavedArticles(): Promise<SavedArticle[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_articles")
    .select(COLUMNS)
    .order("saved_at", { ascending: false });
  if (error) throw error;
  return (data as Row[]).map(toArticle);
}

/** 없거나 다른 사용자의 글이면 null. */
export async function getSavedArticle(id: string): Promise<SavedArticle | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_articles")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? toArticle(data as Row) : null;
}
