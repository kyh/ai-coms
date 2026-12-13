import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { composerKey } from "./workspace-action";
import { buildWorkspaceContext } from "./workspace-context";
import { useWorkspaceStore } from "./workspace-store";

const state = useWorkspaceStore.getState;
const conversationId = "c-general";

beforeEach(() => {
  state().resetWorkspace();
});

const nextReview = () => {
  const [review] = state().reviews;
  assert.ok(review);
  return review;
};

test("approval is single-use and never erases a different draft", () => {
  const count = state().messages.length;
  state().setDraft(conversationId, "Keep me");
  state().propose({ action: "send", conversationId, body: "Suggested" });
  const { id } = nextReview();
  assert.equal(state().messages.length, count);
  state().selectConversation("c-engineering");
  assert.equal(state().resolveReview(id, "approve", "Edited"), true);
  assert.equal(state().resolveReview(id, "approve"), false);
  assert.equal(state().messages.length, count + 1);
  assert.equal(state().messages.at(-1)?.body, "Edited");
  assert.equal(state().messages.at(-1)?.conversationId, conversationId);
  assert.equal(state().drafts[conversationId], "Keep me");
});

test("changed drafts cannot be overwritten or cleared by stale approvals", () => {
  state().setDraft(conversationId, "Original");
  state().propose({ action: "draft", conversationId, body: "Replacement" });
  const { id } = nextReview();
  state().setDraft(conversationId, "Newer");
  assert.equal(state().resolveReview(id, "approve"), false);
  state().resolveReview(id, "discard");
  state().propose({ action: "clear_draft", conversationId });
  const clear = nextReview();
  state().setDraft(conversationId, "Newest");
  assert.equal(state().resolveReview(clear.id, "approve"), false);
  assert.equal(state().drafts[conversationId], "Newest");
});

test("thread drafts and reviewed replies stay scoped to a real parent", () => {
  const parent = state().messages.find((m) => m.conversationId === conversationId && !m.parentId);
  assert.ok(parent);
  const parentId = parent.id;
  assert.equal(
    state().propose({
      action: "send",
      conversationId: "c-engineering",
      parentId,
      body: "Wrong destination",
    }),
    false,
  );
  state().propose({ action: "draft", conversationId, parentId, body: "Reply" });
  assert.equal(state().openThreadId, parentId);
  const key = composerKey(conversationId, parentId);
  assert.equal(state().drafts[key], "Reply");
  state().propose({ action: "send", conversationId, parentId, body: "Reply" });
  state().resolveReview(nextReview().id, "approve");
  assert.equal(state().messages.at(-1)?.parentId, parentId);
  assert.equal(state().drafts[key], undefined);
});

test("reset only runs after approval and invalidates all pending reviews", () => {
  state().propose({ action: "send", conversationId, body: "Stale" });
  const { id } = nextReview();
  state().requestReset(true);
  assert.equal(nextReview().id, id);
  state().resetWorkspace();
  assert.equal(state().resolveReview(id, "approve"), false);
});

test("only explicit matching mentions add history from other conversations", () => {
  const context = buildWorkspaceContext({
    ...state(),
    prompt: "What changed in #engineering? Also #design-system.",
  });
  assert.deepEqual(
    context.mentionedConversations?.map((c) => c.title),
    ["#engineering"],
  );
  assert.equal(
    buildWorkspaceContext({ ...state(), prompt: "Summarize everything" }).mentionedConversations,
    undefined,
  );
});
