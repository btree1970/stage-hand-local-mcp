import type { Cookie } from "playwright-core";

export interface LocalConfig {
  // Browser settings
  headless?: boolean;
  browserPath?: string; // Path to Chrome/Chromium executable
  userDataDir?: string; // Browser profile directory
  
  // Viewport settings
  viewPort?: {
    width?: number;
    height?: number;
  };
  
  // Model settings for Stagehand AI
  modelName?: string;
  modelApiKey?: string;
  
  // Stagehand settings
  verbose?: number;
  debugDom?: boolean;
  enableCaching?: boolean;
  experimental?: boolean;
  
  // Session settings
  cookies?: Cookie[];
  keepAlive?: boolean;
  
  // Server settings
  port?: number;
  host?: string;
}

export const defaultConfig: LocalConfig = {
  headless: false,
  viewPort: {
    width: 1280,
    height: 720,
  },
  verbose: 1,
  debugDom: false,
  enableCaching: false,
  experimental: false,
  keepAlive: false,
  port: 3000,
  host: "localhost",
};