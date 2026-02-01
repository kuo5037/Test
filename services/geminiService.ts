
import { GoogleGenAI, Type } from "@google/genai";
import { SearchResult, StockInfo } from "../types";

export interface FilterParams {
  minPE: number;
  maxPE: number;
  marketCap: string;
  industry: string;
  minYield: number;
}

export const fetchStockData = async (params: FilterParams): Promise<SearchResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  
  const { minPE, maxPE, marketCap, industry, minYield } = params;

  const prompt = `
    作為一個資深台灣股票分析師，請幫我搜尋目前台灣股市中符合以下進階條件的代表性股票：
    
    篩選條件：
    1. 本益比 (P/E Ratio) 介於 ${minPE} 到 ${maxPE} 之間。
    2. 市值規模：${marketCap === 'all' ? '不限' : marketCap}。
    3. 產業類別：${industry === 'all' ? '不限' : industry}。
    4. 現金股息殖利率 (Dividend Yield)：需大於 ${minYield}%。
    
    請提供以下格式的 JSON 回應：
    {
      "stocks": [
        {
          "symbol": "股票代碼 (例如: 2330)",
          "name": "股票名稱",
          "price": 目前股價 (數字),
          "peRatio": 本益比 (數字),
          "industry": "產業類別",
          "marketCap": "市值規模描述 (如：大型股、中型股)",
          "dividendYield": 股息殖利率 (數字，例如 5.2),
          "description": "簡短的一句話公司亮點"
        }
      ],
      "insight": {
        "summary": "針對此進階篩選條件組合的市場現況總結與評價",
        "recommendations": ["具體投資建議1", "具體投資建議2"],
        "risks": ["潛在風險提示1", "潛在風險提示2"]
      }
    }

    注意：請務必確保數據的即時性，使用 Google Search 工具獲取最新資訊，並以繁體中文回答。優先挑選具代表性的 8-10 檔股票。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .filter((chunk: any) => chunk.web)
      .map((chunk: any) => ({
        title: chunk.web.title,
        uri: chunk.web.uri
      }));

    return {
      stocks: data.stocks || [],
      insight: data.insight || { summary: "", recommendations: [], risks: [] },
      sources: sources
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
