# Ravens for Claude

![A raven on a branch under the moon](docs/calm.jpg)

Let Claude pay for you on [Midnight](https://midnight.network), inside limits you set. This plugin brings [Ravens](https://ravens.eddalabs.io) to Claude in one step:

- **The connector.** Claude can see what it may spend, pay, ask for more, and show Ravens' cards in the chat.
- **The guide.** Claude knows how to use Ravens for an admin, an approver, a member, or a viewer, and answers questions about it.
- **The look.** In Claude Code, a night with a raven comes up behind the conversation the first time Ravens is used. The raven flies while a payment is under way, and a line above the prompt says what is left to spend.

> Ravens is in preview. It runs on Midnight's test network, with test money only.

## Install

**In Claude, on the web or in the desktop app**

1. Open [Customize > Plugins](https://claude.ai/customize/plugins), choose **Add**, then **Add marketplace**.
2. Enter `eddalabs/ravens-plugin` and add the plugin **Ravens**.
3. Open the plugin's connectors and connect **Ravens**. You sign in and choose the workspaces Claude may use.

**In Claude Code**

```
claude plugin marketplace add eddalabs/ravens-plugin
claude plugin install ravens@eddalabs
```

Start a new session, run `/mcp`, and sign in to `ravens`.

If you connected Ravens by hand before, remove that connector, so that Claude does not see it twice.

## Where you see what

| | Connector and guide | Cards in the chat | Night scene | Line above the prompt |
| :- | :-: | :-: | :-: | :-: |
| Claude on the web, desktop, and mobile (chats) | ✓ | ✓ | | |
| Claude desktop app, Code tab | ✓ | | ✓ | ✓ |
| Claude Code in VS Code | ✓ | | | ✓ |
| Claude Code in the terminal | ✓ | | | ✓ |

The night scene needs Claude Code 2.1.323 or later. In the desktop app, the look needs a session on your own computer that is not in WSL or over SSH.

Turn the look off with `/ravens-look off`, and on again with `/ravens-look on`. It is remembered.

A conversation has one background. If another plugin has set one, Ravens leaves it alone and shows only its line above the prompt. `/ravens-look on` puts the night in its place.

## What the look does, and what it does not

The look is a [mod](https://code.claude.com/docs/en/plugins/mods/overview): code that runs in Claude Code with your permissions. Ours is small, so you can read it: [`plugins/ravens/hooks`](plugins/ravens/hooks).

- It reads the answers of Ravens' own tools, to draw them.
- It sees when another plugin changes the background, so as not to replace it.
- It passes every call and every answer on unchanged. It approves nothing, and asks nothing.
- It makes no network request, reads no file, and starts no program. The one thing it keeps is whether the look is on.

This repository holds no secret. What Claude may spend is decided by the limits your workspace's admin approved, and never by this plugin.

## Develop

```
claude plugin validate .
cd plugins/ravens && claude plugin test
claude --plugin-dir ./plugins/ravens
```

To release, raise `version` in `plugins/ravens/.claude-plugin/plugin.json`.
