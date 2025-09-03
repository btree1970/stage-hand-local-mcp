import { LocalContext } from "../context.js";
import * as fs from "fs/promises";
import * as path from "path";

export const screenshotTool = {
  name: "screenshot",
  description: "Take a screenshot of the current page or a specific element",
  inputSchema: {
    type: "object",
    properties: {
      selector: {
        type: "string",
        description: "CSS selector for element to screenshot"
      },
      fullPage: {
        type: "boolean",
        description: "Take a full page screenshot",
        default: false
      },
      name: {
        type: "string",
        description: "Name for the screenshot file"
      }
    },
    required: []
  },
  handler: async (args: any, context: LocalContext) => {
    const { selector, fullPage, name } = args;
    
    try {
      const session = await context.ensureSession();
      const screenshotName = name || `screenshot_${Date.now()}`;
      const screenshotPath = path.join(process.cwd(), `${screenshotName}.png`);
      
      let buffer: Buffer;
      
      if (selector) {
        const element = await session.page.locator(selector).first();
        buffer = await element.screenshot();
      } else {
        buffer = await session.page.screenshot({ fullPage });
      }
      
      await fs.writeFile(screenshotPath, buffer);
      
      return {
        success: true,
        path: screenshotPath,
        size: buffer.length,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  },
};