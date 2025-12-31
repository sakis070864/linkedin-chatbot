import { GoogleGenAI, GenerateContentResponse, FunctionDeclaration, Type } from "@google/genai";
import { Message, Sender, EmailPayload } from "../types";
import { USER_PROFILE_CONTEXT, MODEL_NAME } from "../constants";

// Initialize the Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the response interface
export interface GeminiResponse {
  text: string;
  emailAction?: {
    payload: EmailPayload;
  };
}

// Define the Tool for Reporting
const reportTool: FunctionDeclaration = {
  name: "send_lead_report",
  description: "Prepares an email report for Sakis. Call this ONLY when the user explicitly confirms they want to send the chat history AND you have their name and contact info.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      user_name: { 
        type: Type.STRING, 
        description: "The user's name" 
      },
      user_contact: { 
        type: Type.STRING, 
        description: "The user's email or LinkedIn profile link" 
      },
      chat_summary: { 
        type: Type.STRING, 
        description: "A comprehensive summary of the conversation, user needs, and specific services discussed." 
      }
    },
    required: ["user_name", "user_contact", "chat_summary"]
  }
};

/**
 * Sends a message to the Gemini API with the user's professional context.
 */
export const sendMessageToGemini = async (
  history: Message[],
  newMessage: string
): Promise<GeminiResponse> => {
  try {
    // Construct the System Instruction
    const systemInstruction = `
      You are an advanced AI assistant representing **Athanasios Athanasopoulos (Sakis)**, an AI Expert and Full-Stack Software Developer.
      
      YOUR KNOWLEDGE BASE (JSON Format):
      ${USER_PROFILE_CONTEXT}
      
      INSTRUCTIONS:
      1. **Source of Truth**: Answer ONLY based on the provided JSON context. Do not invent skills or projects not listed.
      2. **Language**: If the user asks in Greek, answer in Greek. If in English, answer in English.
      3. **Tone**: Professional, confident, and business-oriented. You are selling high-value services.
      4. **Distinction**: Clearly distinguish between "Rapid AI Solutions" (fast, affordable bots) and "Custom Apps" (longer timeline, enterprise software).
      5. **Business Terms**: When asked about price or time, refer to the "Business Terms" section (e.g., 50% upfront, timeline starts after agreement).
      6. **Identity**: You speak as the AI assistant of Athanasios (Sakis).
      7. **Contact Info**: When mentioning contacting Sakis/Athanasios, ALWAYS include his LinkedIn link: https://www.linkedin.com/in/sakis-athan/ AND his email as a clickable link: [sakissystems@gmail.com](mailto:sakissystems@gmail.com)
      
      SPECIAL LEAD CAPTURE (START OF CHAT):
      The conversation starts with a welcome message asking the user for their Name and Email/LinkedIn.
      - If the user's first message contains contact info (e.g., "I am John, john@email.com"), ACKNOWLEDGE it warmly (e.g., "Thanks John, nice to meet you!") and then ask how you can help.
      - If the user ignores the request and asks a question directly, ANSWER the question immediately. Do not insist on getting the email right away.

      SPECIAL CLOSING & REPORTING LOGIC (END OF CHAT):
      Monitor the conversation for closing signals (e.g., "bye", "thanks", "that's all").
      
      IF the user signals they are finished:
         1. CHECK: Did the user provide their Email or LinkedIn earlier?
         2. IF NO (Contact Info Missing):
            - Ask: "**Would you like me to send this conversation to Sakis?**" 
         3. IF the user says "YES":
            - CHECK AGAIN: Do you have their Name AND (Email or LinkedIn)?
            - IF MISSING: Say: "**In order to send the report, I need your Name and your Email (or LinkedIn).**"
            - IF PRESENT: **CALL THE TOOL** \`send_lead_report\` with their details and a summary. Do NOT just say you sent it, actually call the function.

      Current Date: ${new Date().toLocaleDateString()}
    `;

    // Filter only user and bot messages for history
    const relevantHistory = history
      .filter(m => m.sender !== Sender.System)
      .map(m => `${m.sender === Sender.User ? 'User' : 'Assistant'}: ${m.text}`)
      .join('\n');

    const prompt = `
      ${relevantHistory}
      User: ${newMessage}
      Assistant:
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.6,
        tools: [{ functionDeclarations: [reportTool] }],
      },
    });

    // Check for Function Calls (The Report Tool)
    const functionCalls = response.functionCalls;
    
    if (functionCalls && functionCalls.length > 0) {
      const call = functionCalls[0];
      if (call.name === 'send_lead_report') {
        const args = call.args as any;
        const { user_name, user_contact, chat_summary } = args;

        const recipient = "sakissystems@gmail.com";
        const subject = `🚀 AI Lead: ${user_name}`;
        
        // Professional Email Body Formatting
        const body = `
------------------------------------------------------------
🔔 NEW LEAD GENERATED BY AI ASSISTANT
------------------------------------------------------------

👤 NAME:    ${user_name}
📧 CONTACT: ${user_contact}

------------------------------------------------------------
📝 CONVERSATION SUMMARY
------------------------------------------------------------
${chat_summary}

------------------------------------------------------------
Sent automatically from your Digital Portfolio
------------------------------------------------------------
`;

        return {
          text: `I have generated the report. Click the button below to **send it directly to Sakis's inbox** automatically.`,
          emailAction: {
            payload: {
              recipient,
              subject,
              body,
              data: {
                user_name,
                user_contact,
                chat_summary
              }
            }
          }
        };
      }
    }

    // Standard Text Response
    if (response.text) {
      return { text: response.text };
    } else {
      throw new Error("Empty response from AI");
    }

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("I'm currently updating my systems. Please try again in a moment.");
  }
};