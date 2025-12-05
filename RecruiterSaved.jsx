import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Loader2, Heart, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';

import RecruiterNav from '@/components/recruiter/RecruiterNav';
import CandidateCard from '@/components/recruiter/CandidateCard';
import MessageComposer from '@/components/recruiter/MessageComposer';

export default function RecruiterSaved() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [savedCandidates, setSavedCandidates] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageCandidate, setMessageCandidate] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = await base44.auth.me();
        
        if (user.user_type !== 'recruiter') {
          navigate(createPageUrl(user.user_type === 'mentor' ? 'MentorDashboard' : 'MenteeDashboard'));
          return;
        }

        const [profiles, menteeProfiles, users] = await Promise.all([
          base44.entities.RecruiterProfile.filter({ user_id: user.id }),
          base44.entities.MenteeProfile.list(),
          base44.entities.User.list()
        ]);

        if (profiles.length > 0) {
          setProfile(profiles[0]);
          
          const userMap = {};
          users.forEach(u => { userMap[u.id] = u; });

          const saved = (profiles[0].saved_candidates || [])
            .map(id => {
              const mp = menteeProfiles.find(m => m.id === id);
              if (!mp) return null;
              return {
                id: mp.id,
                user_id: mp.user_id,
                name: userMap[mp.user_id]?.full_name || 'Candidate',
                photo: mp.profile_photo,
                current_role: mp.current_role,
                current_company: mp.current_company,
                location: mp.location,
                years_experience: mp.years_experience,
                career_goals: mp.career_goals || [],
                skills: mp.skills_to_develop || [],
                job_search_status: mp.availability_status === 'available' ? 'actively_looking' : 
                                  mp.availability_status === 'busy' ? 'open_to_offers' : 'not_looking',
              };
            })
            .filter(Boolean);

          setSavedCandidates(saved);
        }
      } catch (error) {
        console.error('Error loading saved candidates:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [navigate]);

  const handleUnsave = async (candidate) => {
    const newSaved = savedCandidates.filter(c => c.id !== candidate.id);
    setSavedCandidates(newSaved);
    
    if (profile) {
      await base44.entities.RecruiterProfile.update(profile.id, {
        saved_candidates: newSaved.map(c => c.id)
      });
    }
  };

  const filteredCandidates = savedCandidates.filter(c => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return c.name?.toLowerCase().includes(query) ||
           c.current_role?.toLowerCase().includes(query) ||
           c.current_company?.toLowerCase().includes(query);
  });

  const handleSendMessage = async (message) => {
    if (!messageCandidate) return;
    await base44.entities.RecruiterMessage.create({
      recruiter_id: profile.id,
      candidate_id: messageCandidate.user_id,
      sender_type: 'recruiter',
      message_text: message,
      connection_status: 'pending'
    });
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
      <RecruiterNav currentPage="RecruiterSaved" profile={profile} />

      <div className="max-w-[1600px] mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Saved Candidates</h1>
            <p className="text-gray-500">{savedCandidates.length} candidates saved</p>
          </div>
          
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved candidates..."
              className="pl-10"
            />
          </div>
        </div>

        {/* Grid */}
        {filteredCandidates.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 bg-white rounded-2xl border border-gray-200"
          >
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-lg font-medium text-gray-700 mb-2">No saved candidates</p>
            <p className="text-sm text-gray-500">Start browsing talent to save candidates here</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCandidates.map((candidate, index) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                index={index}
                isSaved={true}
                onToggleSave={handleUnsave}
                onMessage={setMessageCandidate}
              />
            ))}
          </div>
        )}
      </div>

      <MessageComposer
        isOpen={!!messageCandidate}
        onClose={() => setMessageCandidate(null)}
        candidate={messageCandidate}
        onSend={handleSendMessage}
      />
    </div>
  );
}