import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { deleteSavedArticle } from "./actions";
import { DeleteButton } from "./delete-button";

vi.mock("./actions", () => ({ saveArticle: vi.fn(), deleteSavedArticle: vi.fn() }));

const remove = vi.mocked(deleteSavedArticle);
const ID = "7d0c4f9e-1111-4a3b-9c2d-000000000001";

beforeEach(() => remove.mockReset());

describe("삭제", () => {
  test("삭제를 누르면 확인 창이 뜨고, 확인하면 그 글을 지운다 (수용 기준 19)", async () => {
    remove.mockResolvedValue({ status: "error" });
    render(<DeleteButton id={ID} />);
    fireEvent.click(screen.getByRole("button", { name: "삭제" }));

    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("이 글을 삭제할까요?");
    expect(remove).not.toHaveBeenCalled();

    fireEvent.click(screen.getAllByRole("button", { name: "삭제" }).at(-1)!);
    await waitFor(() => expect(remove).toHaveBeenCalledWith(ID));
  });

  test("확인 창에서 취소하면 아무것도 지우지 않는다 (수용 기준 20)", async () => {
    render(<DeleteButton id={ID} />);
    fireEvent.click(screen.getByRole("button", { name: "삭제" }));
    await screen.findByRole("alertdialog");

    fireEvent.click(screen.getByRole("button", { name: "취소" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(remove).not.toHaveBeenCalled();
  });

  test("지우지 못하면 확인 창 안에서 알린다", async () => {
    remove.mockResolvedValue({ status: "error" });
    render(<DeleteButton id={ID} />);
    fireEvent.click(screen.getByRole("button", { name: "삭제" }));
    await screen.findByRole("alertdialog");
    fireEvent.click(screen.getAllByRole("button", { name: "삭제" }).at(-1)!);

    expect(await screen.findByText("삭제하지 못했어요. 다시 시도하세요.")).toBeInTheDocument();
  });
});
