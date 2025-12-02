import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import z from "zod";
import { TOOLS } from "../index.js";
import { logger } from "../../lib/logger.js";
import { fetchAllTickets } from "../../services/salesService.js";
import { getTokenFromContext, getUserPermissions } from "../../lib/jwtUtils.js";


export function getTicketsTool(server: McpServer): RegisteredTool {
    return server.tool(
        TOOLS.get_tickets.name,
        TOOLS.get_tickets.description,
        {
            start: z.string()
                .min(1, "Start date cannot be empty")
                .optional()
                .describe("Start date of the range to filter tickets (YYYY-MM-DD)"),

            end: z.string()
                .min(1, "End date cannot be empty")
                .optional()
                .describe("End date of the range to filter tickets (YYYY-MM-DD)"),

            code: z.string()
                .min(1, "Code is required")
                .optional()
                .describe(`Code of the ticket/sale`),

            user: z.string()
                .min(1, "User ID is required")
                .optional()
                .describe(`MongoDB ObjectId of the user. If only the user's name is known, call the ${TOOLS.get_users.name} tool first to retrieve the ID.`),

            customer: z.string()
                .min(1, "Customer ID is required")
                .optional()
                .describe(`MongoDB ObjectId of the customer. If only the customer's name is known, call the ${TOOLS.get_clients.name} tool first to retrieve the ID.`),

            branch: z.string()
                .min(1, "Branch ID cannot be empty")
                .optional()
                .describe(`MongoDB ObjectId of the branch. If only the branch's name is known, call the ${TOOLS.get_branches.name} tool first to retrieve the ID.`)

        },
        async ({ code, user, customer, branch, start, end }, context) => {
            try {

                logger.info(`Fetching all tickets`);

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

                const data = await fetchAllTickets(token, code, user, customer, branch, start, end);

                const dataText = data.map(d =>
                    ` (Code: ${d.code})` +
                    ` (User: ${d.user?.firstName ?? "Sin mesero"})` +
                    ` (Client: ${d.customer?.firstName ?? "N/A"} ${d.customer?.lastName ?? ""})` +
                    ` (Branch: ${d.branch?.name ?? "N/A"})` +
                    ` (Date: ${d.purchase_datetime})` +
                    ` (Amount $${d.amount})` +
                    ` (Products ${d.productsSell.map(p => `${p.pid.nombre} (${p.quantity})`).join(", ")})
`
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
            }
        }
    );
}
