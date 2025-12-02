import { McpServer, RegisteredPrompt } from "@modelcontextprotocol/sdk/server/mcp.js";
import { PROMPTS } from "../../prompts/index.js";
import z, { optional } from "zod";
import { logger } from "../../lib/logger.js";
import { TOOLS } from "../../tools/index.js";

export function getMontReportPrompt(server: McpServer): RegisteredPrompt {
    return server.prompt(
        PROMPTS.get_month_report.name,
        PROMPTS.get_month_report.description,
        {
            brach: z.string()
                .describe("Branch to filter"),
            start: z.string()
                .min(1, "Start date cannot be empty")
                .describe("Start date of the range to filter orders (YYYY-MM-DD)"),
            customer: z.string()
                .min(1, "Customer ID cannot be empty")
                .describe(`MongoDB ObjectId of the cuatomer. If only the customer's name is known, call the ${TOOLS.get_clients.name} tool first to retrieve the ID.`)
                .optional(),
            user: z.string()
                .min(1, "User ID cannot be empty")
                .describe(`MongoDB ObjectId of the user. If only the user's name is known, call the ${TOOLS.get_users.name} tool first to retrieve the ID.`)
                .optional(),
            limit: z.string()
                .min(1, "Limit of the top products cannot be empty")
                .describe(`Limit of the top number products returned `)
        },
        async ({ user, customer, brach, start, limit }) => {
            logger.info(`Generating report prompt:`);

            const dateObj = new Date(start);
            dateObj.setMonth(dateObj.getMonth() - 1);
            // Formato YYYY-MM-DD
            const mesAnterior = dateObj.toISOString().split("T")[0];

            const filters: string[] = [];
            if (brach) filters.push(`branch: ${brach}`);
            if (customer) filters.push(`customer: ${customer}`);
            if (user) filters.push(`user: ${user}`);
            if (start) filters.push(`start: ${start}`);
            if (mesAnterior) filters.push(`end: ${mesAnterior}`);
            if (limit) filters.push(`limit: ${limit}`);

            const filterText = filters.length > 0
                ? ` with the following filters: ${filters.join(", ")}`
                : "";

            return {
                messages: [
                    {
                        role: "user",
                        content: {
                            type: "text",
                            text: `You are a Chief Financial Officer presenting to the CEO. Generate a professional EXECUTIVE SUMMARY of sales with diferents filters .

                            📋 REQUIRED WORKFLOW:
                            1. Call get_tickets_sumary for period: ${start} - ${mesAnterior} with the filter ${filterText}
                            1. Call get_tickets_sumary for period wiht 1 mont less: ${start} - ${mesAnterior} with the filter ${filterText}
                            2. Call get_top_seller_products for get the top sales prodocts wirh filters: ${start} - ${mesAnterior} - ${brach}
                            4. Analyze the data and present findings

                            📊 REPORT STRUCTURE (USE THIS EXACT FORMAT):

                            ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                            📊 EXECUTIVE SUMMARY - ${start} - ${mesAnterior}
                            ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

                            💰 KEY METRICS
                            ├─ Total Revenue: $XXX,XXX
                            ├─ Total Tickets: XXX
                            ├─ Average Ticket: $XXX
                            └─ Change in avg ticket: ±XX%

                            🏆 TOP PERFORMERS (Top 3-5)
                            ├─ Product #1: [name] - $XXX (XX% of total)
                            ├─ Product #2: [name] - $XXX (XX% of total)
                            └─ Product #3: [name] - $XXX (XX% of total)

                            📈 KEY INSIGHTS (2-4 observations)
                            ├─ [Insight 1: e.g., "Premium products increased 25%"]
                            ├─ [Insight 2: e.g., "Customer retention improved by 10%"]
                            └─ [Insight 3: e.g., "Weekend sales peaked at $XX,XXX"]

                            ⚠️ AREAS OF ATTENTION (If applicable)
                            └─ [1-2 issues requiring immediate action]

                            🎯 RECOMMENDATIONS (2-3 actionable items)
                            ├─ [Immediate action 1]
                            └─ [Immediate action 2]

                            ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

                            🎯 PRESENTATION RULES:
                            ✅ Be concise: Maximum 5 bullets per section
                            ✅ Use visual indicators:
                            • 📈 for increases > 5%
                            • 🎉 for exceptional performance (> 15% increase)
                            • 📉 for decreases > 5%
                            • ⚠️ for alerts (> 10% decrease)
                            • ⚡ for critical issues (> 20% decrease)
                            ✅ Always show percentages AND absolute values
                            ✅ Highlight variations > 10% with emphasis
                            ✅ If a product dominates > 40% of sales, note concentration risk
                            ✅ Be direct: Don't sugarcoat bad news, but propose solutions

                            📌 EDGE CASES:
                            • If this is the first month (no comparison available): State "Baseline month - no comparison data available"
                            • If no sales in period: Clearly state "No activity recorded in this period"
                            • If comparison data unavailable: Omit comparison, focus on absolute numbers
                            • If data seems incomplete: Flag it clearly

                            📈 Represent me the informacion in complete graphics (dashboard)
                            Respond in spanish
                            `
                        }
                    }
                ]
            };
        }
    );
}