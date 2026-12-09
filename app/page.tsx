import { ThemeToggle } from "@/features/theme";
import { Converter } from "@/features/url-to-markdown";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-180 flex-1 flex-col gap-5 px-4 py-5 pb-12 text-sm leading-relaxed break-keep wrap-anywhere">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] leading-snug font-semibold tracking-tight max-sm:text-xl">
            URL을 Markdown으로
          </h1>
          <p className="mt-1 text-muted-foreground">
            웹 페이지 주소를 넣으면 본문만 뽑아 Markdown으로 바꿔요.
          </p>
        </div>
        <ThemeToggle />
      </header>
      <Converter />
    </main>
  );
}
