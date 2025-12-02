import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import z from "zod";
import { TOOLS } from "../index.js";
import { logger } from "../../lib/logger.js";
import { getTokenFromContext, getUserPermissions } from "../../lib/jwtUtils.js";
import { fetchAllOrders } from "../../services/ordersService.js";


export function getOrdersSumaryTool(server: McpServer): RegisteredTool {
    return server.tool(
        TOOLS.get_orders_sumary.name,
        TOOLS.get_orders_sumary.description,
        {
            start: z.string()
                .min(1, "Start date cannot be empty")
                .optional()
                .describe("Start date of the range to filter orders (YYYY-MM-DD)"),

            end: z.string()
                .min(1, "End date cannot be empty")
                .optional()
                .describe("End date of the range to filter orders (YYYY-MM-DD)"),

            branchId: z.string()
                .min(1, "Branch ID cannot be empty")
                .optional()
                .describe(`MongoDB ObjectId of the branch. If only the branch's name is known, call the ${TOOLS.get_branches.name} tool first to retrieve the ID.`),

            code: z.string()
                .min(1, "Code cannot be empty")
                .optional()
                .describe(`Code unique of the order`),

            status: z.string()
                .optional()
                .describe("Status of the orders to filter [created, canceled]"),

            customer: z.string()
                .min(1, "Customer ID cannot be empty")
                .optional()
                .describe(`MongoDB ObjectId of the cuatomer. If only the customer's name is known, call the ${TOOLS.get_clients.name} tool first to retrieve the ID.`),
            user: z.string()
                .min(1, "User ID cannot be empty")
                .optional()
                .describe(`MongoDB ObjectId of the user. If only the user's name is known, call the ${TOOLS.get_users.name} tool first to retrieve the ID.`),
            groupBy: z.enum(["branch", "user", "customer"])
                .optional()
                .describe(`Optional. Group results by branch, user, or customer to get breakdown statistics.`),



        },
        async ({ start, end, branchId, status, code, customer, user, groupBy }, context) => {
            try {

                logger.info(`Fetching orders sumary`);

                const token = getTokenFromContext(context);
                if (!token) {
                    return {
                        content: [{ type: 'text', text: 'Authorization token is missing.' }]
                    };
                }

                const usr = getUserPermissions(token, ['admin'], 'usr:read')
                if (!usr) {
                    return {
                        content: [{
                            type: 'text',
                            text: `❌ Access denied: only admin with usr:read permission can get clients.`
                        }],
                        isError: true
                    };
                }

                const data = await fetchAllOrders(token, start, end, branchId, status, code, customer, user);
                let filteredData = data;

                const total = filteredData.reduce((acc, dat) => acc + dat.totalPrice, 0)
                const asd = filteredData.map((o) => (o))
                const count = filteredData.length;
                const average = total / count;

                // interface BranchSummary {
                //     count: number
                //     total: number
                // }
                // interface UserSummary {
                //     count: number
                //     total: number
                // }
                // interface CustomerSummary {
                //     count: number
                //     total: number
                // }

                // interface ResultSummary {
                //     total: number
                //     orderCount: number
                //     average: number
                //     status: string
                //     byBranch: Record<string, BranchSummary>
                //     byUser: Record<string, UserSummary>
                //     byCustomer: Record<string, CustomerSummary>
                // }

                const result: any = {
                    total,
                    orderCount: count,
                    average,
                    // status: "created",
                }

                if (groupBy === "branch") {
                    result.byBranch = {}
                    filteredData.forEach(order => {
                        const branchName = order.branch?.name || "No branch"

                        if (!result.byBranch[branchName]) {
                            result.byBranch[branchName] = { count: 0, total: 0 }
                        }

                        result.byBranch[branchName].count += 1
                        result.byBranch[branchName].total += order.totalPrice ?? 0 // suponiendo que `order.amount` es el total de esa orden
                    })
                }
                if (groupBy === "user") {
                    result.byUser = {}
                    filteredData.forEach(order => {
                        const userName = order.user?.firstName || "No User"

                        if (!result.byUser[userName]) {
                            result.byUser[userName] = { count: 0, total: 0 }
                        }

                        result.byUser[userName].count += 1
                        result.byUser[userName].total += order.totalPrice ?? 0 // suponiendo que `order.amount` es el total de esa orden
                    })
                }
                if (groupBy === "customer") {
                    result.byCustomer = {}
                    filteredData.forEach(order => {
                        const userName = order.branch?.name || "No customer"

                        if (!result.byCustomer[userName]) {
                            result.byCustomer[userName] = { count: 0, total: 0 }
                        }

                        result.byBranch[userName].count += 1
                        result.byCustomer[userName].total += order.totalPrice ?? 0 // suponiendo que `order.amount` es el total de esa orden
                    })
                }

                return {
                    content: [{
                        type: 'text',
                        text: JSON.stringify(result)
                    }]
                };

            } catch (error: any) {
                if (error.response) {
                    logger.error(`Error response ---> ${JSON.stringify(error.response.data)}`);

                    if (error.response?.status === 403) {
                        return {
                            content: [{
                                type: 'text',
                                text: `❌ Access denied: ${JSON.stringify(error.response.data)}}.`
                            }],
                            isError: true
                        };
                    }
                    return {
                        content: [{
                            type: 'text',
                            text: `Error response ${error.response}}`
                        }],
                        isError: true
                    };
                } else if (error.request) {
                    //Problem no fetch (server off)
                    logger.error(`No response from server (server may be down or unreachable).`);
                    return {
                        content: [{
                            type: 'text',
                            text: '❌ No response from server (server may be down or unreachable). '
                        }],
                        isError: true
                    };
                    // No hubo respuesta del servidor
                } else {
                    // Algo pasó al preparar la petición
                    logger.error('Axios setup error:', error.message);

                    return {
                        content: [{
                            type: 'text',
                            text: '❌ An unexpected error occurred while fetching the user. Please try again later.'
                        }],
                        isError: true
                    };
                };
            }
        }
    );
}


// no hagas codigo,  dame una prompt donde pueda ver la interaccion de  o mas tools, pensaba algo como reporte de ventas de usuarios entre fechas en una sucursal, asi mismo el top 10 de productos mas vendidos y no se si alguna otra cosa