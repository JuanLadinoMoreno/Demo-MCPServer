import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import z from "zod";
import { TOOLS } from "../index.js";
import { logger } from "../../lib/logger.js";
import { fetchTopSellerProducts } from "../../services/salesService.js";
import { getTokenFromContext, getUserPermissions } from "../../lib/jwtUtils.js";


export function getTopSellerProductsTool(server: McpServer): RegisteredTool {
    return server.tool(
        TOOLS.get_Top_Seller_Products.name,
        TOOLS.get_Top_Seller_Products.description,
        {
            start: z.string()
                .min(1, "Start date cannot be empty")
                .optional()
                .describe("Start date of the range to filter tickets (YYYY-MM-DD)"),

            end: z.string()
                .min(1, "End date cannot be empty")
                .optional()
                .describe("End date of the range to filter tickets (YYYY-MM-DD)"),

            branch: z.string()
                .min(1, "Branch ID cannot be empty")
                .describe(`MongoDB ObjectId of the branch. If only the branch's name is known, call the ${TOOLS.get_branches.name} tool first to retrieve the ID.`)
                .optional(),

            limit: z.string()
                .min(1, "Limit of products cannot be empty")
                .describe(`Limit of the number products returned `)

        },
        async ({ start, end, branch, limit }, context) => {
            try {

                logger.info(`Fetching getTopSellerProductsTool`);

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

                const data = await fetchTopSellerProducts(token, start, end, branch, limit);

                return {
                    content: [{ type: 'text', text: JSON.stringify(data) }]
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
