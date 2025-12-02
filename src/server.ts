import express from "express";
import cors from "cors";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { config } from "./config/config.js";
import { oauthProtectedResourceHandler } from "./lib/auth.js";
import { logger } from "./lib/logger.js";
import { authMiddleware } from "./lib/middleware.js";
import { setupTransportRoutes } from "./lib/transport.js";
import { registerTools } from "./tools/index.js";
import { registerPrompts } from "./prompts/index.js";

const PORT = config.port;
// Log config on startup
console.log('=== SERVER CONFIG ON STARTUP ===');
console.log('port:', config.port);
console.log('baseURL:', config.baseURL);
console.log('skClientId:', config.skClientId);
console.log('mcpServerId:', config.mcpServerId);
console.log('protectedResourceMetadata:', config.protectedResourceMetadata);

// Instancia MCP
const server = new McpServer(
  {
    name: config.serverName,
    version: config.serverVersion
  },
  {
    capabilities: {
      tools: {},
      prompts: {}
    }
  }
);

// Express app
const app = express();
app.use(cors({ origin: ["*"], credentials: true }));
app.use(express.json());

// Middleware de autenticación Scalekit
app.use(authMiddleware);

// Endpoint para metadata OAuth
app.get("/.well-known/oauth-protected-resource", oauthProtectedResourceHandler);

// Configuración de transporte MCP
setupTransportRoutes(app, server);
logger.info("Transport routes set up successfully");

// Registrar tools
registerTools(server);
logger.info("Registered tools successfully");

// Registrar prompts
registerPrompts(server);
logger.info("Registered prompts successfully");

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () =>
  logger.info(`🚀 MCP server running on http://0.0.0.0:${PORT}`)
);


