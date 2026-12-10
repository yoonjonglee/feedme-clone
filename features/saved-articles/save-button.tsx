"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { BookmarkCheckIcon, BookmarkIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { saveArticle } from "./actions";
import { SAVED_LIST_PATH } from "./paths";
import type { ArticleSnapshot } from "./types";

// 로그인 화면으로 가면 지금 변환 결과는 남지 않으므로 홈으로 돌아온다(저장하지 않는 원칙).
const LOGIN_HREF = `/auth/login?next=${encodeURIComponent("/")}`;

type Phase = "idle" | "saving" | "saved";

/** 저장 결과를 알릴 곳. persist면 다음 안내가 올 때까지 남긴다. */
export type SaveNotify = (
  feedback: { ok: boolean; message: ReactNode },
  options?: { persist?: boolean }
) => void;

/** 변환 결과를 계정에 저장한다. 결과가 바뀌면 다시 그려져 처음 상태로 돌아간다. */
export function SaveButton({
  snapshot,
  signedIn,
  notify,
}: {
  snapshot: ArticleSnapshot;
  signedIn: boolean;
  notify: SaveNotify;
}) {
  const [phase, setPhase] = useState<Phase>("idle");

  function askToLogIn() {
    notify(
      {
        ok: false,
        message: (
          <>
            로그인하면 저장할 수 있어요.{" "}
            <Link href={LOGIN_HREF} className="font-medium text-foreground underline underline-offset-3">
              로그인
            </Link>
          </>
        ),
      },
      { persist: true }
    );
  }

  async function save() {
    if (!signedIn) return askToLogIn();

    setPhase("saving");
    const { url, title, author, markdown } = snapshot;
    const result = await saveArticle({ url, title, author, markdown }).catch(
      () => ({ status: "error" }) as const
    );

    if (result.status === "created" || result.status === "replaced") {
      setPhase("saved");
      notify(
        {
          ok: true,
          message: (
            <>
              {result.status === "created" ? "저장했어요." : "저장한 글을 최신 내용으로 바꿨어요."}{" "}
              <Link href={SAVED_LIST_PATH} className="font-medium text-foreground underline underline-offset-3">
                저장한 글 보기
              </Link>
            </>
          ),
        },
        { persist: true }
      );
      return;
    }

    setPhase("idle");
    if (result.status === "unauthenticated") return askToLogIn();
    notify({ ok: false, message: "저장하지 못했어요. 다시 시도하세요." }, { persist: true });
  }

  return (
    <Button variant="outline" onClick={save} disabled={phase !== "idle"}>
      {phase === "saving" && <Spinner aria-hidden="true" role="presentation" data-icon="inline-start" />}
      {phase === "saved" && <BookmarkCheckIcon data-icon="inline-start" />}
      {phase === "idle" && <BookmarkIcon data-icon="inline-start" />}
      {phase === "saving" ? "저장 중…" : phase === "saved" ? "저장됨" : "저장"}
    </Button>
  );
}
