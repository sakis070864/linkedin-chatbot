import React, { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Mail, Code2, Bot as BotIcon, Sparkles, Terminal, Cpu, AlertTriangle } from 'lucide-react';
import { ChatBubble } from './components/ChatBubble';
import { ChatInput } from './components/ChatInput';
import { Message, Sender, MessageAction } from './types';
import { sendMessageToGemini } from './services/geminiService';
import { WELCOME_MESSAGE } from './constants';
import { profileData } from './profile';

// ==================================================================================
// ✅ GOOGLE SCRIPT CONNECTED (Using .env.local)
// ==================================================================================
const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL || "";
// ==================================================================================

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: WELCOME_MESSAGE,
      sender: Sender.Bot,
      timestamp: new Date(),
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check if the script is configured
  const isConfigured = GOOGLE_SCRIPT_URL !== "" && !GOOGLE_SCRIPT_URL.includes("YOUR_GOOGLE_SCRIPT");

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // --- ACTION HANDLER (DIRECT GOOGLE SENDING) ---
  const handleActionClick = async (action: MessageAction) => {
    // 1. Λειτουργία Αποστολής Email
    if (action.type === 'email' && action.payload) {
      const { payload } = action;

      if (!isConfigured) {
        alert(
          '⚠️ CONNECTION REQUIRED ⚠️\n\nPlease check your .env.local for the GOOGLE_SCRIPT_URL.'
        );
        return;
      }
      
      try {
        await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors', 
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            recipient: payload.recipient,
            subject: payload.subject,
            body: payload.body
          })
        });
        
        // Μήνυμα επιτυχίας με το κουμπί Close Chat
        const successMessage: Message = {
          id: uuidv4(),
          text: `✅ Success! The report has been sent to Sakis inbox (${payload.recipient}).`,
          sender: Sender.Bot,
          timestamp: new Date(),
          action: {
            label: "Close Chat",
            type: 'close'
          }
        };
        setMessages((prev) => [...prev, successMessage]);

        // Αυτόματο κλείσιμο μετά από 40 δευτερόλεπτα
        setTimeout(() => {
          window.close();
        }, 40000);

      } catch (error) {
        console.error('Google Script Error:', error);
        alert('❌ Connection Failed. Please check your internet connection.');
      }

    // 2. Νέα Λειτουργία: Άμεσο Κλείσιμο
    } else if (action.type === 'close') {
      window.close();

    // 3. Λειτουργία Συνδέσμων
    } else if (action.url) {
      window.open(action.url, '_blank');
    }
  };

  const handleSendMessage = async (text: string) => {
    const userMessage: Message = {
      id: uuidv4(),
      text,
      sender: Sender.User,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await sendMessageToGemini(messages, text);
      
      const botMessage: Message = {
        id: uuidv4(),
        text: response.text,
        sender: Sender.Bot,
        timestamp: new Date(),
      };

      if (response.emailAction && response.emailAction.payload) {
        botMessage.action = {
          label: "📧 Click to Send Report",
          type: 'email',
          payload: response.emailAction.payload
        };
      }

      setMessages((prev) => [...prev, botMessage]);

    } catch (error) {
      const errorMessage: Message = {
        id: uuidv4(),
        text: error instanceof Error ? error.message : "Something went wrong.",
        sender: Sender.Bot,
        timestamp: new Date(),
        isError: true
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 via-indigo-50/50 to-purple-50/50 text-slate-800 font-sans selection:bg-purple-100">
      
      {!isConfigured && (
        <div className="fixed top-0 left-0 right-0 z-[60] bg-amber-500 text-white px-4 py-2 text-center text-sm font-bold shadow-md animate-pulse">
           ⚠️ SETUP INCOMPLETE: Please check your GOOGLE_SCRIPT_URL in .env.local
        </div>
      )}

      <header className={`fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-white/60 shadow-sm py-3 px-4 md:px-6 transition-all duration-300 ${!isConfigured ? 'mt-9' : ''}`}>
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative group cursor-pointer">
              {!imageError && profileData.personalInfo.avatar ? (
                <img 
                  src={profileData.personalInfo.avatar} 
                  alt={profileData.personalInfo.name} 
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover ring-2 ring-purple-500 shadow-lg shadow-purple-500/20 transition-transform duration-300 group-hover:scale-105"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="bg-gradient-to-br from-violet-600 to-fuchsia-600 p-2 rounded-full text-white shadow-lg w-10 h-10 md:w-12 md:h-12 flex items-center justify-center ring-2 ring-white">
                  <BotIcon size={24} />
                </div>
              )}
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-slate-900 via-violet-800 to-fuchsia-700 bg-clip-text text-transparent">
                {profileData.personalInfo.name}
              </h1>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                  {profileData.personalInfo.role}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4">
            <a 
              href={`mailto:${profileData.personalInfo.contact}`} 
              className="hidden sm:flex items-center gap-2 text-slate-500 hover:text-violet-600 transition-colors px-3 py-1.5 rounded-full hover:bg-violet-50 border border-transparent hover:border-violet-100 group"
            >
              <Mail size={16} className="group-hover:animate-bounce" />
              <span className="text-xs font-semibold">{profileData.personalInfo.contact}</span>
            </a>
          </div>
        </div>
      </header>

      <main className={`flex-1 overflow-y-auto pb-32 px-4 scroll-smooth ${!isConfigured ? 'pt-36' : 'pt-24'}`}>
        <div className="max-w-3xl mx-auto space-y-6">
          
          {messages.length === 1 && (
             <div className="relative bg-white/80 backdrop-blur-md border border-white/60 rounded-3xl p-8 shadow-xl shadow-indigo-100/50 text-center transform transition-all hover:shadow-2xl hover:shadow-purple-100/50 mb-8 overflow-hidden">
               <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-200/30 rounded-full blur-2xl"></div>
               <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-200/30 rounded-full blur-2xl"></div>

               <div className="relative z-10">
                 <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-600 rounded-2xl mb-5 shadow-inner ring-1 ring-white">
                   <Sparkles size={28} />
                 </div>
                 <h2 className="text-xl md:text-3xl font-extrabold text-slate-800 mb-3 tracking-tight">
                   Digital Portfolio <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Assistant</span>
                 </h2>
                 <p className="text-slate-600 text-sm md:text-base mb-8 max-w-lg mx-auto leading-relaxed font-medium">
                   Exploring <span className="text-violet-700 font-bold">Rapid AI Solutions</span> & <span className="text-fuchsia-700 font-bold">Custom Enterprise Software</span>. Let's build the future together.
                 </p>
                 <div className="flex flex-wrap justify-center gap-3">
                   <div className="flex items-center gap-1.5 px-4 py-2 bg-white/80 backdrop-blur border border-slate-100 rounded-xl shadow-sm text-xs font-bold text-slate-600 hover:scale-105 transition-transform hover:border-violet-200">
                     <Code2 size={16} className="text-blue-500"/> React & TS
                   </div>
                   <div className="flex items-center gap-1.5 px-4 py-2 bg-white/80 backdrop-blur border border-slate-100 rounded-xl shadow-sm text-xs font-bold text-slate-600 hover:scale-105 transition-transform hover:border-yellow-200">
                     <Terminal size={16} className="text-yellow-600"/> Python
                   </div>
                   <div className="flex items-center gap-1.5 px-4 py-2 bg-white/80 backdrop-blur border border-slate-100 rounded-xl shadow-sm text-xs font-bold text-slate-600 hover:scale-105 transition-transform hover:border-purple-200">
                     <Sparkles size={16} className="text-fuchsia-500"/> Gemini API
                   </div>
                   <div className="flex items-center gap-1.5 px-4 py-2 bg-white/80 backdrop-blur border border-slate-100 rounded-xl shadow-sm text-xs font-bold text-slate-600 hover:scale-105 transition-transform hover:border-emerald-200">
                     <Cpu size={16} className="text-emerald-500"/> AI Agents
                   </div>
                 </div>
               </div>
             </div>
          )}

          {messages.map((msg) => (
            <ChatBubble 
              key={msg.id} 
              message={msg} 
              botAvatarUrl={!imageError ? profileData.personalInfo.avatar : undefined} 
              onActionClick={handleActionClick}
            />
          ))}
          
          {isLoading && (
            <div className="flex items-center gap-3 text-slate-400 ml-1 md:ml-0 animate-in fade-in duration-300">
               <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white flex items-center justify-center border border-purple-100 shadow-sm">
                  <div className="w-2 h-2 bg-violet-500 rounded-full animate-ping"></div>
               </div>
               <span className="text-xs font-bold text-violet-400 animate-pulse uppercase tracking-wider">AI Thinking...</span>
            </div>
          )}
          <div ref={messagesEndRef} className="h-12"/>
        </div>
      </main>

      <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default App;