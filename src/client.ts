import type {
  GmailGetMessageInput,
  GmailSearchMessagesInput,
  GmailSendEmailInput,
  JsonObject,
} from "./types";

const GMAIL_API_BASE = "https://gmail.googleapis.com/gmail/v1";

export interface GmailClientOptions {
  accessToken: string;
  fetchFn?: typeof fetch;
}

function validateSegment(value: string, label: string): string {
  const normalized = value.trim();
  if (!normalized) {
    throw new Error(`${label} is required`);
  }
  if (/[/?#]/.test(normalized)) {
    throw new Error(`${label} must not contain '/', '?', or '#' characters`);
  }
  return normalized;
}

function asRecord(value: unknown): JsonObject {
  return value && typeof value === "object" && !Array.isArray(value) ? value as JsonObject : {};
}

function asRecords(value: unknown): JsonObject[] {
  return Array.isArray(value)
    ? value.filter((row): row is JsonObject => Boolean(row) && typeof row === "object" && !Array.isArray(row)) as JsonObject[]
    : [];
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function addHeader(lines: string[], name: string, value: string | string[] | null | undefined): void {
  if (Array.isArray(value)) {
    if (value.length > 0) {
      lines.push(`${name}: ${value.map(sanitizeHeader).join(", ")}`);
    }
    return;
  }
  if (value?.trim()) {
    lines.push(`${name}: ${sanitizeHeader(value)}`);
  }
}

function base64UrlEncode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function buildRawEmail(input: Omit<GmailSendEmailInput, "accessToken" | "userId">): string {
  if (!input.textBody?.length && !input.htmlBody?.length) {
    throw new Error("Either textBody or htmlBody is required");
  }
  const lines: string[] = [];
  addHeader(lines, "To", input.to);
  addHeader(lines, "Cc", input.cc ?? undefined);
  addHeader(lines, "Bcc", input.bcc ?? undefined);
  addHeader(lines, "Reply-To", input.replyTo ?? undefined);
  addHeader(lines, "Subject", input.subject);
  lines.push("MIME-Version: 1.0");

  if (input.htmlBody?.length) {
    lines.push("Content-Type: text/html; charset=UTF-8");
    lines.push("Content-Transfer-Encoding: 8bit");
    lines.push("");
    lines.push(input.htmlBody);
  } else {
    lines.push("Content-Type: text/plain; charset=UTF-8");
    lines.push("Content-Transfer-Encoding: 8bit");
    lines.push("");
    lines.push(input.textBody ?? "");
  }
  return base64UrlEncode(lines.join("\r\n"));
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (typeof record.message === "string") {
      return record.message;
    }
    if (record.error && typeof record.error === "object") {
      const error = record.error as Record<string, unknown>;
      if (typeof error.message === "string") {
        return error.message;
      }
    }
    if (typeof record.error === "string") {
      return record.error;
    }
  }
  return fallback;
}

export class GmailClient {
  private readonly accessToken: string;
  private readonly fetchFn: typeof fetch;

  constructor(options: GmailClientOptions) {
    const accessToken = options.accessToken.trim();
    if (!accessToken) {
      throw new Error("Google OAuth access token is required");
    }
    this.accessToken = accessToken;
    this.fetchFn = options.fetchFn ?? fetch;
  }

  private async request(method: "GET" | "POST", path: string, body?: unknown, params?: URLSearchParams): Promise<unknown> {
    const query = params?.toString();
    const url = `${GMAIL_API_BASE}${path}${query ? `?${query}` : ""}`;
    const headers: Record<string, string> = {
      Accept: "application/json",
      Authorization: `Bearer ${this.accessToken}`,
    };
    const init: RequestInit = { method, headers };
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }
    const response = await this.fetchFn(url, init);
    const text = await response.text();
    let parsed: unknown = {};
    if (text) {
      try {
        parsed = JSON.parse(text) as unknown;
      } catch {
        parsed = { message: text };
      }
    }
    if (!response.ok) {
      throw new Error(`Gmail API ${method} ${path} failed: ${extractErrorMessage(parsed, response.statusText)}`);
    }
    return parsed;
  }

  async searchMessages(input: Omit<GmailSearchMessagesInput, "accessToken">): Promise<{ messages: JsonObject[]; resultSizeEstimate: number; nextPageToken: string | undefined }> {
    const userId = validateSegment(input.userId, "User ID");
    const params = new URLSearchParams();
    if (input.query?.trim()) {
      params.set("q", input.query.trim());
    }
    for (const labelId of input.labelIds ?? []) {
      params.append("labelIds", labelId);
    }
    if (input.maxResults != null) {
      params.set("maxResults", String(input.maxResults));
    }
    if (input.pageToken?.trim()) {
      params.set("pageToken", input.pageToken.trim());
    }
    const payload = asRecord(await this.request("GET", `/users/${encodeURIComponent(userId)}/messages`, undefined, params));
    return {
      messages: asRecords(payload.messages),
      resultSizeEstimate: typeof payload.resultSizeEstimate === "number" ? payload.resultSizeEstimate : asRecords(payload.messages).length,
      nextPageToken: typeof payload.nextPageToken === "string" ? payload.nextPageToken : undefined,
    };
  }

  async getMessage(input: Omit<GmailGetMessageInput, "accessToken">): Promise<JsonObject> {
    const userId = validateSegment(input.userId, "User ID");
    const messageId = validateSegment(input.messageId, "Message ID");
    const params = new URLSearchParams();
    params.set("format", input.format ?? "metadata");
    for (const header of input.metadataHeaders ?? []) {
      params.append("metadataHeaders", header);
    }
    return asRecord(await this.request("GET", `/users/${encodeURIComponent(userId)}/messages/${encodeURIComponent(messageId)}`, undefined, params));
  }

  async sendEmail(input: Omit<GmailSendEmailInput, "accessToken">): Promise<JsonObject> {
    const userId = validateSegment(input.userId, "User ID");
    const body: Record<string, unknown> = {
      raw: buildRawEmail(input),
    };
    if (input.threadId?.trim()) {
      body.threadId = input.threadId.trim();
    }
    return asRecord(await this.request("POST", `/users/${encodeURIComponent(userId)}/messages/send`, body));
  }
}
