import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TOOLS } from "../index.js";
import { getProductsTool } from "./getProducts.js";


export function registerProductsTools(server: McpServer) {
    (TOOLS.get_products as any).registeredTool = getProductsTool(server);
}