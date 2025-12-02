import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { PROMPTS } from "../index.js";
import { getMontReportPrompt } from "./monthReport.js";
import { getUsersReportPrompt } from "./getUsersReport.js";


export function registerSalesReportPrompts(server: McpServer) {
    (PROMPTS.get_month_report as any).registeredTool = getMontReportPrompt(server);
    (PROMPTS.users_report as any).registeredTool = getUsersReportPrompt(server);
}