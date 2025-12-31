import React, { useState, KeyboardEvent, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles } from 'lucide-react';

interface ChatInputProps {
  onSend: (text: string) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, isLoading }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      onSend(input.trim());
      setInput('');
      // Reset height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-50 via-slate-50/90 to-transparent z-40">
      <div className={`max-w-3xl mx-auto relative flex items-end gap-2 bg-white rounded-[2rem] p-2 transition-all duration-300 ${
        isFocused 
          ? 'shadow-2xl ring-2 ring-purple-500/20 shadow-purple-500/20' 
          : 'shadow-xl shadow-purple-200/50 border border-purple-100'
      }`}>
        
        {/* Decorative Icon */}
        <div className="hidden sm:flex items-center justify-center w-10 h-10 mb-1 ml-1 text-purple-500">
           <Sparkles size={18} />
        </div>

        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Ask about my projects, skills, or rates..."
          className="w-full bg-transparent border-none focus:ring-0 resize-none max-h-32 py-3 px-2 text-slate-700 placeholder-slate-400 leading-relaxed text-sm md:text-base"
          rows={1}
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className={`p-3 rounded-full mb-1 flex-shrink-0 transition-all duration-300 transform ${
            input.trim() && !isLoading
              ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:shadow-lg hover:scale-105 hover:shadow-purple-500/30'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} className={input.trim() ? "translate-x-0.5" : ""} />}
        </button>
      </div>
      <div className="text-center mt-2 pb-1">
        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
          AI Assistant Powered by Gemini 3 Flash
        </p>
      </div>
    </div>
  );
};