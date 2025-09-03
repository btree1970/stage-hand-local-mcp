import { Page, BrowserContext } from "@browserbasehq/stagehand";
import { Stagehand } from "@browserbasehq/stagehand";
import type { Cookie } from "playwright-core";
import { LocalConfig } from "./config.js";

export interface LocalBrowserSession {
  id: string;
  stagehand: Stagehand;
  page: Page;
  context: BrowserContext;
  created: number;
}

// Global state for managing local browser sessions
const sessions = new Map<string, LocalBrowserSession>();
let activeSessionId: string | null = null;

/**
 * Create a new local Stagehand instance
 */
async function createStagehandInstance(
  config: LocalConfig,
  sessionId: string
): Promise<Stagehand> {
  const stagehandConfig: any = {
    env: "LOCAL",
    headless: config.headless ?? false,
    verbose: config.verbose ?? 1,
    debugDom: config.debugDom ?? false,
    enableCaching: config.enableCaching ?? false,
    experimental: config.experimental ?? false,
    logger: (logLine: any) => {
      process.stderr.write(`[Stagehand:${sessionId}] ${logLine.message}\n`);
    },
  };

  // Add browser path if specified
  if (config.browserPath) {
    stagehandConfig.browserPath = config.browserPath;
  }

  // Add user data directory if specified
  if (config.userDataDir) {
    stagehandConfig.userDataDir = config.userDataDir;
  }

  // Add viewport settings
  if (config.viewPort) {
    stagehandConfig.viewport = {
      width: config.viewPort.width ?? 1280,
      height: config.viewPort.height ?? 720,
    };
  }

  // Add model configuration - default to Gemini if not specified
  stagehandConfig.modelName = config.modelName || "google/gemini-2.0-flash";
  
  if (config.modelApiKey) {
    stagehandConfig.modelClientOptions = {
      apiKey: config.modelApiKey,
    };
  } else {
    // Try to use available API keys from environment
    const apiKey = process.env.GEMINI_API_KEY || 
                   process.env.ANTHROPIC_API_KEY || 
                   process.env.OPENAI_API_KEY;
    
    if (apiKey) {
      stagehandConfig.modelClientOptions = { apiKey };
    }
  }

  const stagehand = new Stagehand(stagehandConfig);
  await stagehand.init();
  
  return stagehand;
}

/**
 * Add cookies to a browser context
 */
async function addCookiesToContext(
  context: BrowserContext,
  cookies: Cookie[]
): Promise<void> {
  if (!cookies || cookies.length === 0) return;

  try {
    process.stderr.write(
      `[LocalSession] Adding ${cookies.length} cookies to browser context\n`
    );
    await context.addCookies(cookies);
    process.stderr.write(
      `[LocalSession] Successfully added cookies to browser context\n`
    );
  } catch (error) {
    process.stderr.write(
      `[LocalSession] Error adding cookies: ${
        error instanceof Error ? error.message : String(error)
      }\n`
    );
  }
}

/**
 * Create a new local browser session
 */
export async function createSession(
  config: LocalConfig,
  sessionId?: string
): Promise<LocalBrowserSession> {
  const id = sessionId || `local_session_${Date.now()}`;
  
  process.stderr.write(`[LocalSession] Creating session: ${id}\n`);

  try {
    const stagehand = await createStagehandInstance(config, id);
    const page = stagehand.page as unknown as Page;
    const context = page.context() as BrowserContext;

    // Add cookies if provided
    if (config.cookies && config.cookies.length > 0) {
      await addCookiesToContext(context, config.cookies);
    }

    const session: LocalBrowserSession = {
      id,
      stagehand,
      page,
      context,
      created: Date.now(),
    };

    sessions.set(id, session);
    activeSessionId = id;

    process.stderr.write(`[LocalSession] Session created and active: ${id}\n`);
    
    return session;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    process.stderr.write(`[LocalSession] Failed to create session ${id}: ${errorMessage}\n`);
    throw new Error(`Failed to create local session: ${errorMessage}`);
  }
}

/**
 * Get a session by ID
 */
export function getSession(sessionId: string): LocalBrowserSession | null {
  return sessions.get(sessionId) || null;
}

/**
 * Get the active session
 */
export function getActiveSession(): LocalBrowserSession | null {
  if (!activeSessionId) return null;
  return sessions.get(activeSessionId) || null;
}

/**
 * Set the active session
 */
export function setActiveSession(sessionId: string): boolean {
  if (sessions.has(sessionId)) {
    activeSessionId = sessionId;
    process.stderr.write(`[LocalSession] Active session set to: ${sessionId}\n`);
    return true;
  }
  return false;
}

/**
 * List all active sessions
 */
export function listSessions(): LocalBrowserSession[] {
  return Array.from(sessions.values());
}

/**
 * Close a specific session
 */
export async function closeSession(sessionId: string): Promise<void> {
  const session = sessions.get(sessionId);
  if (!session) {
    process.stderr.write(`[LocalSession] Session not found: ${sessionId}\n`);
    return;
  }

  process.stderr.write(`[LocalSession] Closing session: ${sessionId}\n`);

  try {
    await session.stagehand.close();
    sessions.delete(sessionId);
    
    if (activeSessionId === sessionId) {
      activeSessionId = null;
    }
    
    process.stderr.write(`[LocalSession] Session closed: ${sessionId}\n`);
  } catch (error) {
    process.stderr.write(
      `[LocalSession] Error closing session ${sessionId}: ${
        error instanceof Error ? error.message : String(error)
      }\n`
    );
  }
}

/**
 * Close all sessions
 */
export async function closeAllSessions(): Promise<void> {
  process.stderr.write(`[LocalSession] Closing all ${sessions.size} sessions...\n`);
  
  const closePromises = Array.from(sessions.keys()).map(id => closeSession(id));
  await Promise.all(closePromises);
  
  sessions.clear();
  activeSessionId = null;
  
  process.stderr.write(`[LocalSession] All sessions closed\n`);
}