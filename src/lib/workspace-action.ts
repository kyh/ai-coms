import { z } from "zod";

const destination = z.object({
  conversationId: z.string().min(1),
  parentId: z.string().min(1).optional(),
});

export const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("open"), conversationId: z.string().min(1) }),
  z.object({ action: z.literal("thread"), parentId: z.string().min(1) }),
  z.object({ action: z.literal("close_thread") }),
  z.object({ action: z.literal("theme"), value: z.enum(["light", "dark", "system"]) }),
  z.object({ action: z.literal("reset_workspace") }),
  destination.extend({ action: z.literal("clear_draft") }),
  destination.extend({ action: z.literal("send"), body: z.string().trim().min(1).max(10_000) }),
]);
export type WorkspaceAction = z.infer<typeof actionSchema>;
export type ReviewAction =
  | Extract<WorkspaceAction, { action: "send" | "clear_draft" }>
  | (z.infer<typeof destination> & { action: "draft"; body: string });

export interface Review {
  id: string;
  command: ReviewAction;
  original: string;
}

export const composerKey = (conversationId: string, parentId?: string) =>
  parentId ? `thread:${parentId}` : conversationId;
