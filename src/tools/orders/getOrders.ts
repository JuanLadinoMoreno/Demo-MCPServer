import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { TOOLS } from "../index.js";
import { logger } from "../../lib/logger.js";
import { fetchAllOrders } from "../../services/ordersService.js";
import { getTokenFromContext, getUserPermissions } from "../../lib/jwtUtils.js";


export function getOrdersTool(server: McpServer): RegisteredTool {
    return server.tool(
        TOOLS.get_orders.name,
        TOOLS.get_orders.description,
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
                .describe("Status of the orders to filter [created, finalized, canceled]"),

            customer: z.string()
                .min(1, "Customer ID cannot be empty")
                .optional()
                .describe(`MongoDB ObjectId of the customer. If only the customer's name is known, call the ${TOOLS.get_clients.name} tool first to retrieve the ID.`),
            user: z.string()
                .min(1, "User ID cannot be empty")
                .optional()
                .describe(`MongoDB ObjectId of the user. If only the user's name is known, call the ${TOOLS.get_users.name} tool first to retrieve the ID.`),

        },
        async ({ start, end, branchId, status, code, customer, user }, context) => {
            try {

                logger.info(`Fetching orders`);

                const token = getTokenFromContext(context);
                if (!token) {
                    return {
                        content: [{ type: 'text', text: 'Authorization token is missing.' }]
                    };
                }

                const usr = getUserPermissions(token, ['admin', 'member'], 'usr:read')
                if (!usr) {
                    return {
                        content: [{
                            type: 'text',
                            text: `❌ Access denied: only admin o member with usr:read permission can get orders .`
                        }],
                        isError: true
                    };
                }

                const data = await fetchAllOrders(token, start, end, branchId, status, code, customer, user);
                const dataText = data.map(d =>
                    `${d.code} - ${d.status}` +
                    ` (Mesero: ${d.user?.email ?? "Sin mesero"})` +
                    ` (Cliente: ${d.customer?.firstName ?? "N/A"} ${d.customer?.lastName ?? ""})` +
                    ` (Sucursal: ${d.branch?.name ?? "N/A"})` +
                    ` (Tipo: ${d.orderType})` +
                    ` (Mesa: ${d.tableNumber})` +
                    ` (Total $${d.totalPrice})` +
                    ` (Products ${d.products.map(p => `${p.pid.nombre} (${p.quantity})`).join(", ")})`///ESTUDUAR ESTO   <<<<<<<-------->>>>>>>
                ).join('\n');

                return {
                    content: [{ type: 'text', text: dataText }]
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
                // logger.error('Error fetching users:', error);
                // return {
                //     content: [{ type: 'text', text: `Error fetching users: ${error.message}` }]
                // };
            }
        }
    );
}
