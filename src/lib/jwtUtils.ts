import { Scalekit } from "@scalekit-sdk/node";
import jwt from "jsonwebtoken";
// import { scalekit } from "../lib/scalekit.js"
import { logger } from "./logger.js";
import { config } from "../config/config.js";

const scalekit = new Scalekit(config.skEnvUrl, config.skClientId, config.skClientSecret);

export function getTokenFromContext(context: any): string | null {
  const authHeader = context.requestInfo?.headers?.authorization;
  if (!authHeader) return null;
  return authHeader.split(" ")[1] || null;
}

export async function getScopesFromToken(token: string): Promise<string[]> {
  try {
    logger.info('entras getscopesfromtoken')
    const decoded: any = await scalekit.validateToken(token);
    return decoded?.scopes ?? [];
  } catch (err) {
    console.error("Error validating token:", err);
    return [];
  }
}

export async function getInfoFromToken(token: string): Promise<{permissions: string[], roles: string[] }> {
  try {
    const decoded: any = await scalekit.validateToken(token);
    // return decoded?.scopes ?? [];
    return ({
      permissions: decoded?.permissions ?? [],
      roles: decoded?.roles ?? []
    })
  } catch (err) {
    console.error("Error validating token:", err);
    return {
      permissions: [],
      roles: []
    };
  }
}

export async function getUserPermissions(token: string, requeriedUsers: string[], requeriedPermission: string) {
  try {
    const { permissions, roles } = await getInfoFromToken(token)
    const verifyRole = requeriedUsers.some(role => roles.includes(role));

    if (!permissions.includes(requeriedPermission) || !verifyRole) {
      return false
    }
    
  } catch (error: any) {
    throw new Error(error);
    
  }
}