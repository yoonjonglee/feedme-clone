/** 화면과 파일 이름에 쓰는 도메인 표기(www. 제외). */
export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
