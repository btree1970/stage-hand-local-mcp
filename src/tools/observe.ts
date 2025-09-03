import { LocalContext } from "../context.js";

export const observeTool = {
  name: "observe",
  description: "Observe and describe what's on the current page",
  inputSchema: {
    type: "object",
    properties: {
      instruction: {
        type: "string",
        description: "Optional specific aspect to observe"
      }
    },
    required: []
  },
  handler: async (args: any, context: LocalContext) => {
    const { instruction } = args;
    
    try {
      const session = await context.ensureSession();
      
      // Use Stagehand's observe method
      const result = await session.page.observe({
        instruction: instruction || "Describe what you see on the page",
      });
      
      return {
        success: true,
        observation: result,
        url: session.page.url(),
        title: await session.page.title(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  },
};