import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TOOLS } from "../index.js";
import { getClientsTool } from "./getClients.js";


export function registerClientsTools(server: McpServer) {
    (TOOLS.get_clients as any).registeredTool = getClientsTool(server);
}