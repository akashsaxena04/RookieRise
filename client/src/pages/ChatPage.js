import React, { useState, useEffect } from 'react';
import { useChat } from '../contexts/ChatContext';
import { useAuth } from '../contexts/AuthContext';
import { usersAPI } from '../services/api';
import { Send, MessageSquare, Search } from 'lucide-react';
// import './ChatPage.css'; // Removed in favor of Tailwind

function ChatPage() {
  const { conversations, messages, fetchConversations, fetchMessages, sendMessage } = useChat();
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [userMap, setUserMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadConversations = async () => {
      await fetchConversations(user._id);
      setLoading(false);
    };
    loadConversations();
  }, [user._id, fetchConversations]);

  useEffect(() => {
    if (conversations.length > 0) {
      setUserMap(prev => {
        const newMap = { ...prev };
        conversations.forEach(conv => {
           conv.participants.forEach(p => {
              if (p && typeof p === 'object' && p._id) {
                 newMap[p._id] = p;
              }
           });
        });
        return newMap;
      });
    }
  }, [conversations]);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation._id);
      
      // Load user info for participants
      selectedConversation.participants.forEach(async (p) => {
        const participantId = typeof p === 'object' ? p._id : p;
        if (participantId !== user._id && !userMap[participantId]) {
          const result = await usersAPI.getUserById(participantId);
          if (result.success) {
            setUserMap(prev => ({
              ...prev,
              [participantId]: result.user
            }));
          }
        }
      });
    }
  }, [selectedConversation]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedConversation) return;

    await sendMessage(selectedConversation._id, user._id, messageText);
    setMessageText('');
  };

  const conversationMessages = selectedConversation ? (messages[selectedConversation._id] || []) : [];
  const otherParticipantId = selectedConversation
    ? selectedConversation.participants.map(p => typeof p === 'object' ? p._id : p).find(id => id !== user._id)
    : null;
  const otherUser = otherParticipantId ? userMap[otherParticipantId] : null;

  return (
    <div className="max-w-7xl mx-auto pb-24 h-[calc(100vh-80px)] p-4 md:p-8 relative z-10 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-slate-200/50 dark:shadow-black/20 border border-white dark:border-slate-700 h-full flex overflow-hidden relative transition-colors duration-300">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        {/* Conversations List Sidebar */}
        <aside className="w-full md:w-1/3 border-r border-slate-200/60 dark:border-slate-700/60 flex flex-col h-full bg-white/40 dark:bg-slate-900/40 transition-colors">
          <div className="p-6 border-b border-slate-200/60 dark:border-slate-700/60">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2"><MessageSquare size={24} className="text-primary dark:text-secondary"/> Messages</h2>
            {/* Optional search bar could go here */}
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {loading ? (
              <p className="text-center text-slate-500 dark:text-slate-400 py-8 font-medium">Loading conversations...</p>
            ) : conversations.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 text-blue-300 dark:text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors"><MessageSquare size={32}/></div>
                <p className="text-slate-900 dark:text-white font-bold mb-1">No messages yet</p>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Start networking with recruiters!</p>
              </div>
            ) : (
              conversations.map(conv => (
                <div
                  key={conv._id}
                  className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 border ${selectedConversation?._id === conv._id ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500 shadow-sm'}`}
                  onClick={() => setSelectedConversation(conv)}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h3 className={`font-bold truncate max-w-[80%] ${selectedConversation?._id === conv._id ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                      {conv.participants
                        .map(p => typeof p === 'object' ? p._id : p)
                        .filter(id => id !== user._id)
                        .map(id => userMap[id]?.name || `User ${id.toString().substring(0, 4)}...`)
                        .join(', ')}
                    </h3>
                  </div>
                  <p className={`text-sm truncate ${selectedConversation?._id === conv._id ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {conv.lastMessage || 'No messages yet'}
                  </p>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Chat Area */}
        <main className="hidden md:flex flex-1 flex-col h-full bg-slate-50/30 dark:bg-slate-950/30 transition-colors">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-6 border-b border-slate-200/60 dark:border-slate-700/60 bg-white/40 dark:bg-slate-800/40 backdrop-blur-md transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-2xl flex items-center justify-center font-black text-xl shadow-inner border border-indigo-200 dark:border-indigo-800 transition-colors">
                    {otherUser?.name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">{otherUser?.name || 'User'}</h3>
                    {otherUser?.company && <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{otherUser.company}</p>}
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {conversationMessages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-slate-400 dark:text-slate-500 font-medium">
                    No messages yet. Say hello!
                  </div>
                ) : (
                  conversationMessages.map(msg => (
                    <div
                      key={msg._id}
                      className={`flex ${msg.senderId === user._id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] rounded-2xl px-5 py-3 shadow-sm ${msg.senderId === user._id ? 'bg-primary text-white rounded-br-none shadow-primary/20' : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-100 dark:border-slate-600'}`}>
                        <div className="text-[0.95rem] leading-relaxed">{msg.text}</div>
                        <div className={`text-[10px] mt-1 text-right ${msg.senderId === user._id ? 'text-blue-200' : 'text-slate-400 dark:text-slate-300'}`}>
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message Input */}
              <div className="p-4 bg-white/40 dark:bg-slate-800/40 border-t border-slate-200/60 dark:border-slate-700/60 backdrop-blur-md transition-colors">
                <form onSubmit={handleSendMessage} className="flex gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 dark:focus-within:border-primary dark:focus-within:ring-primary/20 transition-all">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 outline-none bg-transparent text-slate-800 dark:text-white"
                  />
                  <button type="submit" className="p-3 bg-primary hover:bg-primary-dark text-white rounded-xl transition-colors shadow-md shadow-primary/20 disabled:opacity-50 disabled:shadow-none active:scale-95 flex items-center justify-center" disabled={!messageText.trim()}>
                    <Send size={20} />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500">
              <MessageSquare size={48} className="mb-4 opacity-50" />
              <p className="text-lg font-medium">Select a conversation to start chatting</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default ChatPage;
