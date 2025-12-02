import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import z from "zod";
import { TOOLS } from "../index.js";
import { logger } from "../../lib/logger.js";
import { fetchAllClients } from "../../services/clientsService.js";
import { getTokenFromContext, getUserPermissions } from "../../lib/jwtUtils.js";


export function getClientsTool(server: McpServer): RegisteredTool {
    return server.tool(
        TOOLS.get_clients.name,
        TOOLS.get_clients.description,
        {
            firstName: z.string()
                .min(1, "Fisrt name cannot be empty")
                .optional()
                .describe("Fisrt namae client to filter"),
            lastName: z.string()
                .min(1, "Last name cannot be empty")
                .optional()
                .describe("Last namae client to filter"),
            email: z.string()
                .min(1, "Last name cannot be empty")
                .optional()
                .describe("Email of the client to filter. (e.g., juan@gmail.com)"),
        },
        async ({ firstName, lastName, email }, context) => {
            try {

                logger.info(`Fetching all clients`);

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
                            text: `❌ Access denied: only admin o member with usr:read permission can get clients.`
                        }],
                        isError: true
                    };
                }


                const data = await fetchAllClients(token, firstName, lastName, email);
                const dataText = data.map(d =>
                    `${d._id}- ${d.firstName} ${d.lastName}  ${d.email} ${d.phone} `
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
