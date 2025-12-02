import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TOOLS } from "../index.js";
import { getUsersTool } from "./getUsers.js";
import { createUsersTool } from "./createUser.js";


export function registerUsersTools(server: McpServer) {
    (TOOLS.get_users as any).registeredTool = getUsersTool(server);
    (TOOLS.create_user as any).registeredTool = createUsersTool(server);
}