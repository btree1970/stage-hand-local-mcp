import { LocalContext } from "../context.js";

export const urlTool = {
  name: "get_url",
  description: "Get the current URL of the browser page",
  inputSchema: {
    type: "object",
    properties: {},
    required: []
  },
  handler: async (args: any, context: LocalContext) => {
    try {
      const session = await context.ensureSession();
      const currentUrl = session.page.url();
      
      return {
        success: true,
        url: currentUrl,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  },
};