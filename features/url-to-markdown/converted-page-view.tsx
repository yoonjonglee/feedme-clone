"use client";

import { useState } from "react";

import { INITIAL_PROMPT } from "./prompts";
import { ResultCard } from "./result-card";
import type { ConvertedPage } from "./types";

/** 이미 가진 변환 결과를 변환 직후와 같은 카드로 보여준다. 프롬프트 선택은 기본값에서 시작한다. */
export function ConvertedPageView({ page, note }: { page: ConvertedPage; note?: string }) {
  const [prompt, setPrompt] = useState(INITIAL_PROMPT);
  return <ResultCard page={page} prompt={prompt} onPromptChange={setPrompt} note={note} />;
}
