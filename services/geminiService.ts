import { GoogleGenAI, Type } from "@google/genai";
import { InventoryItem } from "../types";

// Helper to sanitize inventory for token limits (take top 100 items or summarize)
const prepareDataForAI = (items: InventoryItem[]): string => {
  // We limit to a reasonable amount of data to avoid context window issues in the browser
  const limitedItems = items.slice(0, 100).map(item => ({
    name: item.name,
    wt: item.grossWt,
    pcs: item.pcs
  }));
  return JSON.stringify(limitedItems);
};

export const analyzeInventory = async (items: InventoryItem[], query?: string): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey });
    const inventoryData = prepareDataForAI(items);
    
    const userQuery = query || "Analyze this inventory list. Identify items with critically low stock, potential overstock, and provide a general health summary.";

    const prompt = `
      You are an expert Inventory Manager Analyst. 
      Here is the current inventory data (partial view): ${inventoryData}.
      
      Total Items Count in DB: ${items.length}.
      
      User Question: ${userQuery}
      
      Please provide a concise, professional report. Use Markdown formatting.
      Highlight actionable insights.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are a helpful, precise inventory assistant. Focus on Gross Weight and Pcs metrics.",
        temperature: 0.3, // Lower temperature for more analytical results
      }
    });

    return response.text || "No analysis could be generated.";

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Unable to generate analysis at this time. Please check your API key or try again later.";
  }
};
