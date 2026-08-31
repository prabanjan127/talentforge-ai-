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

function mockResponse(instructionKey, prompt) {
  const mocks = {
    resumeReview: `### Mock Resume Review (Demo Mode — Gemini not configured)\n\n**Match Score: 78/100**\n\n**Missing Keywords:** React 19, Cloud Run, Firestore Rules, Gemini AI Studio\n\n**Improvements:**\n1. Add quantified impact: "Improved load time by 30% using Vite"\n2. Move Cloud Run deployment to top\n3. Add link to GitHub\n\n**Verdict:** Strong fit for Software Engineer role — add 2 keywords and re-apply.\n\n> Prompt received: ${prompt.slice(0,120)}...`,
    coverLetter: `Dear Hiring Manager,\n\nI am excited to apply for the role... (Mock cover letter — configure GEMINI_API_KEY for real generation)\n\nWith experience in React, Node, and Cloud Run, I built TalentForge AI...\n\nSincerely,\nDemo User`,
    gapAnalysis: `### Mock Gap Analysis (Demo Mode)\n\n**Gaps:** Missing Cloud Run experience, Gemini prompting\n\n**30-60-90 Plan:**\n- 30d: Complete Codelab, learn Firestore rules\n- 60d: Build 2 AI features\n- 90d: Deploy to Cloud Run + polish\n\n> Configure GEMINI_API_KEY for personalized plan.`,
    mockInterview: `Hello! I'm your hiring manager for this role (Mock Interview — Demo Mode).\n\n**Question 1:** Tell me about a challenging project where you used Firebase and Gemini.\n\n*Please answer, and I'll give feedback then ask next question. (Set GEMINI_API_KEY for real AI)*`,
  };
  return mocks[instructionKey] || mocks.resumeReview;
}

async function generate(prompt, instructionKey, history = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes('your_') || apiKey === 'demo') {
    console.warn(`[gemini] Demo mock for ${instructionKey} — GEMINI_API_KEY not set`);
    // Simulate latency
    await new Promise(r => setTimeout(r, 600));
    if (instructionKey === 'mockInterview' && history.length > 0) {
      return `**Feedback on your last answer:** Strong structure! (mock)\n\n**Next Question:** How do you handle Firestore security for multi-tenant data?\n\n*(Demo mode — add GEMINI_API_KEY for real follow-up)*`;
    }
    return mockResponse(instructionKey, prompt);
  }
  const systemInstruction = SYSTEM_INSTRUCTIONS[instructionKey] || SYSTEM_INSTRUCTIONS.resumeReview;
  const model = getModel(systemInstruction);
  if (history.length > 0) {
    const chat = model.startChat({ history });
    const result = await chat.sendMessage(prompt);
    return result.response.text();
  }
  const result = await model.generateContent(prompt);
  return result.response.text();
}

module.exports = { generate, SYSTEM_INSTRUCTIONS, getModel };
