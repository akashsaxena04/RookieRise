import React, { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../services/api';

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi there! I'm Madho, your RookieRise career assistant. Ask me about open roles, applying, or interview prep.",
      sender: 'bot',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isThinking]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const getBotResponse = (message) => {
    const lowerMsg = message.toLowerCase();

    if (lowerMsg.includes('hello') || lowerMsg.includes('hi')) {
      return 'Hello! How can I assist you with RookieRise today?';
    } else if (lowerMsg.includes('what is rookierise') || lowerMsg.includes('about the website')) {
      return 'RookieRise connects ambitious entry-level professionals (Rookies) with companies hiring fresh talent across engineering, BDE, design, marketing, and operations.';
    } else if (lowerMsg.includes('who are you') || lowerMsg.includes('your name')) {
      return 'I am Madho, your career assistant for RookieRise.';
    } else if (lowerMsg.includes('job') || lowerMsg.includes('apply')) {
      return "You can browse open roles at 'Browse Jobs', inspect trust signals and skill match on any role, and submit your tailored pitch directly.";
    } else if (lowerMsg.includes('recruiter') || lowerMsg.includes('hire')) {
      return 'Recruiters can publish jobs, view applicant pitches and skill overlap, and message shortlisted candidates directly.';
    } else if (lowerMsg.includes('profile') || lowerMsg.includes('resume')) {
      return 'You can update your profile and upload a PDF resume for smart autofill from your Profile page.';
    } else if (lowerMsg.includes('password') || lowerMsg.includes('account')) {
      return 'You can reset your password anytime using the 6-digit Gmail OTP flow on the Forgot Password page.';
    } else if (lowerMsg.includes('dark mode') || lowerMsg.includes('theme')) {
      return 'You can toggle dark mode using the theme button in the top navigation bar or account menu.';
    } else {
      return "I can help with finding roles, applying, resume autofill, and navigating RookieRise. What are you looking for?";
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isThinking) return;

    const text = inputValue.trim();
    const newUserMsg = { id: Date.now(), text, sender: 'user' };
    const nextHistory = [...messages, newUserMsg];

    setMessages(nextHistory);
    setInputValue('');
    setIsThinking(true);

    try {
      const res = await aiAPI.chatAssistant(text, messages.slice(-6));
      const replyText =
        res.success && res.reply ? res.reply : getBotResponse(text);

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text: replyText, sender: 'bot' },
      ]);
    } catch (_) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text: getBotResponse(text), sender: 'bot' },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end font-ui">
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 h-[460px] max-h-[70vh] bg-surface rounded-[var(--radius-lg)] shadow-xl border border-border flex flex-col overflow-hidden">
          <div className="bg-surface-alt border-b border-border px-4 py-3 flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-[var(--radius-sm)] bg-primary text-white flex items-center justify-center text-xs font-bold">
                M
              </div>
              <div>
                <h3 className="font-bold text-sm text-text leading-none">Madho</h3>
                <span className="font-mono text-[10px] text-text-muted uppercase tracking-wider">
                  AI Career Assistant
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleChat}
              className="p-1.5 rounded-[var(--radius-sm)] text-text-muted hover:text-text hover:bg-surface transition-colors"
              aria-label="Close assistant"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-background space-y-3">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[82%] rounded-[var(--radius-md)] px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-primary text-white'
                      : 'bg-surface text-text border border-border'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isThinking && (
              <div className="flex justify-start">
                <div className="rounded-[var(--radius-md)] px-3.5 py-2 text-xs bg-surface text-text-muted border border-border">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-surface border-t border-border">
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about jobs, BDE roles, or tips..."
                disabled={isThinking}
                className="flex-1 px-3 py-2 bg-background text-text rounded-[var(--radius-md)] border border-border outline-none focus:border-primary text-xs disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isThinking}
                className="px-3 py-2 bg-primary hover:bg-primary-hover text-white rounded-[var(--radius-md)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-xs font-semibold"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={toggleChat}
        className="w-12 h-12 bg-primary hover:bg-primary-hover text-white rounded-full shadow-lg border border-primary-hover/30 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
        aria-label="Toggle Assistant"
      >
        {isOpen ? (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.636 1.07.498 1.684l-.532 2.392a.75.75 0 001.03.834l2.772-1.232c.504-.224 1.082-.206 1.58.052A9.458 9.458 0 0012 20.25z"
            />
          </svg>
        )}
      </button>
    </div>
  );
};

export default ChatbotWidget;
