"use server";

import { revalidatePath } from "next/cache";

import { createClient, getCurrentUser } from "@/lib/supabase/server";

export type UpdateDisplayNameState = { status: "idle" | "saved" | "error"; message?: string };

const MAX_DISPLAY_NAME = 50;

export async function updateDisplayName(
  _prev: UpdateDisplayNameState,
  formData: FormData
): Promise<UpdateDisplayNameState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "로그인이 필요해요." };

  const raw = String(formData.get("display_name") ?? "").trim();
  if (raw.length > MAX_DISPLAY_NAME) {
    return { status: "error", message: `표시 이름은 ${MAX_DISPLAY_NAME}자까지 쓸 수 있어요.` };
  }

  const supabase = await createClient();
  // updated_at is moved forward by a database trigger, not here.
  const { data, error } = await supabase
    .from("profiles")
    .update({ display_name: raw || null })
    .eq("id", user.id)
    .select("id");

  if (error) return { status: "error", message: error.message };
  if (!data?.length) return { status: "error", message: "프로필을 찾지 못했어요." };

  revalidatePath("/settings");
  return { status: "saved" };
}
