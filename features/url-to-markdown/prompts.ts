export type PromptId = "none" | "summarize" | "translate" | "explain" | "custom";

export const PROMPT_OPTIONS: { id: PromptId; label: string; text: string }[] = [
  { id: "none", label: "없음", text: "" },
  { id: "summarize", label: "요약해줘", text: "요약해줘" },
  { id: "translate", label: "한국어로 번역해줘", text: "한국어로 번역해줘" },
  { id: "explain", label: "쉽게 설명해줘", text: "쉽게 설명해줘" },
  { id: "custom", label: "직접 입력", text: "" },
];

export type PromptSelection = { id: PromptId; custom: string };

export const INITIAL_PROMPT: PromptSelection = { id: "none", custom: "" };

/** 선택한 프롬프트의 실제 문구. 직접 입력이 비어 있으면 빈 문자열("없음"과 같다). */
export function promptText({ id, custom }: PromptSelection): string {
  if (id === "custom") return custom.trim();
  return PROMPT_OPTIONS.find((option) => option.id === id)?.text ?? "";
}
