import { z } from "zod";
import { defineTool } from "eve/tools";
import { actionSchema } from "../../src/lib/workspace-action";

export default defineTool({
  description:
    "Open a conversation or thread, close a thread, change the color theme, or propose a send, draft removal, or demo reset for user approval. For thread replies include parentId. Use draft_message for drafts. The current composer text is in draft.",
  inputSchema: z.object({ command: z.union(actionSchema.options) }),
  outputSchema: actionSchema,
  execute: ({ command }) => command,
  toModelOutput: () => ({
    type: "text",
    value: "Requested in the interface. Any approval is pending user review.",
  }),
});
