"use client";

import * as React from "react";
import { SendIcon, SparklesIcon } from "lucide-react";

import { MessageReviews } from "./message-review";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface MessageComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  placeholder: string;
  rows?: number;
  onAskAssistant?: (prompt: string) => void;
}

/** Enter sends, Shift+Enter inserts a newline — the chat convention. */
export const MessageComposer = ({
  value,
  onChange,
  onSend,
  placeholder,
  rows = 2,
  onAskAssistant,
}: MessageComposerProps) => {
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (value.trim().length === 0) {
      return;
    }
    onSend();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (value.trim().length === 0) {
        return;
      }
      onSend();
    }
  };

  return (
    <>
      {onAskAssistant && <MessageReviews />}
      <form onSubmit={submit} className="shrink-0 p-3">
        <div className="flex flex-col gap-2 rounded-2xl border bg-background p-3 shadow-sm focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
          <Textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={rows}
            className="min-h-0 resize-none border-0 bg-transparent p-1 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          <div className="flex items-center justify-between gap-2">
            {onAskAssistant && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-[var(--agent-ink)] hover:bg-[var(--agent-ink)]/10 hover:text-[var(--agent-ink)]"
                onClick={() =>
                  onAskAssistant(
                    value.trim()
                      ? "Polish the current draft. Keep the same meaning and tone. If a thread is open, draft inside that thread."
                      : "Draft a response to the latest open question. If a thread is open, reply in that thread.",
                  )
                }
              >
                <SparklesIcon />
                {value.trim() ? "Polish draft" : "Draft reply"}
              </Button>
            )}
            <Button
              className="ml-auto"
              type="submit"
              size="icon-sm"
              aria-label="Send"
              disabled={value.trim().length === 0}
            >
              <SendIcon />
            </Button>
          </div>
        </div>
      </form>
    </>
  );
};
