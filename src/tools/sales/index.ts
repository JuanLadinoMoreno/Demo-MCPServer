import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TOOLS } from "../index.js";
import { getTicketsTool } from "./getTickets.js";
import { getBranchMonthlySalesYearTool } from "./getBranchMonthlySalesYear.js";
import { getBranchMonthlySalesYearTypeTool } from "./getBranchMonthlySalesYearType.js";
import { getTopSellerProductsTool } from "./getTopSellerProducts.js";
import { getTicketsSumaryTool } from "./getTicketsSummary.js";


export function registerSalesTools(server: McpServer) {
    (TOOLS.get_tickets as any).registeredTool = getTicketsTool(server);
    (TOOLS.get_tickets_sumary as any).registeredTool = getTicketsSumaryTool(server);
    (TOOLS.get_Branch_Sales_Report_By_Year as any).registeredTool = getBranchMonthlySalesYearTool(server);
    (TOOLS.get_Branch_Sales_Report_By_Year_Type as any).registeredTool = getBranchMonthlySalesYearTypeTool(server);
    (TOOLS.get_Top_Seller_Products as any).registeredTool = getTopSellerProductsTool(server);
}