import { LocalContext } from "../context.js";

export const extractTool = {
  name: "extract",
  description: "Extract structured data from the current page",
  inputSchema: {
    type: "object",
    properties: {
      instruction: {
        type: "string",
        description: "Natural language description of what to extract"
      },
      schema: {
        type: "object",
        description: "Optional schema for structured extraction"
      }
    },
    required: ["instruction"]
  },
  handler: async (args: any, context: LocalContext) => {
    const { instruction, schema } = args;
    
    try {
      const session = await context.ensureSession();
      
      // Use Stagehand's extract method
      const result = await session.page.extract(instruction);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  },
};