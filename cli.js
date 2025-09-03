#!/usr/bin/env node

import { program } from "commander";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createLocalMCPServer } from "./dist/index.js";

program
  .name("mcp-local-browser")
  .description("Local MCP server for browser automation with Stagehand")
  .version("1.0.0")
  .option("--headless", "Run browser in headless mode")
  .option("--browser-path <path>", "Path to Chrome/Chromium executable")
  .option("--user-data-dir <path>", "Browser profile directory")
  .option("--width <width>", "Browser viewport width", "1280")
  .option("--height <height>", "Browser viewport height", "720")
  .option("--model-name <model>", "AI model to use (e.g., google/gemini-2.0-flash)")
  .option("--model-api-key <key>", "API key for the AI model")
  .option("--verbose <level>", "Verbosity level (0-2)", "1")
  .option("--debug-dom", "Enable DOM debugging")
  .option("--enable-caching", "Enable caching")
  .option("--experimental", "Enable experimental features")
  .parse(process.argv);

const options = program.opts();

// Build configuration from CLI options
const config = {
  headless: options.headless || false,
  browserPath: options.browserPath,
  userDataDir: options.userDataDir,
  viewPortWidth: parseInt(options.width),
  viewPortHeight: parseInt(options.height),
  modelName: options.modelName || process.env.MODEL_NAME || "google/gemini-2.0-flash",
  modelApiKey: options.modelApiKey || process.env.MODEL_API_KEY || process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY,
  verbose: parseInt(options.verbose),
  debugDom: options.debugDom || false,
  enableCaching: options.enableCaching || false,
  experimental: options.experimental || false,
};

// Create and run the server
async function main() {
  process.stderr.write("Starting Local MCP Browser Server...\n");
  process.stderr.write("Configuration:\n");
  process.stderr.write(`  Headless: ${config.headless}\n`);
  process.stderr.write(`  Viewport: ${config.viewPortWidth}x${config.viewPortHeight}\n`);
  process.stderr.write(`  Model: ${config.modelName || "default"}\n`);
  
  const server = createLocalMCPServer(config);
  const transport = new StdioServerTransport();
  
  await server.getServer().connect(transport);
  
  process.stderr.write("Local MCP Browser Server running on STDIO\n");
}

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});