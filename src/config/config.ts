
import dotenv from "dotenv";
dotenv.config();

// Log environment variables on load
console.log('=== ENV VARIABLES LOADED ===');
console.log('PORT:', process.env.PORT);
console.log('BASE_URL:', process.env.BASE_URL);
console.log('SK_CLIENT_ID:', process.env.SK_CLIENT_ID);
console.log('PROTECTED_RESOURCE_METADATA:', process.env.PROTECTED_RESOURCE_METADATA ? 'defined' : 'undefined');

const parseProtectedResourceMetadata = () => {
  try {
    if (process.env.PROTECTED_RESOURCE_METADATA) {
      return JSON.parse(process.env.PROTECTED_RESOURCE_METADATA);
    }
    return {
      authorization_servers: [process.env.SK_ENV_URL || 'https://sta.scalekit.dev'],
      bearer_methods_supported: ['header'],
      resource: process.env.BASE_URL || 'http://localhost:3003',
      scopes_supported: ['usr:read', 'usr:write']
    };
  } catch (error) {
    console.error('Error parsing PROTECTED_RESOURCE_METADATA:', error);
    return {
      authorization_servers: ['https://sta.scalekit.dev'],
      bearer_methods_supported: ['header'],
      resource: 'http://localhost:3003',
      scopes_supported: ['usr:read', 'usr:write']
    };
  }
};

export const config = {
  serverName: 'Greeting MCP',
  serverVersion: '1.0.0',
  port: parseInt(process.env.PORT || '10000', 10),
  skEnvUrl: process.env.SK_ENV_URL || 'https://sta.scalekit.dev',
  skClientId: process.env.SK_CLIENT_ID || '',
  skClientSecret: process.env.SK_CLIENT_SECRET || '',
  logLevel: 'info',
  mcpServerId: process.env.MCP_SERVER_ID || '',
  protectedResourceMetadata: parseProtectedResourceMetadata(),
  // protectedResourceMetadata: JSON.parse(process.env.PROTECTED_RESOURCE_METADATA || '{}'),
  baseURL: process.env.BASE_URL || 'http://localhost:3003',
  baseApiUrl: process.env.BASE_URL_API || 'http://localhost:8080/api'
};


