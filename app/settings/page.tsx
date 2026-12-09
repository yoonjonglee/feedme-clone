import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getProfile, SettingsForm } from "@/features/profile";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "설정" };

export default async function SettingsPage() {
  // Authorize from the server-verified identity, not from client state.
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?next=/settings");

  const profile = await getProfile(user.id);

  return (
    <main className="mx-auto flex w-full max-w-180 flex-1 flex-col gap-5 px-4 py-5 pb-12 text-sm">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medium tracking-normal">설정</CardTitle>
          <CardDescription>프로필의 표시 이름을 바꿀 수 있어요.</CardDescription>
        </CardHeader>
        <CardContent>
          {profile ? (
            <SettingsForm profile={profile} />
          ) : (
            <p className="text-muted-foreground">프로필을 찾지 못했어요.</p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
