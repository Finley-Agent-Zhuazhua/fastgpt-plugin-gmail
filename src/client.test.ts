import { afterEach, describe, expect, it, vi } from "vitest";
import { GmailClient, buildRawEmail } from "./client";

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Gmail client", () => {
  it("searches messages with fixed Gmail endpoint and auth", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ messages: [{ id: "m1", threadId: "t1" }], resultSizeEstimate: 1 }));
    const client = new GmailClient({ accessToken: "test-token", fetchFn: fetchMock });

    await client.searchMessages({ userId: "me", query: "from:ada@example.com", labelIds: ["INBOX"], maxResults: 5, pageToken: "next" });

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://gmail.googleapis.com/gmail/v1/users/me/messages?q=from%3Aada%40example.com&labelIds=INBOX&maxResults=5&pageToken=next");
    expect(init?.method).toBe("GET");
    expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer test-token");
  });

  it("builds URL-safe raw email and sends it", async () => {
    const raw = buildRawEmail({
      to: ["ada@example.com"],
      cc: ["grace@example.com"],
      subject: "Hello",
      textBody: "Line 1",
    });
    expect(raw).not.toContain("+");
    expect(raw).not.toContain("/");
    expect(raw).not.toContain("=");

    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ id: "sent-1", threadId: "thread-1" }));
    const client = new GmailClient({ accessToken: "test-token", fetchFn: fetchMock });
    await client.sendEmail({ userId: "me", to: ["ada@example.com"], subject: "Hello", textBody: "Line 1" });

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://gmail.googleapis.com/gmail/v1/users/me/messages/send");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toHaveProperty("raw");
  });
});
