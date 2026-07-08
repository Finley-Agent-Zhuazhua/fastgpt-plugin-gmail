import { afterEach, describe, expect, it, vi } from "vitest";
import { getMessage, searchMessages, sendEmail } from "./operations";

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Gmail operations", () => {
  it("formats search and get outputs", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(jsonResponse({ messages: [{ id: "m1", threadId: "t1" }], resultSizeEstimate: 1, nextPageToken: "n2" }))
      .mockResolvedValueOnce(jsonResponse({ id: "m1", threadId: "t1", snippet: "Hello" }));

    await expect(searchMessages({ accessToken: "test-token", userId: "me", query: "newer:1d" })).resolves.toEqual({
      success: true,
      messages: [{ id: "m1", threadId: "t1" }],
      resultSizeEstimate: 1,
      nextPageToken: "n2",
    });
    await expect(getMessage({ accessToken: "test-token", userId: "me", messageId: "m1", format: "metadata" })).resolves.toEqual({
      success: true,
      message: { id: "m1", threadId: "t1", snippet: "Hello" },
    });
  });

  it("formats send output", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ id: "sent-1", threadId: "thread-1", labelIds: ["SENT"] }));

    await expect(sendEmail({ accessToken: "test-token", userId: "me", to: ["ada@example.com"], subject: "Hello", textBody: "Body" })).resolves.toEqual({
      success: true,
      message: { id: "sent-1", threadId: "thread-1", labelIds: ["SENT"] },
    });
  });
});
