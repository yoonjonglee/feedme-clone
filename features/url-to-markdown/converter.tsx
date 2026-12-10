"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

import { convertUrl } from "./convert-api";
import { EmptyState, ErrorAlert, LoadingCard } from "./convert-states";
import { INITIAL_PROMPT, type PromptSelection } from "./prompts";
import { ResultCard } from "./result-card";
import type { ConvertError, ConvertedPage } from "./types";
import { normalizeUrl } from "./url";

type View =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "success"; page: ConvertedPage }
  | { phase: "error"; error: ConvertError };

/** URL 입력 → 변환 → 결과 확인 → 내보내기가 모두 이뤄지는 단일 화면. */
export function Converter({
  resultAction,
}: {
  /** 변환 결과마다 내보내기 영역에 끼워 넣을 동작. 새 결과마다 처음 상태로 다시 그려진다. */
  resultAction?: (page: ConvertedPage) => ReactNode;
} = {}) {
  const [url, setUrl] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [view, setView] = useState<View>({ phase: "idle" });
  const [prompt, setPrompt] = useState<PromptSelection>(INITIAL_PROMPT);
  const inputRef = useRef<HTMLInputElement>(null);
  // 진행 중인 요청. 지우기나 새 요청이 오면 이전 응답은 버린다.
  const current = useRef<AbortController | null>(null);

  const loading = view.phase === "loading";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (loading || !url.trim()) return;

    const normalized = normalizeUrl(url);
    if (!normalized.ok) {
      setFieldError(normalized.message);
      return;
    }
    setFieldError(null);
    setUrl(normalized.url);
    setView({ phase: "loading" });

    const controller = new AbortController();
    current.current = controller;
    const result = await convertUrl(normalized.url, controller.signal);
    if (current.current !== controller) return;
    current.current = null;
    setView(
      result.ok
        ? { phase: "success", page: result.page }
        : { phase: "error", error: result.error }
    );
  }

  function clear() {
    current.current?.abort();
    current.current = null;
    setUrl("");
    setFieldError(null);
    setView({ phase: "idle" });
    setPrompt(INITIAL_PROMPT);
    inputRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={submit} noValidate>
        <Field>
          <FieldLabel htmlFor="url" className="sr-only">
            웹 페이지 주소
          </FieldLabel>
          <div className="flex flex-wrap gap-2 sm:flex-nowrap">
            <Input
              ref={inputRef}
              id="url"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder="https://example.com/article"
              aria-invalid={fieldError ? true : undefined}
              className="h-10 min-w-0 basis-full sm:basis-auto sm:flex-1"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setFieldError(null);
              }}
            />
            <Button
              type="submit"
              size="lg"
              variant={view.phase === "success" ? "outline" : "default"}
              disabled={loading || !url.trim()}
              className="max-sm:flex-1"
            >
              {loading && <Spinner aria-hidden="true" role="presentation" data-icon="inline-start" />}
              {loading ? "변환 중…" : "변환"}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={clear}
              className="max-sm:flex-1"
            >
              <XIcon data-icon="inline-start" />
              지우기
            </Button>
          </div>
          <FieldError>{fieldError}</FieldError>
        </Field>
      </form>

      {view.phase === "idle" && <EmptyState />}
      {view.phase === "loading" && <LoadingCard />}
      {view.phase === "error" && <ErrorAlert error={view.error} />}
      {view.phase === "success" && (
        <ResultCard
          page={view.page}
          prompt={prompt}
          onPromptChange={setPrompt}
          action={resultAction?.(view.page)}
        />
      )}
    </div>
  );
}
