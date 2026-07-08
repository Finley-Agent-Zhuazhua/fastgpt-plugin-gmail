import type {
  InputSchemaMetaType,
  OutputSchemaMetaType,
  SecretSchemaMetaType,
} from "@fastgpt-plugin/sdk-factory";
import z from "zod";
import type { JsonObject, JsonValue } from "./types";

const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() => z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
  z.array(jsonValueSchema),
  z.record(z.string(), jsonValueSchema),
]));
const jsonObjectSchema: z.ZodType<JsonObject> = z.record(z.string(), jsonValueSchema);

const userIdSchema = z.string().min(1).max(320).refine(
  (value) => !/[/?#]/.test(value),
  "User ID must not contain '/', '?', or '#' characters.",
).meta({
  title: "User ID",
  description: "Gmail user ID. Use me for the authenticated user, or an email address.",
  toolDescription: "Gmail user ID. Use me for the authenticated user.",
} satisfies InputSchemaMetaType);

const messageIdSchema = z.string().min(1).max(256).refine(
  (value) => !/[/?#]/.test(value),
  "Message ID must not contain '/', '?', or '#' characters.",
).meta({
  title: "Message ID",
  description: "Gmail message ID.",
  toolDescription: "Gmail message ID.",
} satisfies InputSchemaMetaType);

const emailAddressSchema = z.string().email().max(320).meta({
  title: "Email address",
  description: "Email address.",
  toolDescription: "Email address.",
} satisfies InputSchemaMetaType);

export const gmailSecretSchema = z.object({
  accessToken: z.string().min(1).meta({
    title: "Google OAuth access token",
    description: "Google OAuth access token with appropriate Gmail scopes.",
    isSecret: true,
  } satisfies SecretSchemaMetaType),
});

export const searchMessagesInputSchema = z.object({
  userId: userIdSchema,
  query: z.string().min(1).max(1500).optional().nullable().meta({
    title: "Gmail query",
    description: "Optional Gmail search query, such as from:person@example.com newer:7d.",
    toolDescription: "Optional Gmail search query.",
  } satisfies InputSchemaMetaType),
  labelIds: z.array(z.string().min(1).max(128)).max(20).optional().nullable().meta({
    title: "Label IDs",
    description: "Optional Gmail label IDs such as INBOX, SENT, or a custom label ID.",
    toolDescription: "Optional label IDs to filter messages.",
  } satisfies InputSchemaMetaType),
  maxResults: z.number().int().min(1).max(100).optional().nullable().meta({
    title: "Max results",
    description: "Maximum messages to return. Gmail allows up to 100 per page.",
    toolDescription: "Maximum messages to return, 1 to 100.",
  } satisfies InputSchemaMetaType),
  pageToken: z.string().min(1).max(1024).optional().nullable().meta({
    title: "Page token",
    description: "Optional nextPageToken from a previous search response.",
    toolDescription: "Pagination token.",
  } satisfies InputSchemaMetaType),
});

export const getMessageInputSchema = z.object({
  userId: userIdSchema,
  messageId: messageIdSchema,
  format: z.enum(["full", "metadata", "minimal", "raw"]).optional().nullable().meta({
    title: "Format",
    description: "Gmail message format. Defaults to metadata.",
    toolDescription: "Message format: full, metadata, minimal, or raw.",
  } satisfies InputSchemaMetaType),
  metadataHeaders: z.array(z.string().min(1).max(128)).max(50).optional().nullable().meta({
    title: "Metadata headers",
    description: "Header names to include when format is metadata.",
    toolDescription: "Header names for metadata format.",
  } satisfies InputSchemaMetaType),
});

export const sendEmailInputSchema = z.object({
  userId: userIdSchema,
  to: z.array(emailAddressSchema).min(1).max(50).meta({
    title: "To",
    description: "Recipient email addresses.",
    toolDescription: "Recipient email addresses.",
  } satisfies InputSchemaMetaType),
  cc: z.array(emailAddressSchema).max(50).optional().nullable().meta({
    title: "Cc",
    description: "Optional Cc email addresses.",
    toolDescription: "Optional Cc addresses.",
  } satisfies InputSchemaMetaType),
  bcc: z.array(emailAddressSchema).max(50).optional().nullable().meta({
    title: "Bcc",
    description: "Optional Bcc email addresses.",
    toolDescription: "Optional Bcc addresses.",
  } satisfies InputSchemaMetaType),
  replyTo: emailAddressSchema.optional().nullable().meta({
    title: "Reply-To",
    description: "Optional Reply-To address.",
    toolDescription: "Optional Reply-To address.",
  } satisfies InputSchemaMetaType),
  subject: z.string().min(1).max(998).meta({
    title: "Subject",
    description: "Email subject.",
    toolDescription: "Email subject.",
  } satisfies InputSchemaMetaType),
  textBody: z.string().max(200000).optional().nullable().meta({
    title: "Text body",
    description: "Plain text email body.",
    toolDescription: "Plain text email body.",
  } satisfies InputSchemaMetaType),
  htmlBody: z.string().max(200000).optional().nullable().meta({
    title: "HTML body",
    description: "Optional HTML email body. If provided, it is sent as text/html.",
    toolDescription: "Optional HTML email body.",
  } satisfies InputSchemaMetaType),
  threadId: z.string().min(1).max(256).optional().nullable().meta({
    title: "Thread ID",
    description: "Optional Gmail thread ID to reply in an existing thread.",
    toolDescription: "Optional Gmail thread ID.",
  } satisfies InputSchemaMetaType),
});

export const searchOutputSchema = z.object({
  success: z.literal(true).meta({ title: "Success" } satisfies OutputSchemaMetaType),
  messages: z.array(jsonObjectSchema).meta({ title: "Messages" } satisfies OutputSchemaMetaType),
  resultSizeEstimate: z.number().int().nonnegative().meta({ title: "Result size estimate" } satisfies OutputSchemaMetaType),
  nextPageToken: z.string().optional().meta({ title: "Next page token" } satisfies OutputSchemaMetaType),
});

export const messageOutputSchema = z.object({
  success: z.literal(true).meta({ title: "Success" } satisfies OutputSchemaMetaType),
  message: jsonObjectSchema.meta({ title: "Message" } satisfies OutputSchemaMetaType),
});

export type GmailSecrets = z.output<typeof gmailSecretSchema>;
export type SearchMessagesInputSchema = z.output<typeof searchMessagesInputSchema>;
export type GetMessageInputSchema = z.output<typeof getMessageInputSchema>;
export type SendEmailInputSchema = z.output<typeof sendEmailInputSchema>;
