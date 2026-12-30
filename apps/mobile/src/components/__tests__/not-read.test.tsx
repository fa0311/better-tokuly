import { render, screen } from "@testing-library/react-native";
import { Code, ConnectError } from "@tokuly/api";
import { NotRead } from "../page";

const unread = (reason: string, code: Code) => ({
  isPending: false,
  isLoadingError: true,
  error: new ConnectError("no", code, new Headers({ "x-tokuly-error": reason })),
  isFetching: false,
  refetch: jest.fn(),
});

describe("NotRead", () => {
  it.each([
    ["REMOVED_FROM_GROUP", Code.PermissionDenied, "このグループから外されているよ"],
    ["FRIEND_LIST_PRIVATE", Code.PermissionDenied, "この人のともだち一覧は非公開だよ"],
    ["FORBIDDEN", Code.PermissionDenied, "もう見られないみたい"],
    ["NOTE_NOT_FOUND", Code.NotFound, "もう見られないみたい"],
  ])("tells why it is not there when the server did: %s", async (reason, code, words) => {
    await render(<NotRead query={unread(reason, code)} />);
    expect(screen.getByTestId("gone")).toBeTruthy();
    expect(screen.getByText(words)).toBeTruthy();
    expect(screen.queryByText("もう一度")).toBeNull();
  });
});
