import { createToolHandler, defineToolSet } from "@fastgpt-plugin/sdk-factory";
import { getMessage, searchMessages, sendEmail } from "./src/operations";
import {
  getMessageInputSchema,
  gmailSecretSchema,
  messageOutputSchema,
  searchMessagesInputSchema,
  searchOutputSchema,
  sendEmailInputSchema,
  type GmailSecrets,
} from "./src/schemas";

function getAccessToken(secrets: GmailSecrets | undefined): string {
  if (!secrets?.accessToken?.trim()) {
    throw new Error("Google OAuth access token secret is required");
  }
  return secrets.accessToken;
}

const searchMessagesHandler = createToolHandler({
  inputSchema: searchMessagesInputSchema,
  outputSchema: searchOutputSchema,
  secretSchema: gmailSecretSchema,
  handler: async (input, ctx) => searchMessages({
    ...input,
    accessToken: getAccessToken(ctx.secrets),
  }),
});

const getMessageHandler = createToolHandler({
  inputSchema: getMessageInputSchema,
  outputSchema: messageOutputSchema,
  secretSchema: gmailSecretSchema,
  handler: async (input, ctx) => getMessage({
    ...input,
    accessToken: getAccessToken(ctx.secrets),
  }),
});

const sendEmailHandler = createToolHandler({
  inputSchema: sendEmailInputSchema,
  outputSchema: messageOutputSchema,
  secretSchema: gmailSecretSchema,
  handler: async (input, ctx) => sendEmail({
    ...input,
    accessToken: getAccessToken(ctx.secrets),
  }),
});

const toolSet = defineToolSet({
  manifest: {
    pluginId: "gmail",
    name: {
      en: "Gmail",
      "zh-CN": "Gmail",
    },
    description: {
      en: "Search, read, and send Gmail messages.",
      "zh-CN": "搜索、读取和发送 Gmail 邮件。",
    },
    version: "0.1.0",
    versionDescription: {
      en: "Initial version with message search, message read, and email send tools.",
      "zh-CN": "初始版本，支持邮件搜索、读取和发送。",
    },
    toolDescription:
      "Gmail toolset for searching messages, reading message details, and sending simple text or HTML email through the fixed Gmail API endpoint.",
    tutorialUrl: "https://developers.google.com/gmail/api/guides",
    tags: ["communication", "tools", "productivity"],
    permission: [],
  },
  secretSchema: gmailSecretSchema,
  children: [
    {
      id: "searchMessages",
      name: {
        en: "Search Messages",
        "zh-CN": "搜索邮件",
      },
      description: {
        en: "Search Gmail messages by query, label IDs, and pagination cursor.",
        "zh-CN": "按查询语法、标签和分页游标搜索 Gmail 邮件。",
      },
      toolDescription:
        "Search Gmail messages using Gmail search syntax, optional label IDs, max results, and page token.",
      handler: searchMessagesHandler,
    },
    {
      id: "getMessage",
      name: {
        en: "Get Message",
        "zh-CN": "读取邮件",
      },
      description: {
        en: "Get a Gmail message by ID.",
        "zh-CN": "按 ID 读取 Gmail 邮件。",
      },
      toolDescription:
        "Read one Gmail message by message ID with full, metadata, minimal, or raw format.",
      handler: getMessageHandler,
    },
    {
      id: "sendEmail",
      name: {
        en: "Send Email",
        "zh-CN": "发送邮件",
      },
      description: {
        en: "Send a simple text or HTML email with Gmail.",
        "zh-CN": "通过 Gmail 发送简单文本或 HTML 邮件。",
      },
      toolDescription:
        "Build and send a simple RFC 2822 email via Gmail. Requires a send-capable OAuth scope.",
      handler: sendEmailHandler,
    },
  ],
});

export default toolSet;
