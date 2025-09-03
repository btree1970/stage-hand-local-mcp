import { navigateTool } from "./navigate.js";
import { screenshotTool } from "./screenshot.js";
import { actTool } from "./act.js";
import { extractTool } from "./extract.js";
import { observeTool } from "./observe.js";
import { urlTool } from "./url.js";

export const LOCAL_TOOLS = [
  navigateTool,
  screenshotTool,
  actTool,
  extractTool,
  observeTool,
  urlTool,
];

export const getLocalTool = (name: string) => {
  return LOCAL_TOOLS.find(tool => tool.name === name);
};