import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";

const genAI = new GoogleGenerativeAI(API_KEY);

export async function generateMealPlan(params: {
  budget: string;
  diet: string;
  time: string;
  ingredients: string[];
}) {
  if (!API_KEY) {
    throw new Error("Gemini API Key is missing. Please set VITE_GEMINI_API_KEY in your .env file.");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-3.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const prompt = `You are an expert nutritionist and chef.

Based on:
Budget: ${params.budget}
Diet Preference: ${params.diet}
Cooking Time: ${params.time}
Available Ingredients: ${params.ingredients.join(", ")}

Generate:
1. Breakfast
2. Lunch
3. Dinner

For each meal provide:
- Name
- Ingredients
- Preparation Steps
- Cooking Time
- Estimated Cost

Also generate:
- Grocery List
- Ingredient Substitutions
- Budget Analysis

Return ONLY valid JSON using the exact schema below.

EXPECTED JSON FORMAT:
{
  "breakfast": {
    "name": "",
    "ingredients": [],
    "steps": [],
    "cost": "",
    "time": ""
  },
  "lunch": {
    "name": "",
    "ingredients": [],
    "steps": [],
    "cost": "",
    "time": ""
  },
  "dinner": {
    "name": "",
    "ingredients": [],
    "steps": [],
    "cost": "",
    "time": ""
  },
  "groceryList": [],
  "substitutions": [],
  "budgetAnalysis": {
    "status": "",
    "message": ""
  }
}`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  return JSON.parse(responseText);
}
