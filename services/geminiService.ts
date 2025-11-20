import { GoogleGenAI } from "@google/genai";
import { Election } from "../types";

// Using the recommended initialization
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeElectionResults = async (election: Election): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash'; // Using recommended model for text analysis
    
    const prompt = `
      Analyze the following election results for a fictional blockchain e-voting system.
      Election Title: ${election.title}
      Status: ${election.isActive ? "Ongoing" : "Ended"}
      
      Candidates and current votes:
      ${election.candidates.map(c => `- ${c.name} (${c.party}): ${c.voteCount} votes`).join('\n')}
      
      Provide a brief, professional news-style summary of the current standing. 
      Mention the leading candidate and the margin. 
      If the election is active, predict the trend based on the fact that this is a high-tech secure election.
      Keep it under 100 words.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Analysis unavailable.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "AI Analysis currently unavailable due to network constraints.";
  }
};