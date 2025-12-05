import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Search, MessageCircle, Check } from 'lucide-react';
import { motion } from 'framer-motion';

const mockContacts = [
  { id: '1', name: 'Sarah Chen', photo: '', jobTitle: 'Senior PM', company: 'Google', isOnline: true },
  { id: '2', name: 'Michael Torres', photo: '', jobTitle: 'Engineering Manager', company: 'Meta', isOnline: false },
  { id: '3', name: 'Emily Rodriguez', photo: '', jobTitle: 'Product Lead', company: 'Stripe', isOnline: true },
  { id: '4', name: 'David Kim', photo: '', jobTitle: 'Staff Engineer', company: 'Apple', isOnline: false },
];

const savedMentors = [
  { id: '5', name: 'Lisa Wang', photo: '', jobTitle: 'VP Product', company: 'Netflix', isOnline: false },
  { id: '6', name: 'James Park', photo: '', jobTitle: 'Director', company: 'Airbnb', isOnline: true },
];

export default function NewMessage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContact, setSelectedContact] = useState(null);

  const allContacts = [...mockContacts, ...savedMentors];
  
  const filteredContacts = allContacts.filter(contact => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return contact.name.toLowerCase().includes(query) || 
           contact.company.toLowerCase().includes(query) ||
           contact.jobTitle.toLowerCase().includes(query);
  });

  const handleSelectContact = (contact) => {
    setSelectedContact(contact);
    setTimeout(() => {
      navigate(createPageUrl(`ChatThread?conversationId=${contact.id}`));
    }, 200);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-5">
            <Link to={createPageUrl('Messages')}>
              <button className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-700" />
              </button>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">New Message</h1>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search people..."
              className="w-full h-12 pl-12 pr-4 rounded-2xl bg-gray-100 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:bg-white border border-transparent focus:border-amber-200 transition-all"
              autoFocus
            />
          </div>
        </div>
      </div>

      {/* Contact List */}
      <div className="max-w-2xl mx-auto px-4 pt-2">
        {filteredContacts.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No results</h3>
            <p className="text-gray-500 text-sm">Try a different search</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredContacts.map((contact, index) => (
              <motion.button
                key={contact.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => handleSelectContact(contact)}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
                  selectedContact?.id === contact.id 
                    ? 'bg-amber-50 ring-2 ring-amber-500' 
                    : 'bg-white hover:bg-gray-50'
                }`}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-lg">
                    {contact.photo ? (
                      <img src={contact.photo} alt={contact.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      contact.name.charAt(0)
                    )}
                  </div>
                  {contact.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 text-left">
                  <p className="font-semibold text-gray-900">{contact.name}</p>
                  <p className="text-sm text-gray-500">{contact.jobTitle} · {contact.company}</p>
                </div>

                {/* Selection indicator */}
                {selectedContact?.id === contact.id && (
                  <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}