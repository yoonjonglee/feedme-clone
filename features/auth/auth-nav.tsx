import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/supabase/server";

import { LogoutButton } from "./logout-button";

// Header auth state: signed out → sign-in link only; signed in → settings link + sign-out.
export async function AuthNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <nav aria-label="계정" className="flex items-center gap-1">
        <Link href="/auth/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          로그인
        </Link>
      </nav>
    );
  }

  return (
    <nav aria-label="계정" className="flex items-center gap-1">
      <Link href="/saved" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        저장한 글
      </Link>
      <Link href="/settings" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        설정
      </Link>
      <LogoutButton />
    </nav>
  );
}
