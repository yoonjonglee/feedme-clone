import { CircleAlertIcon, LinkIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";

import type { ConvertError, ConvertErrorKind } from "./types";

const ERROR_TITLES: Record<ConvertErrorKind, string> = {
  "invalid-url": "주소를 확인해 주세요",
  "fetch-failed": "페이지를 가져오지 못했어요",
  "not-html": "웹 페이지가 아니에요",
  empty: "추출할 본문이 없어요",
};

export function EmptyState() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia>
          <LinkIcon className="size-7 text-muted-foreground" />
        </EmptyMedia>
        <EmptyTitle className="text-[15px] font-semibold">
          변환할 주소를 입력하세요
        </EmptyTitle>
        <EmptyDescription>
          기사, 블로그 글, 문서 페이지 주소를 붙여넣으면 본문만 가져와요.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function LoadingCard() {
  return (
    <Card aria-busy="true" aria-label="변환 중" className="gap-3 [--card-spacing:--spacing(5)]">
      <div className="flex flex-col gap-3 px-(--card-spacing)">
        <Skeleton className="h-[22px] w-3/5" />
        <Skeleton className="h-3.5 w-[30%]" />
        <Skeleton className="mt-1.5 h-[72px] w-full" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-[96%]" />
        <Skeleton className="h-3.5 w-[88%]" />
        <Skeleton className="h-3.5 w-[92%]" />
        <Skeleton className="h-3.5 w-[55%]" />
      </div>
    </Card>
  );
}

export function ErrorAlert({ error }: { error: ConvertError }) {
  return (
    <Alert
      variant="destructive"
      className="*:data-[slot=alert-description]:text-foreground"
    >
      <CircleAlertIcon />
      <AlertTitle>{ERROR_TITLES[error.kind]}</AlertTitle>
      <AlertDescription>{error.detail}</AlertDescription>
    </Alert>
  );
}
