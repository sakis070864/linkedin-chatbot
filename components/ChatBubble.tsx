import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Message, Sender, MessageAction } from '../types';
// Προσθέτουμε το εικονίδιο X για το κλείσιμο
import { User, Bot, AlertCircle, Mail, ExternalLink, Send, X } from 'lucide-react'; 

interface ChatBubbleProps {
  message: Message;
  botAvatarUrl?: string;
  onActionClick?: (action: MessageAction) => void;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, botAvatarUrl, onActionClick }) => {
  const isUser = message.sender === Sender.User;
  const isError = message.isError;
  const [imageError, setImageError] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleAction = async () => {
    if (message.action && onActionClick) {
      setIsSending(true);
      await onActionClick(message.action);
      setIsSending(false);
    }
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'} group animate-in slide-in-from-bottom-2 duration-300`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center overflow-hidden shadow-md transition-transform duration-200 group-hover:scale-105 ${
          isUser 
            ? 'bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white ring-2 ring-violet-100' 
            : isError 
            ? 'bg-red-100 text-red-600 ring-2 ring-red-50' 
            : 'bg-white text-violet-600 ring-2 ring-white shadow-sm'
        }`}>
          {isUser ? (
            <User size={18} />
          ) : isError ? (
            <AlertCircle size={18} />
          ) : (botAvatarUrl && !imageError) ? (
            <img 
              src={botAvatarUrl} 
              alt="AI" 
              className="w-full h-full object-cover" 
              onError={() => setImageError(true)}
            />
          ) : (
            <Bot size={18} />
          )}
        </div>

        {/* Message Body */}
        <div className={`px-6 py-4 text-sm md:text-[15px] leading-relaxed relative flex flex-col gap-2 ${
          isUser 
            ? 'bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 text-white rounded-3xl rounded-br-sm shadow-lg shadow-purple-500/30' 
            : isError
            ? 'bg-red-50 border border-red-100 text-red-800 rounded-3xl rounded-bl-sm shadow-md'
            : 'bg-white/95 backdrop-blur-sm text-slate-700 border border-purple-100 rounded-3xl rounded-bl-sm shadow-[0_8px_30px_rgb(167,139,250,0.3)] hover:shadow-[0_8px_30px_rgb(167,139,250,0.4)] transition-shadow duration-300'
        }`}>
          {isUser ? (
            <div className="whitespace-pre-wrap font-medium tracking-wide">{message.text}</div>
          ) : (
            <>
              <div className="prose prose-sm max-w-none prose-p:text-slate-700 prose-headings:text-slate-900 prose-strong:text-slate-900 prose-ul:text-slate-600 prose-a:text-violet-600 prose-a:font-bold prose-a:no-underline hover:prose-a:underline prose-code:text-fuchsia-600 prose-code:bg-fuchsia-50 prose-code:rounded-md prose-code:px-1">
                <ReactMarkdown
                  components={{
                    p: ({node, ...props}) => <p className="mb-3 last:mb-0" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc ml-4 mb-3 space-y-2 marker:text-violet-400" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-decimal ml-4 mb-3 space-y-2 marker:text-violet-400" {...props} />,
                    li: ({node, ...props}) => <li className="pl-1" {...props} />,
                    strong: ({node, ...props}) => <span className="font-bold text-slate-900" {...props} />,
                    h1: ({node, ...props}) => <h1 className="text-xl font-bold mt-4 mb-3 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600" {...props} />,
                    h2: ({node, ...props}) => <h2 className="text-lg font-bold mt-4 mb-2 text-slate-800" {...props} />,
                    h3: ({node, ...props}) => <h3 className="text-sm font-bold mt-3 mb-1 text-violet-600 uppercase tracking-wide" {...props} />,
                    code: ({node, ...props}) => <code className="bg-slate-100 text-fuchsia-600 px-1.5 py-0.5 rounded text-xs font-mono border border-slate-200 font-bold" {...props} />,
                    blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-violet-300 pl-4 italic text-slate-500 my-4 py-1" {...props} />,
                    a: ({node, ...props}) => {
                      const isMailto = props.href?.startsWith('mailto:');
                      return (
                        <a 
                          className="text-violet-600 font-bold hover:text-fuchsia-600 transition-colors" 
                          target={isMailto ? undefined : "_blank"} 
                          rel={isMailto ? undefined : "noopener noreferrer"} 
                          {...props} 
                        />
                      );
                    },
                  }}
                >
                  {message.text}
                </ReactMarkdown>
              </div>

              {/* Action Button */}
              {message.action && (
                <button 
                  onClick={handleAction}
                  disabled={isSending}
                  className="mt-3 flex items-center justify-center gap-2 w-full py-3 px-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-xl font-bold shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all duration-200 group/btn disabled:opacity-70 disabled:cursor-wait"
                >
                  {isSending ? (
                     <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                  ) : (
                     // Προσθήκη ελέγχου για το εικονίδιο X αν ο τύπος είναι 'close'
                     message.action.type === 'email' ? <Send size={18} /> : 
                     message.action.type === 'close' ? <X size={18} /> : 
                     <ExternalLink size={18} />
                  )}
                  <span>{isSending ? 'Sending...' : message.action.label}</span>
                </button>
              )}
            </>
          )}
          
          <div className={`text-[10px] mt-1 text-right select-none font-bold tracking-wider ${isUser ? 'text-violet-200/80' : 'text-slate-300'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

      </div>
    </div>
  );
};