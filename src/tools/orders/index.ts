import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TOOLS } from "../index.js";
import { getOrdersTool } from "./getOrders.js";
import { getOrdersSumaryTool } from "./getOrdersSummary.js";



export function registerOrdersTools(server: McpServer) {
    (TOOLS.get_orders as any).registeredTool = getOrdersTool(server);
    (TOOLS.get_orders_sumary as any).registeredTool = getOrdersSumaryTool(server);
}