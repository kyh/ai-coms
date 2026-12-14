"use client";

import Image from "next/image";
import * as React from "react";
import { MenuIcon } from "lucide-react";

import { ChatPanel } from "@/components/chat/chat-panel";
import type { ChatPanelHandle } from "@/components/chat/chat-panel";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "cn";
import { useWorkspaceStore } from "@/lib/workspace-store";
import { ConversationView } from "./conversation-view";
import { ThreadPane } from "./thread-pane";
import { WorkspaceSidebar } from "./workspace-sidebar";

const AppSkeleton = () => (
  <div className="flex min-h-0 flex-1">
    <div className="hidden w-60 shrink-0 flex-col gap-2 border-r p-3 md:flex">
      {Array.from({ length: 9 }, (_, index) => (
        <Skeleton key={index} className="h-7 w-full" />
      ))}
    </div>
    <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
    </div>
    <div className="hidden w-[360px] shrink-0 flex-col gap-3 border-l p-3 lg:flex">
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  </div>
);

const ResetReview = () => {
  const open = useWorkspaceStore((state) => state.resetRequested);
  const request = useWorkspaceStore((state) => state.requestReset);
  const reset = useWorkspaceStore((state) => state.resetWorkspace);
  return (
    <Dialog open={open} onOpenChange={request}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Reset demo data?</DialogTitle>
          <DialogDescription>
            This replaces your channels, messages, drafts and status with the original demo and
            clears the assistant session.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => request(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={reset}>
            Reset workspace
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const ComsApp = () => {
  const epoch = useWorkspaceStore((state) => state.epoch);
  const hydrated = useWorkspaceStore((state) => state.hydrated);
  const openThreadId = useWorkspaceStore((state) => state.openThreadId);

  const [chatOpen, setChatOpen] = React.useState(false);
  const [threadSurface, setThreadSurface] = React.useState<HTMLDivElement | null>(null);
  /** Below md the sidebar is a slide-over; picking a conversation dismisses it. */
  const [navOpen, setNavOpen] = React.useState(false);
  /**
   * The panel is always mounted, so canned prompts (the "Summarize" header
   * button) are handed to it imperatively rather than round-tripped as state.
   */
  const chatPanelRef = React.useRef<ChatPanelHandle>(null);

  React.useEffect(() => {
    void useWorkspaceStore.persist.rehydrate();
  }, []);

  const toggleAssistant = React.useCallback(() => {
    setChatOpen((open) => !open);
  }, []);
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleAssistant();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleAssistant]);

  /**
   * Below lg the rail covers the conversation; below md the slide-over covers
   * it. Mark whatever is underneath `inert` so it leaves the a11y/focus tree.
   */
  const showRail = openThreadId !== null;
  const railIsOverlay = !useMediaQuery("(min-width: 64rem)");
  const navIsOverlay = !useMediaQuery("(min-width: 48rem)");
  /** The slide-over exists only below md, so `navOpen` alone never opens it. */
  const navOverlayOpen = navOpen && navIsOverlay;
  const coversConversation = navOverlayOpen || (showRail && railIsOverlay);

  const askAssistant = (prompt: string) => {
    setChatOpen(true);
    chatPanelRef.current?.send(prompt);
  };

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-12 shrink-0 items-center gap-3 border-b px-3">
        <Button
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={() => setNavOpen((open) => !open)}
          aria-label="Toggle conversations"
          aria-expanded={navOverlayOpen}
        >
          <MenuIcon />
        </Button>
        <div className="flex items-center gap-2">
          <Image src="/favicon/favicon.svg" width={24} height={24} alt="" unoptimized />
          <span className="text-sm font-semibold tracking-tight">AI Coms</span>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
        </div>
      </header>

      <ResetReview />
      {hydrated ? (
        <div className="flex min-h-0 flex-1">
          <div className="hidden w-60 shrink-0 border-r md:block">
            <WorkspaceSidebar />
          </div>
          {navOverlayOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden">
              <div className="w-60 max-w-[80%] border-r bg-background">
                <WorkspaceSidebar onNavigate={() => setNavOpen(false)} />
              </div>
              <button
                type="button"
                className="flex-1 bg-black/40"
                aria-label="Close conversations"
                onClick={() => setNavOpen(false)}
              />
            </div>
          )}
          <div className="min-w-0 flex-1 flex flex-col" inert={coversConversation}>
            <ConversationView
              onAskAssistant={askAssistant}
              assistantOpen={chatOpen && !showRail}
              onOpen={() => setChatOpen(true)}
            />
            <ChatPanel
              key={epoch}
              surface={threadSurface}
              open={chatOpen}
              ref={chatPanelRef}
              onClose={() => setChatOpen(false)}
            />
          </div>
          <div
            className={cn(
              "fixed inset-0 z-40 bg-background lg:relative lg:inset-auto lg:z-auto lg:w-[360px] lg:shrink-0 lg:border-l",
              !showRail && "hidden",
            )}
          >
            {openThreadId !== null && (
              <div className="absolute inset-0 bg-background">
                <ThreadPane
                  assistantOpen={chatOpen}
                  onOpen={() => setChatOpen(true)}
                  onAskAssistant={askAssistant}
                  mount={setThreadSurface}
                  key={openThreadId}
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <AppSkeleton />
      )}
    </div>
  );
};
