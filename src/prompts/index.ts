import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerSalesReportPrompts } from "./sales/index.js"

export const PROMPTS = {
  get_month_report: {
    name: "get_month_report",
    description: "Generate a sales report. Supports optional filters: date range (start/end), branch, user, customer, limit",
    // requiredScopes: ["usr:read"] as string[],
  },
  users_report: {
    name: "users-report",
    description: "Generate a comprehensive user report with filters",
    requiredScopes: ["usr:read"] as string[],
  },
} as const;

export function registerPrompts(server: McpServer) {
  registerSalesReportPrompts(server);
}
