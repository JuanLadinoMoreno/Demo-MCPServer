import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TOOLS } from "../index.js";
import { logger } from "../../lib/logger.js";
import { fetchAllProducts } from "../../services/productsService.js";
import { getTokenFromContext, getUserPermissions } from "../../lib/jwtUtils.js";


export function getProductsTool(server: McpServer): RegisteredTool {
    return server.tool(
        TOOLS.get_products.name,
        TOOLS.get_products.description,
        {
            
        },
        async ({ }, context) => {
            try {

                logger.info(`Fetching all products`);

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
                            text: `❌ Access denied: only admin and member with usr:read permission can get products.`
                        }],
                        isError: true
                    };
                }

                const data = await fetchAllProducts(token);
                const dataText = data.map(d =>
                    `${d._id}- ${d.nombre}: $${d.precio} (status: ${d.status}) (stock: ${d.stock}) `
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
