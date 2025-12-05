import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

import RecruiterNav from '@/components/recruiter/RecruiterNav';
import SearchFilters from '@/components/recruiter/SearchFilters';
import StatusTabs from '@/components/recruiter/StatusTabs';
import ActiveFilters from '@/components/recruiter/ActiveFilters';
import CandidateCard from '@/components/recruiter/CandidateCard';
import MessageComposer from '@/components/recruiter/MessageComposer';

const ITEMS_PER_PAGE = 24;

export default function RecruiterSearch() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const [filters, setFilters] = useState({
    skills: [],
    experience: 'all',
    location: '',
    remoteOk: false,
    goals: [],
    availability: 'all',
  });
  const [displayCount, setDisplayCount] = useState(ITEMS_PER_PAGE);
  
  const [messageCandidate, setMessageCandidate] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = await base44.auth.me();
        
        // Check if user is a recruiter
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
          setSavedIds(profiles[0].saved_candidates || []);
        }

        const userMap = {};
        users.forEach(u => { userMap[u.id] = u; });

        // Enrich candidates with user info
        const enrichedCandidates = menteeProfiles.map(mp => ({
          id: mp.id,
          user_id: mp.user_id,
          name: userMap[mp.user_id]?.full_name || 'Candidate',
          photo: mp.profile_photo,
          current_role: mp.current_role,
          current_company: mp.current_company,
          location: mp.location,
          years_experience: mp.years_experience,
          industry: mp.industry,
          career_goals: mp.career_goals || [],
          skills: mp.skills_to_develop || [],
          bio: mp.bio,
          job_search_status: mp.availability_status === 'available' ? 'actively_looking' : 
                            mp.availability_status === 'busy' ? 'open_to_offers' : 'not_looking',
          sessions: Math.floor(Math.random() * 20),
          rating: (4 + Math.random()).toFixed(1),
        }));

        setCandidates(enrichedCandidates);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [navigate]);

  // Calculate counts for status tabs
  const counts = useMemo(() => ({
    all: candidates.length,
    actively_looking: candidates.filter(c => c.job_search_status === 'actively_looking').length,
    open_to_offers: candidates.filter(c => c.job_search_status === 'open_to_offers').length,
    not_looking: candidates.filter(c => c.job_search_status === 'not_looking').length,
  }), [candidates]);

  // Filter candidates
  const filteredCandidates = useMemo(() => {
    let results = [...candidates];

    // Status filter
    if (statusTab !== 'all') {
      results = results.filter(c => c.job_search_status === statusTab);
    }

    // Search query (3+ chars)
    if (searchQuery.length >= 3) {
      const query = searchQuery.toLowerCase();
      results = results.filter(c =>
        c.name?.toLowerCase().includes(query) ||
        c.current_role?.toLowerCase().includes(query) ||
        c.current_company?.toLowerCase().includes(query) ||
        c.skills?.some(s => s.toLowerCase().includes(query)) ||
        c.bio?.toLowerCase().includes(query) ||
        c.location?.toLowerCase().includes(query)
      );
    }

    // Skills filter
    if (filters.skills?.length > 0) {
      results = results.filter(c =>
        c.skills?.some(s => 
          filters.skills.some(fs => s.toLowerCase().includes(fs.toLowerCase()))
        ) ||
        c.industry?.toLowerCase().includes(filters.skills[0]?.toLowerCase())
      );
    }

    // Experience filter
    if (filters.experience && filters.experience !== 'all') {
      results = results.filter(c => c.years_experience === filters.experience);
    }

    // Location filter
    if (filters.location) {
      const loc = filters.location.toLowerCase();
      results = results.filter(c => c.location?.toLowerCase().includes(loc));
    }

    // Goals filter
    if (filters.goals?.length > 0) {
      results = results.filter(c =>
        c.career_goals?.some(g => filters.goals.includes(g))
      );
    }

    // Sort by status (actively looking first)
    results.sort((a, b) => {
      const order = { actively_looking: 0, open_to_offers: 1, not_looking: 2 };
      return (order[a.job_search_status] || 2) - (order[b.job_search_status] || 2);
    });

    return results;
  }, [candidates, statusTab, searchQuery, filters]);

  const displayedCandidates = filteredCandidates.slice(0, displayCount);
  const hasMore = displayCount < filteredCandidates.length;

  const handleToggleSave = async (candidate) => {
    const newSaved = savedIds.includes(candidate.id)
      ? savedIds.filter(id => id !== candidate.id)
      : [...savedIds, candidate.id];
    
    setSavedIds(newSaved);
    
    if (profile) {
      await base44.entities.RecruiterProfile.update(profile.id, {
        saved_candidates: newSaved
      });
    }
  };

  const handleRemoveFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearAllFilters = () => {
    setFilters({
      skills: [],
      experience: 'all',
      location: '',
      remoteOk: false,
      goals: [],
      availability: 'all',
    });
    setSearchQuery('');
    setStatusTab('all');
  };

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
      <RecruiterNav currentPage="RecruiterSearch" profile={profile} />
      
      <SearchFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filters={filters}
        onFiltersChange={setFilters}
        onSaveSearch={() => {}}
      />

      <div className="max-w-[1600px] mx-auto px-6 py-6">
        {/* Status Tabs */}
        <div className="mb-4">
          <StatusTabs
            activeTab={statusTab}
            onTabChange={(tab) => { setStatusTab(tab); setDisplayCount(ITEMS_PER_PAGE); }}
            counts={counts}
          />
        </div>

        {/* Active Filters & Count */}
        <div className="mb-6">
          <ActiveFilters
            filters={filters}
            onRemoveFilter={handleRemoveFilter}
            onClearAll={clearAllFilters}
            resultCount={filteredCandidates.length}
            totalCount={candidates.length}
          />
        </div>

        {/* Candidates Grid */}
        <AnimatePresence mode="wait">
          {filteredCandidates.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16 bg-white rounded-2xl border border-gray-200"
            >
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-lg font-medium text-gray-700 mb-2">No candidates found</p>
              <p className="text-sm text-gray-500 mb-4">Try adjusting your filters or broadening your search</p>
              <Button onClick={clearAllFilters} variant="outline">
                Clear All Filters
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {displayedCandidates.map((candidate, index) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  index={index}
                  isSaved={savedIds.includes(candidate.id)}
                  onToggleSave={handleToggleSave}
                  onMessage={setMessageCandidate}
                  isLocked={profile?.subscription_plan === 'free' && profile?.credits_remaining <= 0}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Load More */}
        {hasMore && (
          <div className="text-center py-8">
            <Button
              variant="outline"
              onClick={() => setDisplayCount(prev => prev + ITEMS_PER_PAGE)}
              className="px-8"
            >
              Load More Candidates ({filteredCandidates.length - displayCount} remaining)
            </Button>
          </div>
        )}
      </div>

      {/* Message Composer Modal */}
      <MessageComposer
        isOpen={!!messageCandidate}
        onClose={() => setMessageCandidate(null)}
        candidate={messageCandidate}
        onSend={handleSendMessage}
      />
    </div>
  );
}