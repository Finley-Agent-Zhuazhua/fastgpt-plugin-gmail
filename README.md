# Gmail FastGPT Plugin

Gmail toolset for FastGPT. It uses the fixed Google Gmail API endpoint `https://gmail.googleapis.com/gmail/v1` and never accepts endpoint overrides from tool input.

## Tools

- `searchMessages` — Search mailbox messages by Gmail query, labels, and pagination cursor.
- `getMessage` — Fetch a Gmail message by ID.
- `sendEmail` — Build and send a simple RFC 2822 email using Gmail's `messages.send` API.

## Secrets

| Secret | Description |
| --- | --- |
| `accessToken` | Google OAuth access token with appropriate Gmail scopes. |

Use least-privilege OAuth scopes. For read-only tools, `gmail.readonly` is enough; sending mail requires a send-capable Gmail scope. Tests mock `fetch`, so local verification does not need real Google credentials.
