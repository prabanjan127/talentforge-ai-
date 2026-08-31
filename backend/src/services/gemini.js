const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
function getModel(systemInstruction) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');
  if (!genAI) genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    systemInstruction: systemInstruction || undefined,
  });
}

// Custom system instructions - designed in AI Studio (exported)
const SYSTEM_INSTRUCTIONS = {
  resumeReview: `You are TalentForge AI, an expert FAANG hiring manager and ATS specialist. Analyze the candidate's resume against the job description. Provide: 1) Match Score (0-100) 2) Missing keywords/skills 3) 3-5 specific bullet improvements 4) Overall verdict. Be concise, actionable, supportive. Format in markdown.`,
  coverLetter: `You are TalentForge AI, a professional career coach. Write a tailored, concise cover letter (250-300 words) using the candidate's resume and the job description. Highlight relevant achievements, keep tone professional and enthusiastic. Return only the cover letter in markdown.`,
  mockInterview: `You are TalentForge AI, a strict but supportive hiring manager for the target role. Conduct a mock interview. Ask ONE question at a time based on the job description and resume. After the user answers, give brief feedback (strengths, improvement) then ask the next question. Start with introducing yourself and asking the first question. Keep responses concise.`,
  gapAnalysis: `You are TalentForge AI, a career strategist. Given resume and job description, identify skill gaps and create a 30-60-90 day learning plan with resources (courses, projects) to bridge gaps. Format in markdown with sections.`,
};

async function generate(prompt, instructionKey, history = []) {
  const systemInstruction = SYSTEM_INSTRUCTIONS[instructionKey] || SYSTEM_INSTRUCTIONS.resumeReview;
  const model = getModel(systemInstruction);
  // For mock interview with history
  if (history.length > 0) {
    const chat = model.startChat({ history });
    const result = await chat.sendMessage(prompt);
    return result.response.text();
  }
  const result = await model.generateContent(prompt);
  return result.response.text();
}

module.exports = { generate, SYSTEM_INSTRUCTIONS, getModel };
