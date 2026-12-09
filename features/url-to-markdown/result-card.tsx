import { ExternalLinkIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { ExportPanel } from "./export-panel";
import { MarkdownBody } from "./markdown-body";
import type { PromptSelection } from "./prompts";
import type { ConvertedPage } from "./types";
import { hostOf } from "./url";

/** 결과 카드: 헤더 → 내보내기 영역 → 렌더링된 본문 순서. */
export function ResultCard({
  page,
  prompt,
  onPromptChange,
}: {
  page: ConvertedPage;
  prompt: PromptSelection;
  onPromptChange: (prompt: PromptSelection) => void;
}) {
  return (
    <Card className="gap-0 py-0 [--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(5)]">
      <CardHeader className="py-5">
        <CardTitle
          role="heading"
          aria-level={2}
          className="text-xl leading-snug font-semibold tracking-tight text-balance"
        >
          {page.title}
        </CardTitle>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
          {page.author && (
            <>
              <span>{page.author}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <a
            href={page.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-3"
          >
            {hostOf(page.url)}
            <ExternalLinkIcon className="size-3" aria-hidden="true" />
          </a>
        </div>
      </CardHeader>
      <ExportPanel
        page={page}
        prompt={prompt}
        onPromptChange={onPromptChange}
      />
      <CardContent className="pt-5 pb-7">
        <MarkdownBody markdown={page.markdown} />
      </CardContent>
    </Card>
  );
}
