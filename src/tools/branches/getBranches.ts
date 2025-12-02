import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { TOOLS } from "../index.js";
import { logger } from "../../lib/logger.js";
import { fetchAllBranches } from "../../services/branchesService.js";
import { getTokenFromContext, getUserPermissions } from "../../lib/jwtUtils.js";


export function getBranchesTool(server: McpServer): RegisteredTool {
    return server.tool(
        TOOLS.get_branches.name,
        TOOLS.get_branches.description,
        {
            name: z.string()
                .min(1, "Name cannot be empty")
                .optional()
                .describe("Namae branch to filter"),
        },
        async ({ name }, context) => {
            try {
                logger.info(`Fetching all Branches`);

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
                            text: `❌Access denied: only admin o member with usr:read permission can get clients.`
                        }],
                        isError: true
                    };
                }

                const data = await fetchAllBranches(token, name);
                const dataText = data.map(d =>
                    `${d._id}- ${d.name} (phone: ${d.phone}) `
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
