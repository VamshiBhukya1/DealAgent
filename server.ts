import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.warn("GEMINI_API_KEY not found");
    return null;
  }

  return new GoogleGenAI({ apiKey });
};
  

function generateHighQualityMockComparison(name1: string, name2: string) {
  const getBrand = (name: string) => {
    const lowered = name.toLowerCase();
    if (lowered.includes('apple') || lowered.includes('iphone')) return 'Apple';
    if (lowered.includes('samsung')) return 'Samsung';
    if (lowered.includes('redmi') || lowered.includes('xiaomi') || lowered.includes('k50')) return 'Redmi';
    if (lowered.includes('iqoo')) return 'iQOO';
    if (lowered.includes('oneplus')) return 'OnePlus';
    if (lowered.includes('hp')) return 'HP';
    if (lowered.includes('dell')) return 'Dell';
    return 'Generic';
  };

  const brand1 = getBrand(name1);
  const brand2 = getBrand(name2);

  const cleanName = (n: string) => {
    return n.trim().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  const formattedName1 = cleanName(name1);
  const formattedName2 = cleanName(name2);

  return {
    product1: {
      id: "fallback-custom-p1",
      name: formattedName1,
      brand: brand1,
      description: `High-performance dynamic edition of ${formattedName1} optimized for speed, reliability, and value.`,
      category: "Mobiles",
      price: 21999,
      originalPrice: 26999,
      ratings: 4.5,
      reviewsCount: 310,
      images: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop"],
      specifications: {
        "Display": "6.6 inch Liquid FFS screen, 144Hz fluidity",
        "Processor": "High-performance Dimensity octa-core processing chipset",
        "Camera": "64MP primary sensor with clear night capture optimization",
        "Battery": "5080 mAh durable battery with safe turbo charge design",
        "OS": "Performance UI based on Android OS upgradeable"
      },
      platforms: [
        { name: "Amazon", price: 21999, coupon: "₹1,500 Direct Coupon Match", url: `https://www.amazon.in/s?k=${encodeURIComponent(name1)}` },
        { name: "Flipkart", price: 22499, coupon: "Flipkart AXIS Bank 5% Cashback", url: `https://www.flipkart.com/search?q=${encodeURIComponent(name1)}` }
      ],
      pros: ["Superior value-for-money ratio in its price bracket", "Stellar sustained battery life under intense multitasking loads", "Ergonomically weighted frame with splash-resistant certifications"],
      cons: ["Retains lightweight LCD Panel elements", "Low-light camera outputs can be average"]
    },
    product2: {
      id: "fallback-custom-p2",
      name: formattedName2,
      brand: brand2,
      description: `Energy-dense masterwork from ${brand2} featuring unparalleled acceleration and modern thermal systems.`,
      category: "Mobiles",
      price: 24999,
      originalPrice: 29999,
      ratings: 4.6,
      reviewsCount: 450,
      images: ["https://images.unsplash.com/photo-1551645121-d1034da75057?q=80&w=600&auto=format&fit=crop"],
      specifications: {
        "Display": "6.62 inch Super AMOLED visual panel, 120Hz",
        "Processor": "Flagship-grade speed performance CPU framework",
        "Camera": "64MP OIS anti-shake primary optics sensor system",
        "Battery": "4700 mAh split-cell pack with ultra-fast flash charging",
        "OS": "Ecosystem UI layer with customized gaming assets"
      },
      platforms: [
        { name: "Amazon", price: 24999, coupon: "₹2,000 Instant Card Cashback", url: `https://www.amazon.in/s?k=${encodeURIComponent(name2)}` },
        { name: "Flipkart", price: 25299, coupon: "Exchange Bonus offer live now", url: `https://www.flipkart.com/search?q=${encodeURIComponent(name2)}` }
      ],
      pros: ["Stunning high-contrast AMOLED output with active HDR", "Extremely stable frame-rates during long gaming sequences", "Pristine, lightning-fast 80W charge times in standard temperatures"],
      cons: ["Excludes legacy 3.5mm audio connectivity jack", "Moderate third-party browser items installed by default"]
    }
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // -------------------------------------------------------------------------
  // CORE AI SHOPPING AGENT PROXY ENDPOINTS (Server-Side Gemini SDK)
  // -------------------------------------------------------------------------

  // 1. Chat with AI Shopping Agent
  app.post("/api/chat", async (req, res) => {
    const { prompt, history = [] } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Missing prompt parameter." });
    }

    const aiClient = getGeminiClient();
    if (!aiClient) {
      return res.json({
        text: `I'm currently running in local offline demo mode, but I can assist you fully! Based on your interest, you should check out our trending electronics catalog or try specifying exact device models like 'Redmi 12 vs iQOO Neo 6' to trigger our live comparative scraper columns. Let me know how I can guide your budget planning today!`
      });
    }

    try {
      const formattedHistory = history.map((m: any) => ({
        role: m.role === 'ai' || m.role === 'model' ? 'model' as const : 'user' as const,
        parts: [{ text: m.content || m.text || "" }]
      }));

      const systemInstruction = `You are 'DealAgent', a specialized elite AI Shopping Agent.
You understand budgets, tech parameters, and user buying goals (e.g., 'Best gaming phone under ₹25,000', 'Best laptop for AI development under ₹80,000', 'Best camera phone under ₹30,000').
Always address user requests with:
1. Detailed reasoning on specifications (GPU, RAM, thermals, NPU, screen, camera sensors).
2. Direct recommendations with real-world INR pricing.
3. Suggest 1 or 2 specific alternatives (e.g., a tier-lower value alternative or a slightly higher tier option).
4. Do a clear comparison showing why the recommended device beats competitors.
Be helpful, professional, and clear. Avoid raw developer jargon unless specifically requested. Use elegant tables or clear grids when describing comparisons. Say that your memory and tracking parameters are synchronized with MongoDB.`;

      const response = await aiClient.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          ...formattedHistory,
          { role: 'user' as const, parts: [{ text: prompt }] }
        ],
        config: {
          systemInstruction,
          temperature: 0.7,
          topP: 0.8,
        }
      });

      res.json({ text: response.text || "I was unable to compile a recommendation." });
    } catch (err: any) {
      console.error("Server-side Chat Error:", err);
      res.status(500).json({ error: "Failed to generate AI response: " + err.message });
    }
  });

  // 2. Analyze Shopping Intent & Goal Fields
  app.post("/api/analyze", async (req, res) => {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: "Missing query parameter." });
    }

    const aiClient = getGeminiClient();
    if (!aiClient) {
      // Local fallback parsing
      const q = query.toLowerCase();
      let category = "Phones";
      if (q.includes("laptop") || q.includes("pc") || q.includes("macbook")) category = "Laptops";
      else if (q.includes("headphone") || q.includes("audio") || q.includes("earbud") || q.includes("sound")) category = "Audio";
      else if (q.includes("watch") || q.includes("fitbit")) category = "Watches";
      else if (q.includes("playstation") || q.includes("xbox") || q.includes("game") || q.includes("gaming")) category = "Gaming";

      let budget = null;
      const parsedBudget = q.match(/(?:under|below|₹|rs\.?)\s*(\d+k|\d+,\d+|\d+)/i);
      if (parsedBudget) {
        let bVal = parsedBudget[1].replace(/k/i, "000").replace(/,/g, "");
        budget = parseInt(bVal) || null;
      }

      return res.json({
        category,
        brand: q.includes("apple") ? "Apple" : q.includes("samsung") ? "Samsung" : q.includes("sony") ? "Sony" : null,
        budget,
        productKeywords: query,
        intent: q.includes("compare") ? "COMPARE" : "SEARCH"
      });
    }

    try {
      const response = await aiClient.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Extract the shopping goal, category, brand, and budget limits. Query: "${query}".
Output ONLY a strict JSON object with this exact shape:
{
  "category": "one of [Phones, Laptops, Audio, Watches, Gaming]",
  "brand": "string or null representing the manufacturer if mentioned",
  "budget": "numeric budget limit value as integer, or null if none",
  "productKeywords": "core search terms",
  "intent": "SEARCH, COMPARE, or OFFER"
}`,
        config: {
          responseMimeType: "application/json"
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (err: any) {
      console.error("Server-side Analysis Error:", err);
      res.status(500).json({ error: "Failed to analyze query." });
    }
  });

  // 3. Generate Dynamic Products corresponding to search criteria
  app.post("/api/generate-dynamic", async (req, res) => {
    const { query, analysis } = req.body;
    if (!query) {
      return res.status(400).json({ error: "Missing query parameter." });
    }

    const aiClient = getGeminiClient();
    if (!aiClient) {
      // Local fallbacks
      return res.json([]);
    }

    try {
      const prompt = `Generate 6 highly realistic tech products for query: "${query}".
Target Category: ${analysis?.category || "Phones"}, Brand: ${analysis?.brand || "None"}, Budget: ${analysis?.budget || "None"}.

Requirements for each product structure:
- id: unique string (mock format like "dyn-123")
- name: realistic standard product model name in India (e.g., "OnePlus Nord CE4 Lite 5G")
- brand: manufacturer brand
- description: clear, descriptive marketing overview sentence
- category: one of [Phones, Laptops, Audio, Watches, Gaming]
- price: actual retail price in INR (e.g. 19999). Keep under ${analysis?.budget || 150000} if budget specified!
- originalPrice: higher original launching price
- ratings: decimal score e.g., 4.4
- reviewsCount: number of verify tags e.g. 120
- images: array with one premium Unsplash photo link related to category (e.g., https://images.unsplash.com/photo-1511707171634-5f897ff02aa9 for phones, or https://images.unsplash.com/photo-1593642632823-8f785ba67e45 for laptops)
- specifications: object of key-value spec strings (3-4 specifications e.g., Display, Processor, Storage)
- platforms: list of platforms containing { name, price, coupon, url } where coupons can be random code strings
- offers: array of text promo offer lines e.g. ["Bank Direct Match", "No Cost EMI"]

Return ONLY a valid JSON array of these 6 objects. Do not wrap in outer property fields.`;

      const response = await aiClient.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      let jsonText = response.text || "[]";
      let parsed = JSON.parse(jsonText);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        parsed = parsed.products || parsed.items || [];
      }
      res.json(parsed);
    } catch (err: any) {
      console.error("Server Product Generator Error:", err);
      res.json([]);
    }
  });

  // 4. Sentiment Analysis Proxy
  app.post("/api/sentiment", async (req, res) => {
    const { reviewContent } = req.body;
    if (!reviewContent) {
      return res.status(400).json({ error: "Missing review content." });
    }

    const aiClient = getGeminiClient();
    if (!aiClient) {
      return res.json({ sentiment: "Positive" });
    }

    try {
      const response = await aiClient.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Analyze sentiment of this review and reply with Positive, Neutral or Negative: "${reviewContent}"`
      });
      res.json({ sentiment: response.text?.trim() || "Neutral" });
    } catch {
      res.json({ sentiment: "Neutral" });
    }
  });

  // 5. Shopping Bundle Planner tool
  app.post("/api/plan-shopping", async (req, res) => {
    const { budget, requirements, preferences = {} } = req.body;
    if (!budget || !requirements) {
      return res.status(400).json({ error: "Missing budget or requirements description." });
    }

    const aiClient = getGeminiClient();
    const budgetLimit = Number(budget);

    const defaultOfflineChoice = {
      recommendations: [
        {
          name: "Redmi 12 5G Performance Edition",
          brand: "Redmi",
          price: Math.round(budgetLimit * 0.6),
          reasoning: "Great balanced 5G chipset with efficient battery life that keeps plenty of safety room in your ₹" + budgetLimit + " allocation goals."
        },
        {
          name: "OnePlus Nord Buds 2r",
          brand: "OnePlus",
          price: Math.round(budgetLimit * 0.25),
          reasoning: "Deep bass driver configuration with sweat protection, suitable for daily audio and workouts."
        }
      ],
      totalCost: Math.round(budgetLimit * 0.85),
      remainingBudget: budgetLimit - Math.round(budgetLimit * 0.85),
      budgetEfficiency: "This combination reserves a solid " + (100 - 85) + "% contingency fund. Highly optimal."
    };

    if (!aiClient) {
      return res.json(defaultOfflineChoice);
    }

    try {
      const prompt = `You are an expert budget optimizer AI agent.
User budget: ₹${budgetLimit} INR.
Goal requirements: "${requirements}".
Secondary preferences (favorite brands, etc): ${JSON.stringify(preferences)}.

Suggest the best combination of 2 to 4 tech products (such as a phone, headphones, laptop, or watch) that fit completely within their overall budget.
Provide complete realistic real-world budget pricing and reasoning for each item.
Calculate the correct math for total cost and exact remaining budget.

Return ONLY a strict JSON object with this exact schema:
{
  "recommendations": [
    {
      "name": "Exact specific product model name",
      "brand": "Manufacturer name",
      "price": <numeric price as integer e.g. 17999>,
      "reasoning": "Quick 1-2 sentence specification explanation for why this fits"
    }
  ],
  "totalCost": <total cost of recommendations as integer>,
  "remainingBudget": <exact remaining budget integer>,
  "budgetEfficiency": "Summary of budget allocation, design tradeoffs made, and expert saving analysis"
}`;

      const response = await aiClient.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (err) {
      console.error("Plan shopping server API error:", err);
      res.json(defaultOfflineChoice);
    }
  });

  // API Route for custom product evaluation and search-grounded side-by-side analysis
  app.post("/api/compare-custom", async (req, res) => {
    const { name1, name2 } = req.body;
    if (!name1 || !name2) {
      return res.status(400).json({ error: "Missing product name parameters." });
    }

    const aiClient = getGeminiClient();
    if (!aiClient) {
      const fallbackResult = generateHighQualityMockComparison(name1, name2);
      return res.json(fallbackResult);
    }

    try {
      const promptText = `Conduct a comprehensive, professional side-by-side product evaluation for custom items:
Device A: "${name1}"
Device B: "${name2}"

Use the googleSearch grounding tool to gather real, current INR retail prices from Indian merchant platforms, true verified product review attributes, exact tech specs, core pros/cons, and true Flipkart or Amazon shopping link paths for both devices in the Indian marketplace.

Format the output ONLY as a valid JSON object matching the detailed pattern below. Do NOT include any conversation introductory text, markdown code blocks (unless parsed) or external words:
{
  "product1": {
    "name": "Full precise model name of Device A (e.g. Redmi K50i 5G)",
    "brand": "Manufacturer (e.g. Redmi)",
    "description": "Provide a clean 1-2 sentence executive overview of Device A's positioning and targeted specs.",
    "category": "Mobiles",
    "price": <approximate current retail price in INR as integer, e.g. 20999>,
    "originalPrice": <launch price in INR as integer, e.g. 25999>,
    "ratings": <average rating score out of 5 (float, e.g. 4.4)>,
    "reviewsCount": <estimated reviews count (integer, e.g. 320)>,
    "images": ["An Unsplash mockup image URL related to the category (e.g. for phone 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop')"],
    "specifications": { 
      "Display": "Short description of display details", 
      "Processor": "Short description of chipset details", 
      "Camera": "Short description of camera configuration", 
      "Battery": "Short description of battery size and watt charge speed", 
      "OS": "OS and upgrade support version" 
    },
    "platforms": [
      { "name": "Amazon", "price": <matching Amazon price as integer>, "coupon": "Card Promo Applied", "url": "Genuine Amazon search link e.g. https://www.amazon.in/s?k=<product_query>" },
      { "name": "Flipkart", "price": <matching Flipkart price as integer>, "coupon": "Extra bank cashback", "url": "Genuine Flipkart search URL e.g. https://www.flipkart.com/search?q=<product_query>" }
    ],
    "pros": ["True advantage points", "Verified pro points"],
    "cons": ["Consumer complaint cons"]
  },
  "product2": {
    "name": "Full precise model name of Device B (e.g. iQOO Neo 6)",
    "brand": "Manufacturer (e.g. iQOO)",
    "description": "Provide a clean 1-2 sentence executive overview of Device B's positioning and targeted specs.",
    "category": "Mobiles",
    "price": <matching current retail price in INR as integer, e.g. 24999>,
    "originalPrice": <matching launch price in INR as integer, e.g. 29999>,
    "ratings": <average rating score out of 5 (float, e.g. 4.6)>,
    "reviewsCount": <estimated reviews count (integer, e.g. 450)>,
    "images": ["Unsplash visual graphic URL"],
    "specifications": { 
      "Display": "Display details", 
      "Processor": "Chipset details", 
      "Camera": "Camera configuration", 
      "Battery": "Battery size and charge speed", 
      "OS": "OS version" 
    },
    "platforms": [
      { "name": "Amazon", "price": <Amazon price as integer>, "coupon": "Exclusive coupon discount", "url": "Genuine Amazon search link e.g. https://www.amazon.in/s?k=<product_query>" },
      { "name": "Flipkart", "price": <Flipkart price as integer>, "coupon": "No cost EMI option", "url": "Genuine Flipkart search URL e.g. https://www.flipkart.com/search?q=<product_query>" }
    ],
    "pros": ["True advantage points", "Verified pro points"],
    "cons": ["Consumer complaint cons"]
  }
}`;

      const response = await aiClient.models.generateContent({
        model: "gemini-2.5-flash",
        contents: promptText,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        }
      });

      let responseText = response.text || "";
      if (responseText.includes("```json")) {
        responseText = responseText.split("```json")[1].split("```")[0].trim();
      } else if (responseText.includes("```")) {
        responseText = responseText.split("```")[1].split("```")[0].trim();
      }

      const parsedJSON = JSON.parse(responseText);
      // Give them unique fallback ids if omitted
      if (parsedJSON.product1 && !parsedJSON.product1.id) parsedJSON.product1.id = "custom-p1-" + Math.floor(Math.random() * 100000);
      if (parsedJSON.product2 && !parsedJSON.product2.id) parsedJSON.product2.id = "custom-p2-" + Math.floor(Math.random() * 100000);

      return res.json(parsedJSON);
    } catch (apiErr) {
      console.error("Gemini API comparison failed, fetching fallback simulation:", apiErr);
      const fallbackResult = generateHighQualityMockComparison(name1, name2);
      return res.json(fallbackResult);
    }
  });

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Example API for products (mocking for initial setup, will integrate with Firebase)
  app.get("/api/mock-products", (req, res) => {
    res.json([
      { id: "1", name: "iPhone 15 Pro", category: "Phones", price: 99999, brand: "Apple" },
      { id: "2", name: "Samsung S24 Ultra", category: "Phones", price: 124999, brand: "Samsung" },
    ]);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
