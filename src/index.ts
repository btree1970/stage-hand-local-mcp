import * as dotenv from "dotenv";
dotenv.config();

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { z } from "zod";
import { LocalContext } from "./context.js";
import { LocalConfig, defaultConfig } from "./config.js";
import { LOCAL_TOOLS } from "./tools/index.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

export const localConfigSchema = z.object({
  headless: z.boolean().optional().describe("Run browser in headless mode"),
  browserPath: z.string().optional().describe("Path to Chrome/Chromium executable"),
  userDataDir: z.string().optional().describe("Browser profile directory"),
  viewPortWidth: z.number().optional().describe("Viewport width (default: 1280)"),
  viewPortHeight: z.number().optional().describe("Viewport height (default: 720)"),
  modelName: z.string().optional().describe("AI model to use (e.g., 'google/gemini-2.0-flash')"),
  modelApiKey: z.string().optional().describe("API key for the AI model"),
  verbose: z.number().optional().describe("Verbosity level (0-2)"),
  debugDom: z.boolean().optional().describe("Enable DOM debugging"),
  enableCaching: z.boolean().optional().describe("Enable caching"),
  experimental: z.boolean().optional().describe("Enable experimental features"),
});

export type LocalConfigInput = z.infer<typeof localConfigSchema>;

export class MCPLocalBrowserServer {
  private server: Server;
  private context: LocalContext;

  constructor(config: LocalConfig = defaultConfig) {
    this.server = new Server({
      name: "mcp-local-browser",
      version: "1.0.0",
    }, {
      capabilities: {
        tools: {}
      }
    });

    this.context = new LocalContext(config);
    this.setupHandlers();
  }

  private setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: LOCAL_TOOLS.map(tool => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
      })),
    }));

    // Call tool handler
    this.server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
      const { name, arguments: args } = request.params;

      const tool = LOCAL_TOOLS.find(t => t.name === name);
      if (!tool) {
        throw new Error(`Unknown tool: ${name}`);
      }

      try {
        const result = await tool.handler(args, this.context);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ error: errorMessage }, null, 2),
            },
          ],
          isError: true,
        };
      }
    });

    // Handle cleanup on shutdown
    process.on("SIGINT", async () => {
      await this.cleanup();
      process.exit(0);
    });

    process.on("SIGTERM", async () => {
      await this.cleanup();
      process.exit(0);
    });
  }

  async cleanup() {
    process.stderr.write("[LocalMCP] Cleaning up...\n");
    await this.context.cleanup();
    process.stderr.write("[LocalMCP] Cleanup complete\n");
  }

  getServer() {
    return this.server;
  }

  getContext() {
    return this.context;
  }
}

// Export function for creating server from config
export function createLocalMCPServer(config?: LocalConfigInput): MCPLocalBrowserServer {
  const fullConfig: LocalConfig = {
    ...defaultConfig,
    ...config,
    viewPort: {
      width: config?.viewPortWidth ?? defaultConfig.viewPort?.width,
      height: config?.viewPortHeight ?? defaultConfig.viewPort?.height,
    },
  };

  return new MCPLocalBrowserServer(fullConfig);
}