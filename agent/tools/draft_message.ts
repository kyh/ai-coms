import { defineTool } from "eve/tools";

// Relative import: agent/ is compiled by eve, which resolves plain relative
// paths but not tsconfig `@/*` aliases. Domain schemas stay in src/lib.
import {
  draftMessageInputSchema,
  draftMessagePayloadSchema,
} from "../../src/lib/assistant-schemas";

export default defineTool({
  description:
    "Write a message draft into a conversation's composer and open that conversation. Use when the user asks you to draft, write, or reply to someone in a channel or DM. Pass parentId for thread drafts. Replacing existing drafts requires approval. The draft is shown for review — it is NEVER sent. Write only the message body, in the user's own voice, matching the conversation's tone.",
  // Stateless: the client owns the workspace, puts the draft in the composer,
  // and surfaces an error toast if the conversation no longer exists.
  execute: (input) => input,
  inputSchema: draftMessageInputSchema,
  outputSchema: draftMessagePayloadSchema,
  toModelOutput: (output) => ({
    type: "text",
    value: `Successfully drafted a message for conversation ${output.conversationId}. The draft is awaiting the user's review.`,
  }),
});
