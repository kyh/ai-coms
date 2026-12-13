"use client";

import { useState } from "react";
import { SparklesIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useWorkspaceStore } from "@/lib/workspace-store";
import { conversationTitle } from "@/lib/workspace";
import type { Review } from "@/lib/workspace-action";

const labels = { draft: "Replace draft", send: "Send", clear_draft: "Clear draft" };

const MessageReview = ({ review, count }: { review: Review; count: number }) => {
  const { command, original } = review;
  const [body, setBody] = useState(command.action === "clear_draft" ? "" : command.body);
  const destination = useWorkspaceStore((state) =>
    state.conversations.find((c) => c.id === command.conversationId),
  );
  const parent = useWorkspaceStore((state) =>
    state.messages.find((message) => message.id === command.parentId),
  );
  const users = useWorkspaceStore((state) => state.users);
  const resolve = useWorkspaceStore((state) => state.resolveReview);
  const clear = command.action === "clear_draft";
  const approve = () => {
    if (!resolve(review.id, "approve", body)) {
      toast.error("The draft or destination changed. Discard this suggestion and try again.");
    }
  };
  return (
    <section
      aria-label="Review pending action"
      className="mx-3 mb-2 max-h-[36dvh] overflow-y-auto rounded-2xl border border-[var(--agent-ink)]/25 bg-background p-3 shadow-sm"
    >
      <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--agent-ink)]">
        <SparklesIcon className="size-3.5 shrink-0" />
        <span className="truncate">
          {destination?.kind === "channel" ? "#" : ""}
          {destination ? conversationTitle(destination, users) : "Unknown recipient"}
          {parent ? " · Thread reply" : ""}
        </span>
        <span className="ml-auto shrink-0 rounded-md bg-[var(--agent-ink)]/10 px-2 py-1">
          {count > 1 ? `${count} pending` : "Review"}
        </span>
      </div>
      {parent && (
        <blockquote className="mt-2 line-clamp-2 border-l-2 pl-2 text-xs wrap-anywhere text-muted-foreground">
          {parent.body}
        </blockquote>
      )}
      {command.action !== "send" && (
        <p className="mt-2 rounded-lg bg-muted px-2 py-1.5 text-xs whitespace-pre-wrap wrap-anywhere text-muted-foreground">
          {original}
        </p>
      )}
      {!clear && (
        <Textarea
          aria-label="Proposed message"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="mt-2 min-h-16 resize-none rounded-lg text-sm shadow-none"
        />
      )}
      <div className="mt-2 flex items-center justify-end gap-1">
        <Button variant="ghost" size="sm" onClick={() => resolve(review.id, "discard")}>
          Discard
        </Button>
        <Button
          variant={clear ? "destructive" : "default"}
          size="sm"
          disabled={!clear && !body.trim()}
          onClick={approve}
        >
          {labels[command.action]}
        </Button>
      </div>
    </section>
  );
};
export const MessageReviews = () => {
  const reviews = useWorkspaceStore((state) => state.reviews);
  const [first] = reviews;
  return first ? <MessageReview key={first.id} review={first} count={reviews.length} /> : null;
};
