import { McpServer, RegisteredTool } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { TOOLS } from "../index.js";
import { logger } from "../../lib/logger.js";
import { fetchCreateUser } from "../../services/usersService.js";
import { getTokenFromContext, getUserPermissions } from "../../lib/jwtUtils.js";


export function createUsersTool(server: McpServer): RegisteredTool {
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    return server.tool(
        TOOLS.create_user.name,
        TOOLS.create_user.description,
        {
            firstName: z.string().min(1, "First name is required").describe("The user's first name"),
            lastName: z.string().min(1, "Last name is required").describe("The user's last name"),
            email: z.string().email("Invalid email format").describe("The user's email address (must be unique)"),
            age: z.number().min(0, "Age must be a positive number").describe("The user's age in years"),
            password: z.string().min(6, "Password must be at least 6 characters").describe("The user's password (minimum 6 characters)"),
            role: z.string().min(1, "Role is required").describe("The user's role in the system ('admin', 'user')"),
            branch: z.string().min(1, "Branch is required").describe("The branch/location where the user will work").regex(
                objectIdRegex, {
                message: "Branch should be ObjectId",
            }),
        },
        async (input, context) => {
            try {
                logger.info(`Create User tool`);

                const token = getTokenFromContext(context);
                if (!token) {
                    return {
                        content: [{ type: 'text', text: 'Authorization token is missing.' }]
                    };
                };

                const usr = getUserPermissions(token, ['admin'], 'usr:write')
                if (!usr) {
                    return {
                        content: [{
                            type: 'text',
                            text: `❌ Access denied: only admin with usr:write permission can create users.`
                        }],
                        isError: true
                    };
                }

                const newUser = await fetchCreateUser(input, token); // aquí tu servicio de creación
                if (!newUser) {
                    return {
                        content: [{ type: 'text', text: 'Failed to create user.' }]
                    };
                }
                logger.info(`User created`);;
                return { content: [{ type: 'text', text: `User created: ${newUser.firstName} ${newUser.email}` }] };
                
            } catch (error: any) {

                // 🚨 Caso especial: AggregateError
                if (error?.errors && Array.isArray(error.errors)) {
                    logger.error("❌ AggregateError (probablemente el servidor está apagado):", error.errors);
                    return {
                        content: [{
                            type: 'text',
                            text: '❌ User creation failed: No response from server (server may be down or unreachable).'
                        }],
                        isError: true
                    };
                }

                if (error.response) {
                    logger.error(`Error response ---> ${error.response.data}`);
                    return {
                        content: [{
                            type: 'text',
                            text: `Error response ---> ${JSON.stringify(error.response.data)}`
                        }],
                        isError: true
                    };
                } else if (error.request) {
                    logger.error('No response received:', error.request);
                    return {
                        content: [{
                            type: 'text',
                            text: '❌ User creation failed: Invalid data provided. Please check all fields.'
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
                            text: '❌ An unexpected error occurred while creating the user. Please try again later.'
                        }],
                        isError: true
                    };
                }


            }

        }
    );
}
