# AI Coms

AI-native team chat — a Slack-style workspace you keep up with by talking to it. Catch up on channels, summarize threads, draft messages, and clear unreads in natural language. A forkable Next.js template built on [eve](https://eve.dev), Vercel's agent framework.

![AI Coms](public/og.jpg)

## Try it in the workspace

Choose **Ask AI** in the composer for next steps, use **Polish draft** while writing, or open a thread to summarize it or draft a reply. Review a proposed send before choosing **Send** or **Discard**. A request includes recent messages from the active conversation, any open thread, its draft, and explicitly mentioned conversations. Use `#engineering` or `@Full Name` to include recent history from another conversation. AI requests use the configured model provider. Sending adds messages only to the local demo workspace.

## Features

- **Slack-style workspace** — channels and DMs with unread badges, presence dots, message grouping by author, emoji reactions, and threads in a side pane
- **AI assistant dock** (`⌘K`) — "Catch me up on #engineering", "Summarize this thread", "Draft a reply to Priya", "What did I miss while away?" — the agent mutates the workspace through typed eve tools; results stream into the UI live
- **Review before sending** — edit drafts in the composer or approve a proposed message or thread reply
- **Manual controls** — send, reply in thread, react, create channels, mark read — everything the AI does, you can do by hand
- **Local-first** — a hand-authored workspace (8 people, 5 channels, 3 DMs, ~45 messages, mid-stream unreads) seeded into localStorage and zod-validated; reset anytime from the sidebar
- **Bring your own key** — visitors add their own [Vercel AI Gateway key](https://vercel.com/docs/ai-gateway) (stored in the browser) and the agent runs on it per session

## Setup

```bash
pnpm install
echo "AI_GATEWAY_API_KEY=vck_..." > .env.local
pnpm dev
```

`pnpm dev` boots both runtimes: the Next.js dev server and eve's agent dev server (proxied same-origin by `withEve`). In development the agent uses `AI_GATEWAY_API_KEY`; in production, keyless visitors are prompted for their own gateway key, which rides each request as a bearer token and backs a per-session model.

## Architecture

```
agent/
├── agent.ts               # defineAgent: gateway model + BYO-key dynamic model resolver
├── instructions.md        # system prompt (persona, per-turn context contract, chat etiquette)
├── channels/eve.ts        # eve's TRANSPORT channel (auth: bearer key → Vercel OIDC → localhost dev)
│                          #   unrelated to the workspace's chat channels
└── tools/
    ├── draft_message.ts   # defineTool — filename = tool name the model sees
    ├── create_channel.ts
    ├── add_reaction.ts
    ├── mark_read.ts
    ├── set_status.ts
    └── *.ts               # disableTool() sentinels for the built-in harness tools
next.config.ts             # withEve(nextConfig) — mounts eve behind the Next.js origin
src/lib/workspace.ts       # zod domain: conversation = channel | dm, messages, reactions, threads
src/lib/workspace-store.ts # zustand + localStorage persist
src/lib/workspace-context.ts  # per-turn app state (digest + active conversation + open thread)
src/lib/assistant-schemas.ts  # zod contract shared by agent tools + chat panel
src/components/chat/       # chat panel (useEveAgent bridge), api key dialog
src/components/workspace/  # shell, sidebar, conversation view, message list, thread pane
```

Each turn includes the current workspace in `clientContext`. Eve 1.x sends `call.requested` and `call.settled` separately. The adapter in `src/lib/tool-stream.ts` matches them by call ID. The client validates completed outputs with Zod before updating app state. The new workspace commands (`conversation_action`) share schemas in `src/lib/workspace-action.ts`.

## Notes

- A `Conversation` is a discriminated union on `kind` (`channel` | `dm`), so illegal states — a DM with members, a channel with a `userId` — cannot be represented.
- UI: shadcn/ui **base-vega** style (Base UI primitives). Add components with `pnpm dlx shadcn@latest add <name>`.
- `public/og.jpg` is a placeholder — replace it with your own brand assets before shipping a fork.
- Never run `eve build` while `pnpm dev` is running — it corrupts eve's dev cache (fix: delete `.eve/` + `.workflow-data/` and restart).
