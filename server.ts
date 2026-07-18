import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Parse incoming JSON
app.use(express.json());

// API route for AI Recipe Generation
app.post("/api/recipes/generate", async (req, res) => {
  try {
    const { ingredient, category = "dessert", preference = "baking" } = req.body;

    if (!ingredient || typeof ingredient !== "string" || ingredient.trim() === "") {
      res.status(400).json({ error: "Please provide at least one ingredient." });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets."
      });
      return;
    }

    // Initialize the Gemini API client with required User-Agent
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    const prompt = `Create a delicious, creative, and fully keto-friendly/low-carb recipe.
The recipe MUST focus on using or incorporating "${ingredient.trim()}" as a primary ingredient, and MUST use "Monkaura Allulose & Monk Fruit Blend" as the exclusive sugar-free sweetener.
Category of recipe: ${category}. Sweetener usage style: ${preference}.

Ensure the recipe is 100% realistic, has accurate measurements, is safe for keto/diabetics, and is delicious.
In the ingredients list, include where "Monkaura Sweetener" is used (e.g. "3 tbsp Monkaura Allulose & Monk Fruit Blend").
Include clear step-by-step instructions.
Provide precise nutritional info per serving, and highlight how Monkaura saves sugar/carbs/calories.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional keto pastry chef and master of sugar-free culinary arts. You specialize in crafting incredible desserts and baked goods using Monkaura (an Allulose and Monk Fruit sweetener blend). Monkaura is unique because it bakes, browns, and caramelizes exactly like real sugar with zero sugar spikes and zero net carbs. You must always output responses strictly in the requested JSON structure.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["recipeName", "description", "prepTime", "cookTime", "servings", "ingredients", "instructions", "nutrition", "chefTip"],
          properties: {
            recipeName: {
              type: Type.STRING,
              description: "Elegant, appetizing name of the keto-friendly recipe."
            },
            description: {
              type: Type.STRING,
              description: "A short, mouth-watering description of the recipe (1-2 sentences)."
            },
            prepTime: {
              type: Type.STRING,
              description: "Preparation time, e.g., '15 mins'."
            },
            cookTime: {
              type: Type.STRING,
              description: "Cooking/baking time, e.g., '25 mins'."
            },
            servings: {
              type: Type.STRING,
              description: "Number of servings, e.g., '8 servings'."
            },
            ingredients: {
              type: Type.ARRAY,
              description: "List of ingredients with precise measurements. Highlight Monkaura.",
              items: {
                type: Type.STRING
              }
            },
            instructions: {
              type: Type.ARRAY,
              description: "Step-by-step cooking instructions.",
              items: {
                type: Type.STRING
              }
            },
            nutrition: {
              type: Type.OBJECT,
              required: ["calories", "netCarbs", "fat", "protein", "monkauraSavings"],
              properties: {
                calories: { type: Type.STRING, description: "Calories per serving" },
                netCarbs: { type: Type.STRING, description: "Net carbs per serving, e.g. '2g'" },
                fat: { type: Type.STRING, description: "Fat per serving, e.g. '14g'" },
                protein: { type: Type.STRING, description: "Protein per serving, e.g. '4g'" },
                monkauraSavings: { type: Type.STRING, description: "A sentence highlighting the sugar/calorie savings compared to regular sugar, specifically mentioning Monkaura." }
              }
            },
            chefTip: {
              type: Type.STRING,
              description: "A professional baker's or chef's tip for perfecting this specific recipe using Monkaura."
            }
          }
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response received from Gemini API");
    }

    const recipeData = JSON.parse(responseText.trim());
    res.json(recipeData);

  } catch (error: any) {
    console.error("Error generating recipe:", error);
    res.status(500).json({ error: error?.message || "An unexpected error occurred while generating the recipe." });
  }
});

// Setup Vite or Static assets
async function startServer() {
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
