# Ravens for Claude

![A raven on a branch under the moon](docs/calm.jpg)

Let Claude pay for you on [Midnight](https://midnight.network), inside limits you set. This plugin brings [Ravens](https://ravens.eddalabs.io) to Claude and Claude Code:

- **The connector.** Claude can see what it may spend, pay, and ask for more.
- **The guide.** Claude knows how to use Ravens for an admin, an approver, a member, or a viewer, and answers questions about it.
- **The look, in Claude Code.** A night with a raven comes up behind the conversation the first time Ravens is used. The raven flies while a payment is under way, and a line above the prompt says what is left to spend.

> Ravens is in preview. It runs on Midnight's test network, with test money only.

## Plugin or connector?

**The connector alone** is the easy way, and has all of Ravens: the [Connect page](https://ravens.eddalabs.io/connect) adds it to Claude in one press, and gives its address for any other agent.

**The plugin** is for power users of Claude and Claude Code. It brings the same connector with the guide and the look, and is where new skills will come.

With both, Claude shows Ravens once.

## Install in Claude

On the web or in the desktop app:

1. Open [Customize > Plugins](https://claude.ai/customize/plugins). Press **Add**, then **Add marketplace**, and enter `eddalabs/ravens-plugin`.
2. Add **Ravens** from the list.
3. Open Ravens there, then its **Connectors** tab. Press **Add**, then **Connect**, and sign in.

Do not stop before step 3: Claude [adds a plugin without its connector](https://claude.com/docs/plugins/overview#bundled-connectors), and Ravens has no tools until it is connected. On a Team or Enterprise plan, an Owner may have to add the connector first.

The plugin is then on your account, also on your phone, in Cowork, and in Claude Code.

## Install in Claude Code

```
claude plugin install ravens --marketplace eddalabs/ravens-plugin
```

Start a new session, run `/mcp`, and sign in to `ravens`.

- Before version 2.1.292, run `claude plugin marketplace add eddalabs/ravens-plugin` first, then `claude plugin install ravens@eddalabs`.
- To get new versions on their own, run `/plugin`, open **Marketplaces**, pick `eddalabs`, and turn on auto-update.
- If the desktop app's Code tab shows no way to sign in, run `claude mcp login plugin:ravens:ravens` in a terminal.

## Where you see what

| | Connector and guide | Night scene | Line above the prompt |
| :- | :-: | :-: | :-: |
| Claude on the web, the desktop, and the phone | ✓ | | |
| Cowork | ✓ | | |
| Claude Code in the terminal | ✓ | | ✓ |
| Claude Code in VS Code | ✓ | | ✓ |
| Claude desktop app, Code tab | ✓ | ✓ | ✓ |

In Claude's chats, Ravens draws cards for payments, approvals, and people. They come with the connector.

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
claude plugin validate . && claude plugin validate plugins/ravens
cd plugins/ravens && claude plugin test
claude --plugin-dir ./plugins/ravens
```

To release, raise `version` in `plugins/ravens/.claude-plugin/plugin.json`.

Claude's chats and Cowork refuse a plugin with a top-level `bin/` folder, and chats run no hooks. Keep the scripts of a skill in the skill's own folder.
