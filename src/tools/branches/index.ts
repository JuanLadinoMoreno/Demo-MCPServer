import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TOOLS } from "../index.js";
import { getBranchesTool } from "./getBranches.js";


export function registerBranchesTools(server: McpServer) {
    (TOOLS.get_branches as any).registeredTool = getBranchesTool(server);
}