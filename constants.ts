import { profileData } from './profile';

// We convert the object to a string to pass it to the Gemini System Instruction.
// This ensures the AI reads the exact structured data you provided.
export const USER_PROFILE_CONTEXT = JSON.stringify(profileData, null, 2);

export const WELCOME_MESSAGE = "Hello! I am Athanasios (Sakis)'s AI assistant. Feel free to ask me anything about automations and development.\n\nBefore we begin, **could you please share your name and email or LinkedIn profile?** (Optional)";

export const MODEL_NAME = "gemini-3-flash-preview";