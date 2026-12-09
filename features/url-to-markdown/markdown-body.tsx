import type { ComponentProps, ElementType } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

/** 태그에 Tailwind class를 입힌 렌더러. react-markdown이 넘기는 `node`는 DOM에 싣지 않는다. */
function styled<Tag extends ElementType>(tag: Tag, className: string) {
  const Element: ElementType = tag;
  return function Styled({
    node,
    className: extra,
    ...props
  }: ComponentProps<Tag> & { node?: unknown }) {
    void node;
    return <Element {...props} className={cn(className, extra)} />;
  };
}

const components: Components = {
  // 카드 제목이 h2이므로 본문 제목은 한 단계씩 내려서 문서 구조를 지킨다.
  h1: styled("h3", "mt-8 mb-3 text-xl leading-snug font-semibold"),
  h2: styled("h3", "mt-8 mb-2 text-lg leading-snug font-semibold"),
  h3: styled("h4", "mt-6 mb-2 text-base font-semibold"),
  h4: styled("h5", "mt-6 mb-2 text-base font-semibold"),
  h5: styled("h6", "mt-4 mb-1 text-sm font-semibold"),
  h6: styled("h6", "mt-4 mb-1 text-sm font-semibold text-muted-foreground"),
  p: styled("p", "my-3"),
  ul: styled("ul", "my-3 list-disc pl-6"),
  ol: styled("ol", "my-3 list-decimal pl-6"),
  li: styled("li", "my-1"),
  blockquote: styled(
    "blockquote",
    "my-4 border-l-3 border-ring px-4 text-muted-foreground"
  ),
  hr: styled("hr", "my-6 border-border"),
  pre: styled(
    "pre",
    "my-4 overflow-x-auto rounded-md bg-muted p-3 font-mono text-[13px] leading-relaxed break-normal"
  ),
  code: styled(
    "code",
    "rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] [pre_&]:bg-transparent [pre_&]:p-0 [pre_&]:text-[1em]"
  ),
  img: styled("img", "my-4 h-auto max-w-full"),
  // 표가 넘치면 Table 컨테이너 안에서만 가로로 스크롤된다.
  table: ({ node, ...props }) => {
    void node;
    return (
      <div className="my-4">
        <Table {...props} />
      </div>
    );
  },
  thead: ({ node, ...props }) => {
    void node;
    return <TableHeader {...props} />;
  },
  tbody: ({ node, ...props }) => {
    void node;
    return <TableBody {...props} />;
  },
  tr: ({ node, ...props }) => {
    void node;
    return <TableRow {...props} />;
  },
  th: ({ node, ...props }) => {
    void node;
    return (
      <TableHead
        className="border font-semibold break-keep wrap-normal whitespace-normal"
        {...props}
      />
    );
  },
  td: ({ node, ...props }) => {
    void node;
    return (
      <TableCell
        className="border align-top break-keep wrap-normal whitespace-normal"
        {...props}
      />
    );
  },
  a: ({ node, href, ...props }) => {
    void node;
    const internal = href?.startsWith("#");
    return (
      <a
        href={href}
        className="underline underline-offset-3"
        {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
        {...props}
      />
    );
  },
  section: ({ node, className, ...props }) => {
    void node;
    const footnotes = className?.includes("footnotes");
    return (
      <section
        className={cn(
          footnotes &&
            "mt-8 border-t pt-3 text-[13px] leading-relaxed text-muted-foreground [&_ol]:my-0",
          className
        )}
        {...props}
      />
    );
  },
};

/** 추출한 Markdown을 렌더링한다. 본문에 섞인 HTML 태그는 렌더링하지 않고 버린다. */
export function MarkdownBody({ markdown }: { markdown: string }) {
  return (
    <div className="text-[15px] leading-[1.85] [&>:first-child]:mt-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        remarkRehypeOptions={{ footnoteLabel: "각주" }}
        components={components}
        skipHtml
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
