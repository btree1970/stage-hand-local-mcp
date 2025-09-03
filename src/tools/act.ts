import { LocalContext } from "../context.js";

export const actTool = {
  name: "act",
  description: "Perform an action on the page using natural language",
  inputSchema: {
    type: "object",
    properties: {
      action: {
        type: "string",
        description: "Natural language description of the action to perform"
      }
    },
    required: ["action"]
  },
  handler: async (args: any, context: LocalContext) => {
    const { action } = args;
    
    try {
      const session = await context.ensureSession();
      
      // Use Stagehand's act method for AI-powered actions
      const result = await session.page.act({ action });
      
      return {
        success: true,
        action,
        result,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  },
};