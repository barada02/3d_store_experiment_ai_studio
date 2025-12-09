import { GoogleGenAI, Type, Schema } from "@google/genai";
import { WorldConfig } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const worldSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    themeName: { type: Type.STRING, description: "A creative name for the generated world theme" },
    groundColor: { type: Type.STRING, description: "Hex color code for the ground" },
    skyColor: { type: Type.STRING, description: "Hex color code for the background sky" },
    ambientLightIntensity: { type: Type.NUMBER, description: "Intensity of ambient light (0.1 to 2.0)" },
    fogColor: { type: Type.STRING, description: "Hex color code for the fog (should match sky usually)" },
    fogDensity: { type: Type.NUMBER, description: "Density of fog (0.0 to 0.1)" },
    walls: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          position: {
            type: Type.ARRAY,
            items: { type: Type.NUMBER },
            description: "x, y, z coordinates. y should be height/2 to sit on ground. Keep x/z between -20 and 20."
          },
          scale: {
            type: Type.ARRAY,
            items: { type: Type.NUMBER },
            description: "x (width), y (height), z (depth). Walls should be thick enough to see."
          },
          color: { type: Type.STRING, description: "Hex color code" },
        },
        required: ["position", "scale", "color"]
      }
    }
  },
  required: ["themeName", "groundColor", "skyColor", "ambientLightIntensity", "fogColor", "fogDensity", "walls"]
};

export const generateWorld = async (prompt: string): Promise<WorldConfig> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a level layout consisting of walls based on this description: "${prompt}". 
      Create a maze, room, or set of obstacles using walls. 
      IMPORTANT: Leave the center area at (0,0,0) empty so the player doesn't get stuck inside a wall immediately.
      Generate between 8 and 20 walls to create an interesting layout.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: worldSchema,
        systemInstruction: "You are a level designer. You create interesting 3D layouts using walls. You choose colors that match the requested theme.",
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      // Ensure IDs are unique strings
      data.walls = data.walls.map((wall: any, index: number) => ({
        ...wall,
        id: wall.id || `wall-${index}-${Date.now()}`
      }));
      return data as WorldConfig;
    }
    
    throw new Error("No response text generated");
  } catch (error) {
    console.error("Failed to generate world:", error);
    throw error;
  }
};
