import { Scalekit, TokenValidationOptions, } from '@scalekit-sdk/node';
import { NextFunction, Request, Response } from 'express';
import { config } from '../config/config.js';
// import { scalekit } from '../lib/scalekit.js';
import { TOOLS } from '../tools/index.js';
import { logger } from './logger.js';
import jwt from 'jsonwebtoken';

const scalekit = new Scalekit(config.skEnvUrl, config.skClientId, config.skClientSecret);
const EXPECTED_AUDIENCE = `${config.baseURL}/`;
export const WWWHeader = { HeaderKey: 'WWW-Authenticate', HeaderValue: `Bearer realm="OAuth", resource_metadata="${config.baseURL}/.well-known/oauth-protected-resource"` }

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    try {
        // Allow public access to well-known endpoints
        if (req.path.includes('.well-known')) {
            return next();
        }

         if (req.body?.method === "initialize") {
            logger.info("Intercept initialize → requesting OAuth flow");
            return res.status(401).set(WWWHeader.HeaderKey, WWWHeader.HeaderValue).end();
        }



        // Apply authentication to all MCP requests
        const authHeader = req.headers['authorization'];
        let token = authHeader?.startsWith('Bearer ')
            ? authHeader.split('Bearer ')[1]?.trim()
            : null;

        if (!token) {
            logger.warn('Missing Bearer token', { path: req.path, method: req.method, body: req.body });
            // Si es una petición JSON-RPC (MCP), devolver respuesta estructurada
            if (req.body?.jsonrpc === "2.0") {
                return res.status(401)
                    .set(WWWHeader.HeaderKey, WWWHeader.HeaderValue)
                    .json({
                        jsonrpc: "2.0",
                        id: req.body.id || null,
                        error: {
                            code: -32001,
                            message: "Unauthorized: Missing Bearer token. Please authenticate.",
                            data: {
                                authUrl: `${config.baseURL}:${config.port}/.well-known/oauth-protected-resource`
                            }
                        }
                    });
                    // throw new Error('Missing or invalid Bearer token');
                    return res.status(401).set(WWWHeader.HeaderKey, WWWHeader.HeaderValue).end();
                }
        }

        //validacion nbf
        const currentTime = Math.floor(Date.now() / 1000);
        const decoded = jwt.decode(token) as any;
        const waitTime = Math.max(0, (decoded.nbf - currentTime + 1)) * 1000;

        if (waitTime > 0 && waitTime < 5000) { // Solo si es menos de 5 segundos
            logger.info(`Esperando ${waitTime}ms para que el token sea válido...`);
            await new Promise(resolve => setTimeout(resolve, waitTime));
        } else if (waitTime >= 5000) {
            throw new Error('Token no será válido por mucho tiempo');
        }
        // Validate token without requiredScopes (Scalekit uses permissions instead)
        let validateTokenOptions: TokenValidationOptions = { audience: [EXPECTED_AUDIENCE] };

        const decodedToken = await scalekit.validateToken(token, validateTokenOptions) as any;
        const userId = (decodedToken as any)?.sub;
        const permissions = (decodedToken as any)?.permissions || [];

        // For tool calls, validate permissions
        const isToolCall = req.body?.method === 'tools/call';
        if (isToolCall) {
            const toolName = req.body?.params?.name as keyof typeof TOOLS;
            if (toolName && (toolName in TOOLS)) {
                const requiredPermissions = TOOLS[toolName].requiredScopes;
                const hasAllPermissions = requiredPermissions.every((perm: string) => permissions.includes(perm));
                if (!hasAllPermissions) {
                    throw new Error(`Missing permissions: ${requiredPermissions.join(', ')}`);
                }
            }
        }

        logger.info(`Authentication successful user ID: ${userId}, permissions: ${permissions.join(', ')}`);
        next();


    } catch (err: any) {
        logger.warn(`Errror ${JSON.stringify({ error: err.message })}`);

        // Si es un tool call de MCP, devolver respuesta JSON-RPC válida
        if (req.body?.method === 'tools/call') {
            return res.status(200).json({
                jsonrpc: "2.0",
                id: req.body.id || null,
                result: {
                    content: [{
                        type: 'text',
                        text: `❌Error:  ${err.message}`
                    }],
                    isError: true
                }
            });
        }

        if (err instanceof Error && err.message.includes('"exp" claim timestamp check failed')) {
            logger.warn("❌ Token expirado");
            return res.status(401).json({
                error: ".",
                result: {
                    content: [{
                        type: 'text',
                        text: `❌Token expirado. Vuelve a iniciar sesión`
                    }],
                    isError: true
                }
            });
        }

        if (err instanceof Error && err.message.includes('\"nbf\" claim timestamp check failed')) {
            logger.warn("❌ Token nbf problem > 5000ms");
            return res.status(401).json({
                error: ".",
                result: {
                    content: [{
                        type: 'text',
                        text: `Token nbf problem. Sincroniza la fecha y hora de su PC`
                    }],
                    isError: true
                }
            });
        }

        // Respuesta genérica de unauthorized
        if (req.body?.jsonrpc === "2.0") {
            return res.status(401)
                .set(WWWHeader.HeaderKey, WWWHeader.HeaderValue)
                .json({
                    jsonrpc: "2.0",
                    id: req.body.id || null,
                    error: {
                        code: -32001,
                        message: "Unauthorized",
                        data: {
                            error: err.message
                        }
                    }
                });
        }

        return res.status(401).set(WWWHeader.HeaderKey, WWWHeader.HeaderValue).end();

        // Para otras rutas, respuesta normal
        // return res.status(403).json({
        //     isError: true,
        //     content: [{
        //         type: "text",
        //         text: `❌ Unauthorized requests ${JSON.stringify({ error: err.message })}`
        //     }]
        // });
    }
}


