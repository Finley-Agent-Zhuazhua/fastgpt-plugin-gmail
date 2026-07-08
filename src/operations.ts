import { GmailClient } from "./client";
import type {
  GmailGetMessageInput,
  GmailMessageOutput,
  GmailSearchMessagesInput,
  GmailSearchOutput,
  GmailSendEmailInput,
} from "./types";

function createClient(input: { accessToken: string }): GmailClient {
  return new GmailClient({ accessToken: input.accessToken });
}

export async function searchMessages(input: GmailSearchMessagesInput): Promise<GmailSearchOutput> {
  const { messages, resultSizeEstimate, nextPageToken } = await createClient(input).searchMessages(input);
  return {
    success: true,
    messages,
    resultSizeEstimate,
    nextPageToken,
  };
}

export async function getMessage(input: GmailGetMessageInput): Promise<GmailMessageOutput> {
  const message = await createClient(input).getMessage(input);
  return { success: true, message };
}

export async function sendEmail(input: GmailSendEmailInput): Promise<GmailMessageOutput> {
  const message = await createClient(input).sendEmail(input);
  return { success: true, message };
}
