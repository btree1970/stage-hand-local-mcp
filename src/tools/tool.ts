import { z } from "zod";
import { LocalContext } from "../context.js";

export interface ToolSchema<T extends z.ZodType> {
  name: string;
  description: string;
  inputSchema: T;
}

export interface ToolResult {
  success: boolean;
  [key: string]: any;
}

export interface Tool<T extends z.ZodType> {
  schema: ToolSchema<T>;
  handler: (context: LocalContext, params: z.infer<T>) => Promise<ToolResult>;
}