import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Phone, MoreHorizontal, Check, CheckCheck, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import ChatInput from '@/components/messages/ChatInput';

const mockContact = {
  id: '1',
  name: 'Sarah Chen',
  photo: '',
  jobTitle: 'Senior PM',
  company: 'Google',
  isOnline: true
};

const mockSession = {
  date: 'Dec 15',
  time: '2:00 PM'
};

const mockMessages = [
  { id: '1', text: 'Hi Sarah! Thanks for accepting my session request. 🙏', timestamp: '2:30 PM', isSent: true, status: 'read' },
  { id: '2', text: "Of course! I saw you're interested in transitioning to product management. I'd love to help! 😊", timestamp: '2:32 PM', isSent: false },
  { id: '3', text: 'Session scheduled for Dec 15 at 2:00 PM', timestamp: '2:33 PM', type: 'system' },
  { id: '4', text: "Yes! I've been in engineering for 3 years and feel ready for the switch. Any tips for getting started?", timestamp: '2:35 PM', isSent: true, status: 'read' },
  { id: '5', text: "Absolutely! The good news is that engineering background is highly valued in PM roles. Let's discuss your specific situation during our session. 💪", timestamp: '2:38 PM', isSent: false },
  { id: '6', text: 'Looking forward to our session! See you at 2pm 🎯', timestamp: '2:40 PM', isSent: false },
];

export default function ChatThread() {
  const [messages, setMessages] = useState(mockMessages);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (text) => {
    const newMessage = {
      id: Date.now().toString(),
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      isSent: true,
      status: 'sent'
    };
    setMessages([...messages, newMessage]);

    setTimeout(() => setIsTyping(true), 500);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: "Thanks for your message! I'll get back to you soon. 😊",
        timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        isSent: false
      }]);
    }, 2000);
  };

  const getStatusIcon = (status) => {
    if (status === 'sent') return <Check className="w-3.5 h-3.5 text-gray-400" />;
    if (status === 'delivered') return <CheckCheck className="w-3.5 h-3.5 text-gray-400" />;
    if (status === 'read') return <CheckCheck className="w-3.5 h-3.5 text-amber-500" />;
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex flex-col">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-30 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-2xl mx-auto flex items-center gap-3 px-4 h-16">
          <Link to={createPageUrl('Messages')}>
            <button className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
          </Link>

          <Link to={createPageUrl('MentorDetail')} className="flex items-center gap-3 flex-1">
            <div className="relative">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-lg">
                {mockContact.photo ? (
                  <img src={mockContact.photo} alt={mockContact.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  mockContact.name.charAt(0)
                )}
              </div>
              {mockContact.isOnline && (
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
              )}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{mockContact.name}</p>
              <p className="text-xs text-green-600 font-medium">Online</p>
            </div>
          </Link>

          <button className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
            <Phone className="w-5 h-5 text-gray-600" />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
                <MoreHorizontal className="w-5 h-5 text-gray-600" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl">
              <DropdownMenuItem className="rounded-lg">View Profile</DropdownMenuItem>
              <DropdownMenuItem className="rounded-lg">Schedule Session</DropdownMenuItem>
              <DropdownMenuItem className="rounded-lg">Mute</DropdownMenuItem>
              <DropdownMenuItem className="rounded-lg text-red-500">Block</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Session Banner */}
        {mockSession && (
          <div className="max-w-2xl mx-auto px-4 pb-3">
            <div className="flex items-center gap-3 px-4 py-2.5 bg-amber-50 rounded-xl border border-amber-100">
              <Calendar className="w-4 h-4 text-amber-600" />
              <span className="text-sm text-amber-800 font-medium">
                Session: {mockSession.date} at {mockSession.time}
              </span>
              <button className="ml-auto text-xs font-semibold text-amber-600 hover:text-amber-700">
                View
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 pt-32 pb-24 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Date */}
          <div className="flex justify-center py-4">
            <span className="text-xs font-medium text-gray-400 bg-white/80 px-3 py-1 rounded-full shadow-sm">
              Today
            </span>
          </div>

          <div className="space-y-3">
            {messages.map((message, index) => {
              if (message.type === 'system') {
                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-center my-4"
                  >
                    <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
                      <Calendar className="w-4 h-4 text-amber-500" />
                      <span className="text-sm text-gray-600">{message.text}</span>
                    </div>
                  </motion.div>
                );
              }

              const showAvatar = !message.isSent && (index === 0 || messages[index - 1].isSent || messages[index - 1].type === 'system');

              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.isSent ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-end gap-2 max-w-[80%] ${message.isSent ? 'flex-row-reverse' : ''}`}>
                    {!message.isSent && (
                      showAvatar ? (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {mockContact.name.charAt(0)}
                        </div>
                      ) : <div className="w-8" />
                    )}
                    <div>
                      <div className={`px-4 py-3 rounded-2xl ${
                        message.isSent 
                          ? 'bg-amber-500 text-white rounded-br-md' 
                          : 'bg-white text-gray-800 rounded-bl-md shadow-sm'
                      }`}>
                        <p className="text-[15px] leading-relaxed">{message.text}</p>
                      </div>
                      <div className={`flex items-center gap-1 mt-1 px-1 ${message.isSent ? 'justify-end' : ''}`}>
                        <span className="text-[11px] text-gray-400">{message.timestamp}</span>
                        {message.isSent && getStatusIcon(message.status)}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Typing Indicator */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-end gap-2"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-sm font-bold">
                    {mockContact.name.charAt(0)}
                  </div>
                  <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} />
    </div>
  );
}