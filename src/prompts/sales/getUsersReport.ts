import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import z from "zod";
import { PROMPTS } from "../index.js";
import { logger } from "../../lib/logger.js";

export function getUsersReportPrompt(server: McpServer) {
  return server.prompt(
    PROMPTS.users_report.name,
    PROMPTS.users_report.description,
    {
      firstName: z.string()
        .optional()
        .describe("First name(s) to filter"),
      lastName: z.string()
        .optional()
        .describe("Last name(s) to filter"),
      email: z.string()
        .optional()
        .describe("Email to filter"),
      reportType: z.enum(["summary", "detailed", "statistics"])  
    //   .default("summary")
        .describe("Type of report to generate")
    },
    async ({ firstName, lastName, email, reportType }) => {
      logger.info(`Generating users report prompt: ${reportType}`);

      // Construir filtros dinámicamente
      const filters: string[] = [];
      if (firstName) filters.push(`first name: ${firstName}`);
      if (lastName) filters.push(`last name: ${lastName}`);
      if (email) filters.push(`email: ${email}`);
      
      const filterText = filters.length > 0 
        ? ` with the following filters: ${filters.join(", ")}` 
        : "";

      // Definir el tipo de reporte
      let reportInstructions = "";
      switch (reportType) {
        case "summary":
          reportInstructions = `
          Generate a brief summary including:
          - Total number of users
          - Distribution by role
          - Distribution by branch
          `;
          break;
        case "detailed":
          reportInstructions = `
          Generate a detailed report including:
          - Complete list of users with all their information
          - Age distribution analysis
          - Role breakdown with percentages
          - Branch distribution
          - Key insights and patterns
          `;
          break;
        case "statistics":
          reportInstructions = `
          Generate a statistical analysis including:
          - Average age
          - Role distribution (with percentages)
          - Branch distribution (with percentages)
          - Visualize data in tables
          `;
          break;
      }

      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Please generate a ${reportType} users report${filterText}.

${reportInstructions}

Use the 'get_users' tool to fetch the data. Present the information in a clear, professional format suitable for business decisions.`
            }
          }
        ]
      };
    }
  );
}