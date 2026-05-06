import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hi there! I'm Madho, your RookieRise Assistant. How can I help you today?", sender: 'bot' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const getBotResponse = (message) => {
    const lowerMsg = message.toLowerCase();
    
    if (lowerMsg.includes('hello') || lowerMsg.includes('hi')) {
      return "Hello! How can I assist you with RookieRise today?";
    } else if (lowerMsg.includes('what is rookierise') || lowerMsg.includes('about the website')) {
      return "RookieRise is a platform connecting ambitious entry-level professionals (Rookies) with top-tier companies looking to hire fresh talent.";
    } else if (lowerMsg.includes('who are you') || lowerMsg.includes('your name')) {
      return "I am Madho, your virtual assistant for RookieRise!";
    } else if (lowerMsg.includes('job') || lowerMsg.includes('apply')) {
      return "You can apply for jobs by navigating to the 'Browse Jobs' section, clicking on a job you like, and filling out the application form at the bottom of the details page.";
    } else if (lowerMsg.includes('recruiter') || lowerMsg.includes('hire')) {
      return "Looking to hire? Recruiters can post jobs and connect directly with verified candidates. Sign up as a Recruiter to access these features.";
    } else if (lowerMsg.includes('profile') || lowerMsg.includes('resume')) {
      return "You can update your profile and upload your resume from your Dashboard. Make sure your profile is complete to get the best matches!";
    } else if (lowerMsg.includes('password') || lowerMsg.includes('account')) {
      return "If you need help with your account, please make sure you are signed in. You can manage your settings from the user dropdown menu.";
    } else if (lowerMsg.includes('dark mode') || lowerMsg.includes('theme')) {
      return "You can toggle dark mode using the sun/moon icon in the top navigation bar.";
    } else {
      return "I'm a simple bot, so I might not understand everything. Could you try rephrasing? For specific issues, please contact our support team.";
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Add user message
    const newUserMsg = { id: Date.now(), text: inputValue, sender: 'user' };
    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');

    // Simulate bot thinking and replying
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        text: getBotResponse(newUserMsg.text),
        sender: 'bot'
      };
      setMessages(prev => [...prev, botResponse]);
    }, 600);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 w-80 sm:w-96 h-[500px] max-h-[70vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden transition-colors duration-300 transform origin-bottom-right">
          
          {/* Header */}
          <div className="bg-[#FF9933] dark:bg-slate-800 p-4 text-white flex justify-between items-center transition-colors">
            <div className="flex items-center gap-2">
              <Bot size={24} />
              <h3 className="font-bold">Madho</h3>
            </div>
            <button onClick={toggleChat} className="text-white hover:text-slate-200 transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors space-y-4">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                    msg.sender === 'user' 
                      ? 'bg-[#FF9933] text-white rounded-br-none shadow-md shadow-[#FF9933]/20' 
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-sm border border-slate-100 dark:border-slate-700'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 transition-colors">
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me something..."
                className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-primary focus:bg-white dark:focus:bg-slate-900 transition-all border border-transparent dark:border-slate-700 text-sm"
              />
              <button 
                type="submit" 
                disabled={!inputValue.trim()}
                className="p-2 bg-[#FF9933] hover:bg-[#e68a2e] text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Circular Toggle Button */}
      <button
        onClick={toggleChat}
        className="w-14 h-14 bg-[#FF9933] hover:bg-[#e68a2e] text-white rounded-full shadow-lg shadow-[#FF9933]/40 flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
        aria-label="Toggle Chat"
      >
        {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
      </button>

    </div>
  );
};

export default ChatbotWidget;
