// Client-facing service proxies pointing securely to Express server-side routes

export interface ShoppingPlanResponse {
  recommendations: Array<{
    name: string;
    brand: string;
    price: number;
    reasoning: string;
  }>;
  totalCost: number;
  remainingBudget: number;
  budgetEfficiency: string;
}

export async function chatWithAI(prompt: string, history: any[] = []): Promise<string> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, history })
    });
    const data = await res.json();
    return data.text || "I was unable to get a response from the agent. Please try again.";
  } catch (error) {
    console.error("Chat proxy error:", error);
    return "Disconnected or experiencing gateway latency. Re-routing your request index...";
  }
}

export async function analyzeShoppingQuery(query: string): Promise<any> {
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });
    return await res.json();
  } catch (error) {
    console.error("Query analysis proxy error:", error);
    return {
      category: "Phones",
      brand: null,
      budget: null,
      productKeywords: query,
      intent: "SEARCH"
    };
  }
}

export async function generateDynamicProducts(query: string, analysis: any): Promise<any[]> {
  try {
    const res = await fetch("/api/generate-dynamic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, analysis })
    });
    return await res.json();
  } catch (error) {
    console.error("Dynamic product generation proxy error:", error);
    return [];
  }
}

export async function analyzeReviewSentiment(reviewContent: string): Promise<string> {
  try {
    const res = await fetch("/api/sentiment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewContent })
    });
    const data = await res.json();
    return data.sentiment || "Neutral";
  } catch (error) {
    console.error("Sentiment analysis proxy error:", error);
    return "Neutral";
  }
}

export async function planShoppingList(
  budget: number,
  requirements: string,
  preferences: any = {}
): Promise<ShoppingPlanResponse> {
  try {
    const res = await fetch("/api/plan-shopping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ budget, requirements, preferences })
    });
    return await res.json();
  } catch (error) {
    console.error("Shopping list planning proxy error:", error);
    return {
      recommendations: [],
      totalCost: 0,
      remainingBudget: budget,
      budgetEfficiency: "Failed to generate dynamic plan due to connectivity constraints."
    };
  }
}
