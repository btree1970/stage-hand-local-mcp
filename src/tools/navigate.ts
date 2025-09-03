import { LocalContext } from "../context.js";

export const navigateTool = {
  name: "navigate",
  description: "Navigate to a URL in the browser",
  inputSchema: {
    type: "object",
    properties: {
      url: {
        type: "string",
        description: "The URL to navigate to"
      }
    },
    required: ["url"]
  },
  handler: async (args: any, context: LocalContext) => {
    const { url } = args;
    
    try {
      const session = await context.ensureSession();
      await session.page.goto(url, { waitUntil: "domcontentloaded" });
      
      return {
        success: true,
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