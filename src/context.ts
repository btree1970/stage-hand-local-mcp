import { LocalConfig } from "./config.js";
import {
  createSession,
  getActiveSession,
  closeAllSessions,
  LocalBrowserSession,
} from "./sessionManager.js";

export class LocalContext {
  private config: LocalConfig;
  private defaultSession: LocalBrowserSession | null = null;

  constructor(config: LocalConfig) {
    this.config = config;
  }

  /**
   * Ensure a default browser session exists
   */
  async ensureSession(): Promise<LocalBrowserSession> {
    // Check if we have an active session
    let session = getActiveSession();
    
    if (session) {
      // Verify the session is still valid
      try {
        const page = session.page;
        if (!page.isClosed()) {
          return session;
        }
      } catch (error) {
        process.stderr.write(
          `[LocalContext] Active session is invalid, creating new one\n`
        );
      }
    }

    // Create a new session if needed
    session = await createSession(this.config);
    this.defaultSession = session;
    return session;
  }

  /**
   * Get the current configuration
   */
  getConfig(): LocalConfig {
    return this.config;
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<LocalConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Clean up resources
   */
  async cleanup(): Promise<void> {
    await closeAllSessions();
    this.defaultSession = null;
  }
}