import { hostOf } from "./url";

/** 화면 헤더와 같은 정보를 담은 Markdown. 복사·다운로드·LLM 넘기기가 모두 이 텍스트를 쓴다. */
export function buildExportText(input: {
  title: string;
  author: string | null;
  url: string;
  markdown: string;
}): string {
  const author = input.author ? `- 저자: ${input.author}\n` : "";
  return `# ${input.title}\n\n${author}- 출처: ${input.url}\n\n${input.markdown}`;
}

/** 프롬프트는 "열기"에만 붙는다. 비어 있으면 내보내기 텍스트만 넘긴다. */
export function buildHandoffText(prompt: string, exportText: string): string {
  const trimmed = prompt.trim();
  return trimmed ? `${trimmed}\n\n${exportText}` : exportText;
}

const FORBIDDEN_IN_FILE_NAME = /[\\/:*?"<>|\u0000-\u001f]/g;

export function buildFileName(title: string, url: string): string {
  const base = title.replace(FORBIDDEN_IN_FILE_NAME, "-").trim();
  return `${base || hostOf(url)}.md`;
}
