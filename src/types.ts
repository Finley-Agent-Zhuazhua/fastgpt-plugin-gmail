export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];
export type JsonObject = { [key: string]: JsonValue };

export interface GmailAuthInput {
  accessToken: string;
}

export interface GmailSearchMessagesInput extends GmailAuthInput {
  userId: string;
  query?: string | null | undefined;
  labelIds?: string[] | null | undefined;
  maxResults?: number | null | undefined;
  pageToken?: string | null | undefined;
}

export interface GmailGetMessageInput extends GmailAuthInput {
  userId: string;
  messageId: string;
  format?: "full" | "metadata" | "minimal" | "raw" | null | undefined;
  metadataHeaders?: string[] | null | undefined;
}

export interface GmailSendEmailInput extends GmailAuthInput {
  userId: string;
  to: string[];
  cc?: string[] | null | undefined;
  bcc?: string[] | null | undefined;
  replyTo?: string | null | undefined;
  subject: string;
  textBody?: string | null | undefined;
  htmlBody?: string | null | undefined;
  threadId?: string | null | undefined;
}

export interface GmailSearchOutput {
  success: true;
  messages: JsonObject[];
  resultSizeEstimate: number;
  nextPageToken: string | undefined;
}

export interface GmailMessageOutput {
  success: true;
  message: JsonObject;
}
