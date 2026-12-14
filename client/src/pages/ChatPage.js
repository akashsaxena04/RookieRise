import React, { useState, useEffect } from 'react';
import { useChat } from '../contexts/ChatContext';
import { useAuth } from '../contexts/AuthContext';
import { usersAPI } from '../services/api';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';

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
      setUserMap((prev) => {
        const newMap = { ...prev };
        conversations.forEach((conv) => {
          conv.participants.forEach((p) => {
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

      selectedConversation.participants.forEach(async (p) => {
        const participantId = typeof p === 'object' ? p._id : p;
        if (participantId !== user._id && !userMap[participantId]) {
          const result = await usersAPI.getUserById(participantId);
          if (result.success) {
            setUserMap((prev) => ({
              ...prev,
              [participantId]: result.user,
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

  const conversationMessages = selectedConversation
    ? messages[selectedConversation._id] || []
    : [];
  const otherParticipantId = selectedConversation
    ? selectedConversation.participants
        .map((p) => (typeof p === 'object' ? p._id : p))
        .find((id) => id !== user._id)
    : null;
  const otherUser = otherParticipantId ? userMap[otherParticipantId] : null;

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 h-[calc(100vh-3.5rem)] flex flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted block">
            Direct Messaging
          </span>
          <h1 className="font-display text-2xl sm:text-3xl text-text tracking-tight">
            Messages
          </h1>
        </div>
      </div>

      <div className="flex-1 min-h-0 rounded-[var(--radius-lg)] border border-border bg-surface shadow-xs flex overflow-hidden">
        {/* Conversations Sidebar */}
        <aside
          className={`${
            selectedConversation ? 'hidden md:flex' : 'flex'
          } w-full md:w-80 lg:w-96 border-r border-border flex-col h-full bg-surface`}
        >
          <div className="px-4 py-3.5 border-b border-border flex items-center justify-between">
            <span className="font-ui text-xs font-bold uppercase tracking-wider text-text-muted">
              Conversations
            </span>
            <span className="font-mono text-[11px] text-text-muted">{conversations.length}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {loading ? (
              <p className="text-center text-xs text-text-muted py-8">Loading conversations...</p>
            ) : conversations.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div className="w-10 h-10 rounded-full bg-surface-alt border border-border text-text-muted flex items-center justify-center mx-auto mb-3">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.636 1.07.498 1.684l-.532 2.392a.75.75 0 001.03.834l2.772-1.232c.504-.224 1.082-.206 1.58.052A9.458 9.458 0 0012 20.25z"
                    />
                  </svg>
                </div>
                <p className="font-ui text-sm font-bold text-text">No messages yet</p>
                <p className="font-ui text-xs text-text-muted mt-1">
                  Start a conversation from any job listing or candidate application.
                </p>
              </div>
            ) : (
              conversations.map((conv) => {
                const isSelected = selectedConversation?._id === conv._id;
                const participantNames = conv.participants
                  .map((p) => (typeof p === 'object' ? p._id : p))
                  .filter((id) => id !== user._id)
                  .map((id) => userMap[id]?.name || `User ${id.toString().substring(0, 4)}...`)
                  .join(', ');

                return (
                  <button
                    key={conv._id}
                    type="button"
                    onClick={() => setSelectedConversation(conv)}
                    className={`w-full text-left p-3 rounded-[var(--radius-md)] transition-colors border flex items-center gap-3 ${
                      isSelected
                        ? 'bg-rose-soft border-primary/30 text-text'
                        : 'bg-surface hover:bg-surface-alt border-transparent'
                    }`}
                  >
                    <Avatar name={participantNames || 'User'} size="sm" variant="brand" />
                    <div className="min-w-0 flex-1">
                      <h3
                        className={`font-ui text-xs font-bold truncate ${
                          isSelected ? 'text-primary' : 'text-text'
                        }`}
                      >
                        {participantNames || 'Conversation'}
                      </h3>
                      <p className="font-ui text-[11px] text-text-muted truncate mt-0.5">
                        {conv.lastMessage || 'No messages yet'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Thread Area */}
        <section
          className={`${
            selectedConversation ? 'flex' : 'hidden md:flex'
          } flex-1 flex-col h-full bg-background/60`}
        >
          {selectedConversation ? (
            <>
              <div className="px-5 py-3.5 border-b border-border bg-surface flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden text-xs font-semibold text-primary mr-1"
                >
                  &larr;
                </button>
                <Avatar name={otherUser?.name || 'User'} size="md" variant="brand" />
                <div className="min-w-0">
                  <h2 className="font-ui text-sm font-bold text-text truncate">
                    {otherUser?.name || 'User'}
                  </h2>
                  {otherUser?.company && (
                    <p className="font-ui text-xs text-text-muted truncate">{otherUser.company}</p>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {conversationMessages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-xs text-text-muted">
                    No messages yet. Say hello to start the conversation.
                  </div>
                ) : (
                  conversationMessages.map((msg) => {
                    const isMine = msg.senderId === user._id;
                    return (
                      <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[75%] rounded-[var(--radius-lg)] px-4 py-2.5 text-sm leading-relaxed ${
                            isMine
                              ? 'bg-primary text-white rounded-br-xs'
                              : 'bg-surface text-text border border-border rounded-bl-xs'
                          }`}
                        >
                          <div>{msg.text}</div>
                          <div
                            className={`font-mono text-[10px] mt-1 text-right ${
                              isMine ? 'text-white/75' : 'text-text-muted'
                            }`}
                          >
                            {new Date(msg.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="p-3.5 bg-surface border-t border-border">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-3.5 py-2.5 bg-background border border-border rounded-[var(--radius-md)] outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 text-sm text-text placeholder:text-text-muted"
                  />
                  <Button type="submit" variant="primary" size="md" disabled={!messageText.trim()}>
                    Send
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <div className="w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted mb-3">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.636 1.07.498 1.684l-.532 2.392a.75.75 0 001.03.834l2.772-1.232c.504-.224 1.082-.206 1.58.052A9.458 9.458 0 0012 20.25z"
                  />
                </svg>
              </div>
              <p className="font-ui text-sm font-bold text-text">Select a conversation</p>
              <p className="font-ui text-xs text-text-muted mt-1">
                Choose a thread on the left to read and reply to messages.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default ChatPage;
