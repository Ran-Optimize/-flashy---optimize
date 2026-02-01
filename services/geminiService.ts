
import { GoogleGenAI, Type } from "@google/genai";
import { MarketingMetrics } from "../types";

export const extractMetricsFromImages = async (base64Images: string[]): Promise<MarketingMetrics> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  const imageParts = base64Images.map(base64 => ({
    inlineData: {
      mimeType: "image/png",
      data: base64.split(',')[1] || base64
    }
  }));

  const prompt = `
    Analyze these dashboard screenshots for a performance report for "Optimize Agency".
    PRIORITY:
    1. GENERAL: Client name (e.g., 'ZAREL'), Date range.
    2. TOTAL TURNOVER: Find the entire store revenue (מחזור כולל).
    3. AUTOMATIONS (FLOWS): Find Abandoned Cart (נטישת עגלה), Checkout (צ'קאוט), Welcome (ברוכים הבאים) first. Get Revenue, Sales, AOV.
    4. CAMPAIGNS: Extract manual marketing campaign results.
    5. CHANNELS: Split by Email, SMS, WhatsApp.
    6. TRENDS: Look for growth in CTR, revenue share, or influence percentage.
    
    Translate all platform terms to Hebrew.
    Format as JSON matching the schema provided.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        ...imageParts,
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          clientName: { type: Type.STRING },
          reportDateRange: { type: Type.STRING },
          totalAttributedRevenue: { type: Type.NUMBER },
          totalStoreRevenue: { type: Type.NUMBER },
          automationsRevenue: { type: Type.NUMBER },
          campaignsRevenue: { type: Type.NUMBER },
          emailRevenue: { type: Type.NUMBER },
          smsRevenue: { type: Type.NUMBER },
          whatsappRevenue: { type: Type.NUMBER },
          automations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                revenue: { type: Type.NUMBER },
                sales: { type: Type.NUMBER },
                aov: { type: Type.NUMBER }
              },
              required: ['name', 'revenue', 'sales', 'aov']
            }
          },
          campaigns: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                revenue: { type: Type.NUMBER },
                sales: { type: Type.NUMBER },
                aov: { type: Type.NUMBER }
              },
              required: ['name', 'revenue', 'sales', 'aov']
            }
          },
          monthlyChanges: { type: Type.ARRAY, items: { type: Type.STRING } },
          historicalTrends: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['clientName', 'reportDateRange', 'totalAttributedRevenue', 'automations', 'campaigns']
      }
    }
  });

  return JSON.parse(response.text) as MarketingMetrics;
};
