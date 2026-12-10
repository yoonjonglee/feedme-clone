"use client";

import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import {
  CheckIcon,
  CircleAlertIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  buildExportText,
  buildFileName,
  buildHandoffText,
} from "./export-text";
import {
  PROMPT_OPTIONS,
  promptText,
  type PromptId,
  type PromptSelection,
} from "./prompts";
import type { ConvertedPage } from "./types";

const LLM_SERVICES = [
  { name: "ChatGPT", href: "https://chatgpt.com/" },
  { name: "Claude", href: "https://claude.ai/new" },
] as const;

type Feedback = { ok: boolean; message: ReactNode };

/** 내보내기 안내를 띄운다. persist면 다음 안내가 올 때까지 남는다. */
export type Notify = (feedback: Feedback, options?: { persist?: boolean }) => void;

const NotifyContext = createContext<Notify>(() => {});

/** 내보내기 영역에 끼워 넣은 동작이 같은 안내 줄을 쓰게 한다. */
export function useExportNotify(): Notify {
  return use(NotifyContext);
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

const COPY_FAILED = "복사하지 못했어요. 브라우저 권한을 확인하세요.";

/** 프롬프트 선택과 내보내기 버튼. 결과가 나오면 본문 위에 놓인다. */
export function ExportPanel({
  page,
  prompt,
  onPromptChange,
  action,
}: {
  page: ConvertedPage;
  prompt: PromptSelection;
  onPromptChange: (prompt: PromptSelection) => void;
  /** 상위에서 끼워 넣는 추가 동작. 복사하기·.md 다운로드 묶음 끝에 놓인다. */
  action?: ReactNode;
}) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function notify(next: Feedback, ms: number | null) {
    clearTimeout(timer.current);
    setFeedback(next);
    if (ms !== null) timer.current = setTimeout(() => setFeedback(null), ms);
  }

  const notifyFromAction: Notify = (next, options) =>
    notify(next, options?.persist ? null : 3000);

  const exportText = buildExportText(page);

  async function copy() {
    notify(
      (await copyToClipboard(exportText))
        ? { ok: true, message: "복사했어요" }
        : { ok: false, message: COPY_FAILED },
      3000
    );
  }

  function download() {
    const name = buildFileName(page.title, page.url);
    const objectUrl = URL.createObjectURL(
      new Blob([exportText], { type: "text/markdown;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    // 브라우저가 blob을 읽기 전에 해제하면 다운로드가 취소되므로 잠시 뒤에 해제한다.
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    notify({ ok: true, message: `${name} 파일을 받았어요` }, 3000);
  }

  // 클립보드 복사가 끝나야 서비스를 연다. 본문은 URL이 아니라 클립보드로 넘긴다.
  async function openIn(service: (typeof LLM_SERVICES)[number]) {
    const copied = await copyToClipboard(
      buildHandoffText(promptText(prompt), exportText)
    );
    if (!copied) {
      notify({ ok: false, message: COPY_FAILED }, 6000);
      return;
    }
    window.open(service.href, "_blank", "noopener");
    notify(
      {
        ok: true,
        message: `복사했어요. ${service.name} 새 채팅에 붙여넣으세요 (Ctrl/Cmd+V).`,
      },
      6000
    );
  }

  return (
    <section
      aria-label="내보내기"
      className="flex flex-col gap-3.5 border-y bg-muted/50 px-(--card-spacing) py-4"
    >
      <div className="flex flex-col gap-2">
        <div id="prompt-label" className="text-sm font-medium">
          프롬프트
          <span className="ml-1.5 font-normal text-muted-foreground">
            ChatGPT·Claude로 열 때만 앞에 붙어요
          </span>
        </div>
        <ToggleGroup
          aria-labelledby="prompt-label"
          variant="outline"
          size="sm"
          spacing={1.5}
          className="flex-wrap"
          value={[prompt.id]}
          // 하나는 항상 선택된 상태를 유지한다(선택된 항목을 다시 눌러도 해제하지 않음).
          onValueChange={(value) => {
            const id = value[0] as PromptId | undefined;
            if (id) onPromptChange({ ...prompt, id });
          }}
        >
          {PROMPT_OPTIONS.map((option) => (
            <ToggleGroupItem
              key={option.id}
              value={option.id}
              className="aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {prompt.id === "custom" && (
          <Input
            autoFocus
            aria-label="직접 입력한 프롬프트"
            placeholder="예: 핵심만 세 줄로 정리해줘"
            autoComplete="off"
            value={prompt.custom}
            onChange={(event) =>
              onPromptChange({ ...prompt, custom: event.target.value })
            }
          />
        )}
      </div>

      <div className="flex flex-wrap justify-between gap-x-4 gap-y-2">
        <ButtonGroup>
          <Button variant="outline" onClick={copy}>
            <CopyIcon data-icon="inline-start" />
            복사하기
          </Button>
          <Button variant="outline" onClick={download}>
            <DownloadIcon data-icon="inline-start" />
            .md 다운로드
          </Button>
          <NotifyContext value={notifyFromAction}>{action}</NotifyContext>
        </ButtonGroup>
        <ButtonGroup>
          {LLM_SERVICES.map((service) => (
            <Button key={service.name} onClick={() => openIn(service)}>
              {service.name}로 열기
              <ExternalLinkIcon data-icon="inline-end" />
            </Button>
          ))}
        </ButtonGroup>
      </div>

      {feedback && (
        <p
          role="status"
          className="flex items-center gap-1.5 text-[13px] text-muted-foreground"
        >
          {feedback.ok ? (
            <CheckIcon className="size-4 text-foreground" />
          ) : (
            <CircleAlertIcon className="size-4 text-destructive" />
          )}
          {feedback.message}
        </p>
      )}
    </section>
  );
}

// 폭이 모자라면 그룹 단위로 줄이 나뉘고, 좁은 화면에서는 그룹 안 버튼이 폭을 나눠 쓴다.
function ButtonGroup({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:*:flex-1">
      {children}
    </div>
  );
}
