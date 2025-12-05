import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  MessageCircle, Bell, ChevronDown, LogOut, Building2, 
  CreditCard, Users, HelpCircle, Star, Loader2, Zap
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import FilterPanel from '@/components/recruiter/dashboard/FilterPanel';
import CandidateGrid from '@/components/recruiter/dashboard/CandidateGrid';
import MessagingPanel from '@/components/recruiter/dashboard/MessagingPanel';
import CandidateProfileModal from '@/components/recruiter/dashboard/CandidateProfileModal';
import OnTheHuntSection from '@/components/recruiter/dashboard/OnTheHuntSection.jsx';

export default function RecruiterDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [filters, setFilters] = useState({
    status: 'all',
    skills: [],
    experience: 'all',
    locations: [],
    goals: [],
    search: '',
    hasVideo: false,
  });
  const [sortBy, setSortBy] = useState('recent');
  const [isFilterCollapsed, setIsFilterCollapsed] = useState(false);
  const [isMessagingOpen, setIsMessagingOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [messageCandidate, setMessageCandidate] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [videoStats, setVideoStats] = useState({ total: 0, active: 0 });

  useEffect(() => {
    const loadData = async () => {
      try {
        // Check if logged in
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) {
          window.location.href = createPageUrl('Welcome');
          return;
        }
        
        const user = await base44.auth.me();
        
        // Check if user is a recruiter - must have recruiter profile
        const recruiterProfiles = await base44.entities.RecruiterProfile.filter({ user_id: user.id });
        if (recruiterProfiles.length === 0) {
          // Not a recruiter yet - check if they should be signing up
          if (user.user_type === 'recruiter') {
            // They selected recruiter but don't have a profile yet - send to signup
            navigate(createPageUrl('RecruiterSignup'));
            return;
          }
          // Not a recruiter - redirect to appropriate dashboard
          navigate(createPageUrl(user.user_type === 'mentor' ? 'MentorDashboard' : 'MenteeDashboard'));
          return;
        }

        const [menteeProfiles, users, recruiterMessages] = await Promise.all([
          base44.entities.MenteeProfile.list(),
          base44.entities.User.list(),
          base44.entities.RecruiterMessage.list(),
        ]);

        if (recruiterProfiles.length > 0) {
          setProfile(recruiterProfiles[0]);
        }

        // Enrich candidates with user data
        const userMap = {};
        users.forEach(u => { userMap[u.id] = u; });

        const enrichedCandidates = menteeProfiles.map(mp => ({
          ...mp,
          name: userMap[mp.user_id]?.full_name || 'Candidate',
          email: userMap[mp.user_id]?.email,
        }));

        setCandidates(enrichedCandidates);

        // Count candidates with videos
        const withVideos = enrichedCandidates.filter(c => 
          (c.video_1_url || c.video_2_url || c.video_3_url) && 
          c.videos_visible_to_recruiters !== false
        );
        setVideoStats({
          total: withVideos.length,
          active: withVideos.filter(c => c.job_search_status === 'actively_looking').length
        });

        // Process conversations
        if (recruiterProfiles.length > 0) {
          const myMessages = recruiterMessages.filter(m => m.recruiter_id === recruiterProfiles[0].id);
          const unread = myMessages.filter(m => !m.is_read && m.sender_type === 'candidate').length;
          setUnreadCount(unread);

          // Group by candidate
          const convMap = {};
          myMessages.forEach(m => {
            if (!convMap[m.candidate_id]) {
              const candidate = enrichedCandidates.find(c => c.user_id === m.candidate_id);
              convMap[m.candidate_id] = {
                id: m.candidate_id,
                candidateName: candidate?.name || 'Candidate',
                candidateRole: candidate?.current_role || 'Professional',
                lastMessage: m.message_text,
                time: 'Recent',
                unread: !m.is_read && m.sender_type === 'candidate',
              };
            }
          });
          setConversations(Object.values(convMap));
        }

      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [navigate]);

  // Filter candidates
  const filteredCandidates = useMemo(() => {
    let result = [...candidates];

    // Filter out hidden candidates
    result = result.filter(c => c.visible_to_recruiters !== false && c.job_search_status !== 'hidden_from_recruiters');

    // Status filter based on job_search_status
    if (filters.status !== 'all') {
      result = result.filter(c => {
        if (filters.status === 'active') return c.job_search_status === 'actively_looking';
        if (filters.status === 'open') return c.job_search_status === 'open_to_offers';
        if (filters.status === 'not_looking') return c.job_search_status === 'not_looking';
        return true;
      });
    }

    // Search filter
    if (filters.search) {
      const query = filters.search.toLowerCase();
      result = result.filter(c => 
        c.name?.toLowerCase().includes(query) ||
        c.current_role?.toLowerCase().includes(query) ||
        c.current_company?.toLowerCase().includes(query) ||
        c.skills_to_develop?.some(s => s.toLowerCase().includes(query))
      );
    }

    // Has video filter
    if (filters.hasVideo) {
      result = result.filter(c => c.video_introduction_url && c.video_visible_to_recruiters);
    }

    // Skills filter
    if (filters.skills?.length > 0) {
      result = result.filter(c => 
        filters.skills.some(skill => c.industry === skill || c.career_goals?.includes(skill))
      );
    }

    // Experience filter
    if (filters.experience && filters.experience !== 'all') {
      result = result.filter(c => c.years_experience === filters.experience);
    }

    // Sort - prioritize actively looking candidates
    if (sortBy === 'recent') {
      result.sort((a, b) => {
        // Actively looking first
        if (a.job_search_status === 'actively_looking' && b.job_search_status !== 'actively_looking') return -1;
        if (b.job_search_status === 'actively_looking' && a.job_search_status !== 'actively_looking') return 1;
        return new Date(b.updated_date || 0) - new Date(a.updated_date || 0);
      });
    } else if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.created_date || 0) - new Date(a.created_date || 0));
    }

    return result;
  }, [candidates, filters, sortBy]);

  const handleViewProfile = (candidate) => {
    setSelectedCandidate(candidate);
    setProfileModalOpen(true);
  };

  const handleMessage = (candidate) => {
    setMessageCandidate(candidate);
    setIsMessagingOpen(true);
  };

  const handleSave = async (candidate) => {
    if (!profile) return;
    const saved = profile.saved_candidates || [];
    const isAlreadySaved = saved.includes(candidate.id);
    const newSaved = isAlreadySaved 
      ? saved.filter(id => id !== candidate.id)
      : [...saved, candidate.id];
    
    await base44.entities.RecruiterProfile.update(profile.id, { saved_candidates: newSaved });
    setProfile({ ...profile, saved_candidates: newSaved });
  };

  const handleSendMessage = async (text) => {
    if (!profile || !messageCandidate) return;
    
    await base44.entities.RecruiterMessage.create({
      recruiter_id: profile.id,
      candidate_id: messageCandidate.user_id,
      sender_type: 'recruiter',
      message_text: text,
      is_read: false,
    });

    setMessages(prev => [...prev, {
      text,
      isRecruiter: true,
      time: 'Just now',
      read: false,
    }]);
  };

  const handleLogout = async () => {
    await base44.auth.logout(createPageUrl('Welcome'));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  const activelySearchingCount = candidates.filter(c => c.job_search_status === 'actively_looking').length;
  const openToOffersCount = candidates.filter(c => c.job_search_status === 'open_to_offers').length;

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Top Navigation */}
      <nav className="h-16 bg-white border-b border-gray-200 flex items-center px-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link to={createPageUrl('Community')} className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-gray-900">Cheetah</span>
                  </Link>
          <span className="text-gray-300">|</span>
          <span className="font-semibold text-gray-900">Talent Dashboard</span>
        </div>

        <div className="flex-1" />

        {/* Hot Candidates Quick Link */}
        <button
          onClick={() => setFilters(prev => ({ ...prev, status: 'active' }))}
          className="hidden md:flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full hover:bg-green-100 transition-colors mr-4"
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <Zap className="w-4 h-4 text-orange-500 fill-orange-500" />
          </motion.div>
          <span className="text-sm font-semibold">Actively Searching ({activelySearchingCount || 47})</span>
        </button>

        <div className="flex items-center gap-3">
          {/* Founding Badge */}
          {profile?.subscription_plan === 'founder' && (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-300 rounded-full">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="text-xs font-semibold text-amber-700">Founder</span>
            </div>
          )}

          {/* Messages */}
          <button
            onClick={() => setIsMessagingOpen(!isMessagingOpen)}
            className="relative w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
          >
            <MessageCircle className="w-5 h-5 text-gray-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications */}
          <button className="relative w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
            <Bell className="w-5 h-5 text-gray-600" />
          </button>

          {/* Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                  {profile?.company_name?.charAt(0) || 'R'}
                </div>
                <ChevronDown className="w-4 h-4 text-gray-500 hidden sm:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-3 py-2 border-b border-gray-100">
                <p className="font-medium text-sm text-gray-900">{profile?.recruiter_name}</p>
                <p className="text-xs text-gray-500">{profile?.company_name}</p>
                {profile?.subscription_plan === 'founder' && (
                  <span className="inline-flex items-center gap-1 mt-1 text-xs text-amber-600">
                    <Star className="w-3 h-3 fill-current" /> Founding Recruiter
                  </span>
                )}
              </div>
              <DropdownMenuItem asChild>
                <Link to={createPageUrl('RecruiterSettings')} className="flex items-center gap-2 cursor-pointer">
                  <Building2 className="w-4 h-4" /> Company Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to={createPageUrl('RecruiterSaved')} className="flex items-center gap-2 cursor-pointer">
                  <Users className="w-4 h-4" /> Saved Candidates
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to={createPageUrl('RecruiterSettings')} className="flex items-center gap-2 cursor-pointer">
                  <CreditCard className="w-4 h-4" /> Billing
                  {profile?.subscription_plan === 'founder' && (
                    <span className="ml-auto text-xs text-green-600">Free Forever</span>
                  )}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="flex items-center gap-2 cursor-pointer">
                <HelpCircle className="w-4 h-4" /> Help & Support
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 cursor-pointer text-red-600">
                <LogOut className="w-4 h-4" /> Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Filter Panel */}
        <FilterPanel
          filters={filters}
          onFilterChange={setFilters}
          onClearFilters={() => setFilters({ status: 'all', skills: [], experience: 'all', locations: [], goals: [], search: '', hasVideo: false })}
          stats={{
            profilesViewed: profile?.profiles_viewed || 0,
            conversations: conversations.length,
            saved: profile?.saved_candidates?.length || 0,
          }}
          savedSearches={profile?.saved_searches || []}
          onSaveSearch={() => {}}
          isCollapsed={isFilterCollapsed}
          onToggleCollapse={() => setIsFilterCollapsed(!isFilterCollapsed)}
        />

        {/* Main Content Area */}
        <div className="flex-1 bg-gray-50 p-6 overflow-y-auto">
          {/* On The Hunt Section */}
          <OnTheHuntSection
            candidates={candidates}
            onViewCandidate={handleViewProfile}
            onMessage={handleMessage}
            onSave={handleSave}
            savedCandidates={profile?.saved_candidates || []}
          />

          {/* Candidate Grid */}
          <CandidateGrid
            candidates={filteredCandidates}
            loading={loading}
            onViewProfile={handleViewProfile}
            onMessage={handleMessage}
            onSave={handleSave}
            savedCandidates={profile?.saved_candidates || []}
            onLoadMore={() => {}}
            hasMore={false}
            totalCount={candidates.length}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
        </div>

        {/* Messaging Panel */}
        <MessagingPanel
          isOpen={isMessagingOpen}
          onClose={() => {
            setIsMessagingOpen(false);
            setMessageCandidate(null);
          }}
          conversations={conversations}
          activeConversation={activeConversation}
          onSelectConversation={setActiveConversation}
          messages={messages}
          onSendMessage={handleSendMessage}
          preselectedCandidate={messageCandidate}
        />
      </div>

      {/* Profile Modal */}
      <CandidateProfileModal
        candidate={selectedCandidate}
        isOpen={profileModalOpen}
        onClose={() => {
          setProfileModalOpen(false);
          setSelectedCandidate(null);
        }}
        onMessage={(c) => {
          setProfileModalOpen(false);
          handleMessage(c);
        }}
        onSave={handleSave}
        isSaved={profile?.saved_candidates?.includes(selectedCandidate?.id)}
      />
    </div>
  );
}