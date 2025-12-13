import { NextResponse } from "next/server";

const PERPLEXITY_API_URL = "https://api.perplexity.ai/chat/completions";

export type AIGenerationType =
    | "product_description"
    | "marketing_caption"
    | "pricing_suggestion"
    | "email_response";

interface AIRequest {
    type: AIGenerationType;
    context: any;
}

export async function generateAIContent(type: AIGenerationType, context: any) {
    const apiKey = process.env.PERPLEXITY_API_KEY;

    if (!apiKey) {
        // Return mock data if no API key is present (for development)
        console.warn("PERPLEXITY_API_KEY not found. Returning mock data.");
        return getMockResponse(type, context);
    }

    const prompt = buildPrompt(type, context);

    try {
        const response = await fetch(PERPLEXITY_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: "sonar", // Perplexity's default model
                messages: [
                    {
                        role: "system",
                        content: "You are an expert e-commerce assistant for Sello, a platform for small business owners. Your goal is to help sellers write better content, sell more, and save time. Keep responses concise, professional, and engaging.",
                    },
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                temperature: 0.7,
            }),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`Perplexity API Error: ${error}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error("AI Generation Error:", error);
        throw error;
    }
}

function buildPrompt(type: AIGenerationType, context: any): string {
    switch (type) {
        case "product_description":
            return `Write a compelling and SEO-friendly product description for a product named "${context.name}". 
      Key features/keywords: ${context.keywords || "N/A"}. 
      Tone: ${context.tone || "Professional and persuasive"}.
      Keep it under 200 words. Use bullet points for features if appropriate.`;

        case "marketing_caption":
            return `Write a catchy social media caption (Instagram/Facebook) for a product named "${context.name}".
      Description: ${context.description || "N/A"}.
      Goal: Drive sales.
      Include 3-5 relevant hashtags.`;

        case "pricing_suggestion":
            return `Suggest a competitive price range for a product named "${context.name}" in the "${context.category || "General"}" category.
      Description: ${context.description || "N/A"}.
      Current price: ${context.currentPrice || "N/A"}.
      Explain your reasoning briefly based on general market trends for this type of item.`;

        case "email_response":
            return `Draft a professional and polite email response to a customer named "${context.customerName}".
      Situation: ${context.situation}.
      Key points to include: ${context.keyPoints}.
      Keep it empathetic and solution-oriented.`;

        default:
            return "Assist with e-commerce task.";
    }
}

function getMockResponse(type: AIGenerationType, context: any): string {
    // Simulate network delay
    // await new Promise(resolve => setTimeout(resolve, 1000));

    switch (type) {
        case "product_description":
            return `(MOCK AI) Experience the ultimate quality with the ${context.name}. Designed for modern lifestyles, this product features premium materials and exceptional durability. \n\nKey Features:\n• High-quality construction\n• Modern and sleek design\n• Versatile for everyday use\n\nUpgrade your collection today with this must-have item.`;

        case "marketing_caption":
            return `(MOCK AI) ✨ Discover the new ${context.name}! ✨\n\nUpgrade your style with our latest arrival. Perfect for any occasion and built to last. Don't miss out - stock is limited! 🛍️\n\n#${context.name.replace(/\s+/g, "")} #NewArrival #ShopNow #Sello`;

        case "pricing_suggestion":
            return `(MOCK AI) Based on market analysis for similar items in the ${context.category || "General"} category, a competitive price range would be between LKR 2,500 - LKR 3,500. This positions the product as a mid-range quality option.`;

        default:
            return "(MOCK AI) Content generated successfully.";
    }
}
