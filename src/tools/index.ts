import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerUsersTools } from "./users/index.js";
import { registerBranchesTools } from "./branches/index.js";
import { registerClientsTools } from "./clients/index.js";
import { registerProductsTools } from "./products/index.js";
import { registerOrdersTools } from "./orders/index.js";
import { registerSalesTools } from "./sales/index.js";

export const TOOLS = {
  get_users: {
    name: "get_users",
    description: "Get all users . Supports optional filters: First name, Last name. IMPORTANT: When comparing multiple users, call this tool separately for each user sequentially.",
    requiredScopes: ["usr:read"] as string[],
  },
  get_products: {
    name: "get_products",
    description: "Get all products",
    requiredScopes: ["usr:read"] as string[],
  },
  create_user: {
    name: "create_user",
    description: "Create a new user",
    requiredScopes: ["usr:write"] as string[],
  },
  get_clients: {
    name: "get_clients",
    description: "Get all clients. Supports optional filters: First name, Last name. IMPORTANT: When comparing multiple clients, call this tool separately for each client sequentially",
    requiredScopes: ["usr:read"] as string[],
  },
  get_branches: {
    name: "get_branches",
    description: "Get all branches . Supports optional filters: name. IMPORTANT: When comparing multiple branches, call this tool separately for each branch sequentially.",
    requiredScopes: ["usr:read"] as string[],
  },
  get_orders: {
    name: "get_orders",
    description: "Get all orders(created/cenceled). Supports optional filters: date range (start/end), branch ID, code, and order status. Orders with status finalized are tickets",
    requiredScopes: ["usr:read"] as string[],
  },
  get_orders_sumary: {
    name: "get_orders_sumary",
    description: "Returns aggregated order statistics. Automatically includes breakdown by branch, user and customer when not filtered. Use specific filters to narrow down results.",
    requiredScopes: ["usr:read"] as string[],
  },
  get_tickets: {
    name: "get_tickets",
    description: "Get all sales tickets . Supports optional filters: date range (start/end), code, user, customer, branch, and order status.",
    requiredScopes: ["usr:read"] as string[],
  },
  get_tickets_sumary: {
    name: "get_tickets_sumary",
    description: "Returns aggregated ticket statistics. Use groupBy to automatically get breakdown for ALL branches, users, or customers in a single call (no need to fetch entity lists first). Perfect for comparing sales across branches, ranking users, or analyzing customer purchases. Examples: 'sales by branch', 'who sold more', 'compare all locations'.').",
    requiredScopes: ["usr:read"] as string[],
  },
  get_Branch_Sales_Report_By_Year: {
    name: "get_Branch_Sales_Report_By_Year",
    description: "Retrieves the total sales per month for a specific branch in a given year. Can return data for the current year or previous years . Supports optional filters: year.",
    requiredScopes: ["usr:read"] as string[],
  },
  get_Branch_Sales_Report_By_Year_Type: {
    name: "get_Branch_Sales_Report_By_Year_Type",
    description: "Retrieves the total sales per month for a specific branch and product type in a given year. Can return data for the current year or previous years . Supports optional filters: year.",
    requiredScopes: ["usr:read"] as string[],
  },
  get_Top_Seller_Products: {
    name: "get_Top_Seller_Products",
    description: "Retrieves the top seller products. Supports optional filters: date range (start/end), branch and limit of the products return (limit)",
    requiredScopes: ["usr:read"] as string[],
  }
} as const;

export function registerTools(server: McpServer) {
  registerUsersTools(server);
  registerBranchesTools(server);
  registerClientsTools(server);
  registerProductsTools(server);
  registerOrdersTools(server);
  registerSalesTools(server);
}
