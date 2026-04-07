
import { GoogleGenAI, Type } from "@google/genai";
import { User } from "../types";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is missing. Please set it in the environment.");
  }
  return new GoogleGenAI({ apiKey: apiKey || "" });
};

export const professionalizeLog = async (tasks: string, learning: string, challenges: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Transform the following informal internship notes into a single, polished, professional logbook entry suitable for corporate reporting.
      
      TASKS: ${tasks}
      LEARNING: ${learning}
      CHALLENGES: ${challenges}
      
      Make it concise, formal, and achievement-oriented. Use bullet points if necessary.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
};

export const generateAIReport = async (
  type: 'daily' | 'weekly' | 'overall',
  projectTitle: string,
  logs: string,
  userName: string
) => {
  try {
    const ai = getAI();
    let prompt = "";

    if (type === 'daily') {
      prompt = `Generate a formal Daily Internship Progress Report for ${userName} for the project "${projectTitle}" based on the following logs.
      The report should include:
      1. Daily Summary
      2. Tasks Completed
      3. Key Learnings
      4. Challenges & Solutions
      
      LOGS: ${logs}
      
      Format it with professional headings and a clear structure.`;
    } else if (type === 'weekly') {
      prompt = `Generate a formal Weekly Internship Report for ${userName} for the project "${projectTitle}" based on the following logs.
      The report should include:
      1. Weekly Overview
      2. Major Tasks Completed
      3. Technical Skills Demonstrated
      4. Goals for Next Week
      
      LOGS: ${logs}
      
      Format it with professional headings and a clear structure.`;
    } else {
      prompt = `Generate a comprehensive Overall Project Internship Report for ${userName} for the project "${projectTitle}" based on the following logs.
      The report should include:
      1. Project Executive Summary
      2. Key Contributions & Deliverables
      3. Technical Skills Mastered
      4. Professional Growth & Soft Skills
      5. Conclusion & Recommendations
      
      LOGS: ${logs}
      
      Format it with professional headings, a clear structure, and a formal tone suitable for a final evaluation.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate report. Please check your API key or try again later.";
  }
};

export const generateResume = async (user: User, logs: string) => {
  try {
    const ai = getAI();
    const prompt = `Generate a professional, modern resume for ${user.name} based on their internship experience.
    
    USER PROFILE:
    Name: ${user.name}
    Email: ${user.email}
    University: ${user.university || 'N/A'}
    Role: ${user.role}
    Roll No: ${user.rollNo || 'N/A'}
    Bio: ${user.bio || 'N/A'}
    
    INTERNSHIP LOGS (EXPERIENCE):
    ${logs}
    
    The resume should include:
    1. Professional Summary (based on bio and logs)
    2. Education (University)
    3. Experience (Internship details, key achievements from logs)
    4. Skills (Extracted from logs and bio)
    5. Projects (Extracted from logs)
    
    Format the output in clean Markdown with professional headings. Use bullet points for achievements.
    Make it look like a real resume that can be used for job applications.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate resume. Please try again later.";
  }
};
