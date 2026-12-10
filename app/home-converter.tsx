"use client";

import { SaveButton, type ArticleSnapshot } from "@/features/saved-articles";
import { Converter, useExportNotify } from "@/features/url-to-markdown";

/** 홈의 변환기에 저장 버튼을 조합한다. 두 기능은 서로를 모르고 여기서만 만난다. */
export function HomeConverter({ signedIn }: { signedIn: boolean }) {
  return (
    <Converter
      resultAction={(page) => <ExportSaveButton snapshot={page} signedIn={signedIn} />}
    />
  );
}

// The save button reports through the export panel's own status line.
function ExportSaveButton(props: { snapshot: ArticleSnapshot; signedIn: boolean }) {
  return <SaveButton {...props} notify={useExportNotify()} />;
}
