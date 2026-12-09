import {
  extractPage,
  INVALID_URL_MESSAGE,
  normalizeUrl,
} from "@/features/url-to-markdown/server";

const STATUS_BY_KIND = {
  "invalid-url": 400,
  "fetch-failed": 502,
  "not-html": 422,
  empty: 422,
} as const;

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const raw =
    typeof body === "object" && body !== null && "url" in body
      ? (body as { url: unknown }).url
      : null;
  const normalized = normalizeUrl(typeof raw === "string" ? raw : "");
  if (!normalized.ok) {
    return Response.json(
      { kind: "invalid-url", detail: INVALID_URL_MESSAGE },
      { status: STATUS_BY_KIND["invalid-url"] }
    );
  }

  const result = await extractPage(normalized.url);
  if (!result.ok) {
    return Response.json(result.error, {
      status: STATUS_BY_KIND[result.error.kind],
    });
  }
  return Response.json(result.page);
}
