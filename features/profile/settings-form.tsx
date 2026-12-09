"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { updateDisplayName, type UpdateDisplayNameState } from "./actions";
import type { Profile } from "./profile";

const initialState: UpdateDisplayNameState = { status: "idle" };

export function SettingsForm({ profile }: { profile: Profile }) {
  const [state, formAction, isPending] = useActionState(updateDisplayName, initialState);

  return (
    <form action={formAction}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">이메일</FieldLabel>
          <Input id="email" type="email" value={profile.email} readOnly disabled />
          <FieldDescription>이메일은 바꿀 수 없어요.</FieldDescription>
        </Field>
        <Field data-invalid={state.status === "error" || undefined}>
          <FieldLabel htmlFor="display_name">표시 이름</FieldLabel>
          <Input
            id="display_name"
            name="display_name"
            defaultValue={profile.display_name ?? ""}
            maxLength={50}
            aria-invalid={state.status === "error" || undefined}
          />
          {state.status === "error" && <FieldError>{state.message}</FieldError>}
          {state.status === "saved" && (
            <FieldDescription role="status">저장했어요.</FieldDescription>
          )}
        </Field>
        <Field orientation="horizontal">
          <Button type="submit" disabled={isPending}>
            {isPending ? "저장하는 중..." : "저장"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
