import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { ArrowLeft, Search, Send, Loader2, MessageCircle, Check, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import RecruiterNav from '@/components/recruiter/RecruiterNav';

function ConversationItem({ conversation, isActive, onClick }) {
  const statusColors = {
    pending: 'bg-amber-100 text-amber-700',
    accepted: 'bg-green-100 text-green-700',
    declined: 'bg-gray-100 text-gray-500',
  };

  return (
    <div
      onClick={onClick}
      className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${isActive ? 'bg-blue-50' : ''}`}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
          {conversation.candidateName?.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-900 truncate">{conversation.candidateName}</p>
            <span className="text-xs text-gray-400">{conversation.time}</span>
          </div>
          <p className="text-sm text-gray-500 truncate">{conversation.lastMessage}</p>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${statusColors[conversation.status]}`}>
          {conversation.status === 'pending' ? 'Awaiting Response' : conversation.status === 'accepted' ? 'Connected' : 'Declined'}
        </span>
        {conversation.unread && <span className="w-2 h-2 rounded-full bg-blue-600" />}
      </div>
    </div>
  );
}

export default function RecruiterMessages() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const user = await base44.auth.me();
        
        if (user.user_type !== 'recruiter') {
          navigate(createPageUrl(user.user_type === 'mentor' ? 'MentorDashboard' : 'MenteeDashboard'));
          return;
        }

        const profiles = await base44.entities.RecruiterProfile.filter({ user_id: user.id });
        if (profiles.length > 0) {
          setProfile(profiles[0]);
        }

        // Mock data for now
        setConversations([
          { id: '1', candidateName: 'Sarah Johnson', candidateRole: 'Senior Engineer', lastMessage: 'Thanks for reaching out!', time: '2h ago', status: 'accepted', unread: true },
          { id: '2', candidateName: 'Michael Chen', candidateRole: 'Product Manager', lastMessage: 'Hi, I saw your message...', time: '1d ago', status: 'pending', unread: false },
          { id: '3', candidateName: 'Emily Davis', candidateRole: 'UX Designer', lastMessage: 'Sorry, not interested at this time.', time: '3d ago', status: 'declined', unread: false },
        ]);
      } catch (error) {
        console.error('Error loading conversations:', error);
      } finally {
        setLoading(false);
      }
    };
    loadConversations();
  }, [navigate]);

  const filteredConversations = conversations.filter(c =>
    c.candidateName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSend = () => {
    if (!newMessage.trim() || !activeConversation) return;
    // Send message logic here
    setNewMessage('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <RecruiterNav currentPage="RecruiterMessages" profile={profile} unreadCount={conversations.filter(c => c.unread).length} />

      <div className="max-w-[1600px] mx-auto">
        <div className="flex h-[calc(100vh-72px)]">
          {/* Sidebar */}
          <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
            <div className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <div className="text-center py-12">
                  <MessageCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No conversations yet</p>
                </div>
              ) : (
                filteredConversations.map(conv => (
                  <ConversationItem
                    key={conv.id}
                    conversation={conv}
                    isActive={activeConversation?.id === conv.id}
                    onClick={() => setActiveConversation(conv)}
                  />
                ))
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col bg-gray-50">
            {activeConversation ? (
              <>
                {/* Chat Header */}
                <div className="bg-white border-b border-gray-200 p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                      {activeConversation.candidateName?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{activeConversation.candidateName}</p>
                      <p className="text-sm text-gray-500">{activeConversation.candidateRole}</p>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 p-6 overflow-y-auto">
                  {activeConversation.status === 'pending' && (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-3">
                        <MessageCircle className="w-6 h-6 text-amber-600" />
                      </div>
                      <p className="font-medium text-gray-900 mb-1">Waiting for response</p>
                      <p className="text-sm text-gray-500">This candidate hasn't accepted your connection request yet.</p>
                    </div>
                  )}
                  {activeConversation.status === 'declined' && (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                        <X className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="font-medium text-gray-900 mb-1">Connection declined</p>
                      <p className="text-sm text-gray-500">This candidate is not interested at this time.</p>
                    </div>
                  )}
                  {activeConversation.status === 'accepted' && (
                    <div className="space-y-4">
                      <div className="flex justify-end">
                        <div className="bg-blue-600 text-white rounded-2xl rounded-br-sm px-4 py-2 max-w-xs">
                          <p className="text-sm">Hi! I came across your profile and I think you'd be a great fit for a role we have at TechCorp.</p>
                        </div>
                      </div>
                      <div className="flex">
                        <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-2 max-w-xs">
                          <p className="text-sm text-gray-700">Thanks for reaching out! I'd love to hear more about the opportunity.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input */}
                {activeConversation.status === 'accepted' && (
                  <div className="bg-white border-t border-gray-200 p-4">
                    <div className="flex gap-3">
                      <Textarea
                        placeholder="Type your message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        className="resize-none"
                        rows={2}
                      />
                      <Button onClick={handleSend} className="bg-blue-600 hover:bg-blue-700 px-6">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Select a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}