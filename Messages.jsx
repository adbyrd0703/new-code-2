import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Search, X, Plus, MessageCircle, Check, CheckCheck, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const mockConversations = [
  {
    id: '1',
    name: 'Sarah Chen',
    photo: '',
    jobTitle: 'Senior PM',
    company: 'Google',
    lastMessage: 'Looking forward to our session! See you at 2pm.',
    timestamp: '2h ago',
    unreadCount: 2,
    isOnline: true,
    isMentor: true,
    isSessionRelated: true,
    sessionDate: 'Dec 15',
    isSentByMe: false
  },
  {
    id: '2',
    name: 'Michael Torres',
    photo: '',
    jobTitle: 'Engineering Manager',
    company: 'Meta',
    lastMessage: 'That sounds like a great approach to the interview prep',
    timestamp: '5h ago',
    unreadCount: 0,
    isOnline: false,
    isMentor: true,
    isSentByMe: true,
    isRead: true
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    photo: '',
    jobTitle: 'Product Lead',
    company: 'Stripe',
    lastMessage: 'Thanks for the career advice!',
    timestamp: 'Yesterday',
    unreadCount: 1,
    isOnline: true,
    isMentor: true,
    isSentByMe: false
  },
  {
    id: '4',
    name: 'David Kim',
    photo: '',
    jobTitle: 'Staff Engineer',
    company: 'Apple',
    lastMessage: 'Let me know if you have any other questions about system design',
    timestamp: 'Dec 10',
    unreadCount: 0,
    isOnline: false,
    isMentor: true,
    isSentByMe: false
  }
];

export default function Messages() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = mockConversations.filter(conv => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return conv.name.toLowerCase().includes(query) || 
           conv.lastMessage.toLowerCase().includes(query) ||
           conv.company.toLowerCase().includes(query);
  });

  const unreadCount = mockConversations.reduce((acc, c) => acc + c.unreadCount, 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Clean Header */}
      <div className="bg-white sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 pt-6 pb-4">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
              {unreadCount > 0 && (
                <p className="text-sm text-amber-600 font-medium mt-0.5">{unreadCount} new</p>
              )}
            </div>
            <Link to={createPageUrl('NewMessage')}>
              <button className="w-11 h-11 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center shadow-lg shadow-amber-500/30 transition-all hover:scale-105">
                <Plus className="w-5 h-5" />
              </button>
            </Link>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search messages..."
              className="w-full h-12 pl-12 pr-10 rounded-2xl bg-gray-100 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:bg-white border border-transparent focus:border-amber-200 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-gray-300 hover:bg-gray-400 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Conversation List */}
      <div className="max-w-2xl mx-auto px-4 pt-2">
        {filteredConversations.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchQuery ? 'No results' : 'No messages yet'}
            </h3>
            <p className="text-gray-500 mb-6 text-sm">
              {searchQuery ? 'Try a different search' : 'Start a conversation with a mentor'}
            </p>
            <Link to={createPageUrl('NewMessage')}>
              <button className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-xl transition-colors">
                New Message
              </button>
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {filteredConversations.map((conv, index) => (
              <motion.div
                key={conv.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link to={createPageUrl(`ChatThread?conversationId=${conv.id}`)}>
                  <div className={`flex items-center gap-4 p-4 rounded-2xl transition-all hover:bg-white hover:shadow-md ${
                    conv.unreadCount > 0 ? 'bg-amber-50' : 'bg-white'
                  }`}>
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg ${
                        conv.unreadCount > 0 
                          ? 'bg-gradient-to-br from-amber-400 to-orange-500' 
                          : 'bg-gradient-to-br from-gray-300 to-gray-400'
                      }`}>
                        {conv.photo ? (
                          <img src={conv.photo} alt={conv.name} className="w-full h-full rounded-full object-cover" />
                        ) : (
                          conv.name.charAt(0)
                        )}
                      </div>
                      {conv.isOnline && (
                        <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`font-semibold truncate ${conv.unreadCount > 0 ? 'text-gray-900' : 'text-gray-700'}`}>
                          {conv.name}
                        </span>
                        {conv.isSessionRelated && (
                          <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                            <Calendar className="w-3 h-3" />
                            {conv.sessionDate}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 truncate mb-0.5">
                        {conv.jobTitle} · {conv.company}
                      </p>
                      <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                        {conv.isSentByMe && (
                          <span className="inline-flex items-center mr-1">
                            {conv.isRead ? (
                              <CheckCheck className="w-4 h-4 text-amber-500" />
                            ) : (
                              <Check className="w-4 h-4 text-gray-400" />
                            )}
                          </span>
                        )}
                        {conv.lastMessage}
                      </p>
                    </div>

                    {/* Right */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span className={`text-xs ${conv.unreadCount > 0 ? 'text-amber-600 font-semibold' : 'text-gray-400'}`}>
                        {conv.timestamp}
                      </span>
                      {conv.unreadCount > 0 && (
                        <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
                          <span className="text-xs font-bold text-white">{conv.unreadCount}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}