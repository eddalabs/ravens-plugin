---
name: ravens
description: How to work with Ravens, which lets Claude pay on Midnight inside limits a workspace admin approved. Use when the user wants to pay, send NIGHT, see or change an allowance, approve payments, manage people or limits, set up access through Passport, or asks anything about how Ravens works.
---

# Ravens

The guide itself lives with Ravens, so that it is always the one of today. Read it with the tool `help` of the connector `ravens`; do not answer questions about Ravens from memory.

1. Call `status` first. It says who the user is in the workspace (`role`), what they may spend, and what to do when something is missing.
2. For any question, or before you do something for the first time, call `help`. Without a topic it returns the main guide; with one, that page:
   - `admin`, `approver`, `member`, `viewer`: what this role may do and how.
   - `abilities`: what Ravens can do, and how an ability is turned on.
   - `questions`: what people ask.
   - `problems`: what to do when something is refused or does not move.
   - `connecting`: connecting Ravens, choosing workspaces, and this plugin.
3. Pay with `do`, and only what the user asked for. Never split or change a payment to stay under a limit or to avoid an approval.
4. Speak of Passport, accounts, and the vault to an admin only. To anyone else it is "the workspace" and "your allowance".
5. Prefer `show` over a long list in words, where the app draws cards.

If the connector is not signed in yet, tell the user to connect Ravens: in Claude Code with `/mcp`, and on claude.ai in the plugin's connectors.

In Claude Code, this plugin draws a night scene and a line above the prompt while Ravens is at work. If the user wants it off or on, tell them to run `/ravens-look off` or `/ravens-look on`.
