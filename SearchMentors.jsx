import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Search, X, Loader2, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import StatusFilterTabs from '@/components/search/StatusFilterTabs';
import InlineFilters from '@/components/search/InlineFilters';
import ActiveFilterTags from '@/components/search/ActiveFilterTags';
import MentorGridCard from '@/components/search/MentorGridCard';

const ITEMS_PER_PAGE = 24;

export default function SearchMentors() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const [sortBy, setSortBy] = useState('available');
  const [filters, setFilters] = useState({
    expertise: [],
    experience: 'all',
    availability: 'all',
    location: '',
  });
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [displayCount, setDisplayCount] = useState(ITEMS_PER_PAGE);

  useEffect(() => {
    const loadMentors = async () => {
      try {
        const [profiles, users] = await Promise.all([
          base44.entities.MentorProfile.list('-rating', 200),
          base44.entities.User.list()
        ]);

        const userMap = {};
        users.forEach(u => { userMap[u.id] = u; });

        const enriched = profiles.map(p => ({
          id: p.id,
          user_id: p.user_id,
          name: userMap[p.user_id]?.full_name || 'Mentor',
          photo: p.profile_photo,
          jobTitle: p.job_title || 'Professional',
          company: p.company || '',
          yearsExperience: p.years_of_experience || '5+',
          status: p.availability_status || 'offline',
          rating: p.rating || 4.8,
          sessions: p.total_sessions || Math.floor(Math.random() * 50) + 5,
          responseRate: 95,
          expertise: p.expertise_areas || [],
          industries: p.industries || [],
          bio: p.bio || '',
          location: p.timezone || '',
          lastActive: '2h ago',
          freeAfter: '3:00 PM',
          introVideoUrl: p.intro_video_url || null,
        }));

        setMentors(enriched);
      } catch (error) {
        console.error('Error loading mentors:', error);
      } finally {
        setLoading(false);
      }
    };
    loadMentors();
  }, []);

  // Calculate counts for tabs
  const counts = useMemo(() => ({
    all: mentors.length,
    available: mentors.filter(m => m.status === 'available').length,
    busy: mentors.filter(m => m.status === 'busy').length,
    offline: mentors.filter(m => m.status === 'offline').length,
  }), [mentors]);

  // Filter mentors
  const filteredMentors = useMemo(() => {
    let results = [...mentors];

    // Status filter
    if (statusTab !== 'all') {
      results = results.filter(m => m.status === statusTab);
    }

    // Search filter (3+ characters)
    if (searchQuery.length >= 3) {
      const query = searchQuery.toLowerCase();
      results = results.filter(m =>
        m.name?.toLowerCase().includes(query) ||
        m.jobTitle?.toLowerCase().includes(query) ||
        m.company?.toLowerCase().includes(query) ||
        m.bio?.toLowerCase().includes(query) ||
        m.expertise?.some(e => e.toLowerCase().includes(query)) ||
        m.industries?.some(i => i.toLowerCase().includes(query))
      );
    }

    // Expertise filter
    if (filters.expertise?.length > 0) {
      results = results.filter(m =>
        m.expertise?.some(e => 
          filters.expertise.some(f => e.toLowerCase().includes(f.toLowerCase()))
        ) ||
        m.industries?.some(i =>
          filters.expertise.some(f => i.toLowerCase().includes(f.toLowerCase()))
        )
      );
    }

    // Experience filter
    if (filters.experience && filters.experience !== 'all') {
      results = results.filter(m => {
        const exp = m.yearsExperience;
        if (filters.experience === '15+') return exp?.includes('15') || exp?.includes('20');
        if (filters.experience === '10-15') return exp?.includes('10') || exp?.includes('15');
        if (filters.experience === '5-10') return exp?.includes('5') || exp?.includes('10');
        if (filters.experience === '3-5') return exp?.includes('3') || exp?.includes('5');
        if (filters.experience === '0-2') return exp?.includes('0') || exp?.includes('1') || exp?.includes('2');
        return true;
      });
    }

    // Location filter
    if (filters.location) {
      const loc = filters.location.toLowerCase();
      results = results.filter(m => m.location?.toLowerCase().includes(loc));
    }

    // Sort
    results.sort((a, b) => {
      switch (sortBy) {
        case 'available':
          const order = { available: 0, busy: 1, offline: 2 };
          return order[a.status] - order[b.status];
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'experience':
          return parseInt(b.yearsExperience) - parseInt(a.yearsExperience);
        case 'recent':
          return (b.sessions || 0) - (a.sessions || 0);
        case 'alpha':
          return (a.name || '').localeCompare(b.name || '');
        default:
          return 0;
      }
    });

    return results;
  }, [mentors, statusTab, searchQuery, filters, sortBy]);

  const displayedMentors = filteredMentors.slice(0, displayCount);
  const hasMore = displayCount < filteredMentors.length;

  const handleRemoveFilter = (key, value) => {
    if (key === 'expertise') {
      setFilters(prev => ({
        ...prev,
        expertise: prev.expertise.filter(e => e !== value)
      }));
    } else {
      setFilters(prev => ({ ...prev, [key]: key === 'location' ? '' : 'all' }));
    }
  };

  const clearAllFilters = () => {
    setFilters({ expertise: [], experience: 'all', availability: 'all', location: '' });
    setSearchQuery('');
    setStatusTab('all');
  };

  const hasActiveFilters = filters.expertise?.length > 0 || 
    (filters.experience && filters.experience !== 'all') ||
    (filters.availability && filters.availability !== 'all') ||
    filters.location;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#F59E0B] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-24">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex items-center gap-4 mb-2">
            <Link to={createPageUrl('MenteeDashboard')}>
              <button className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center hover:bg-[#E5E7EB] transition-colors">
                <ArrowLeft className="w-5 h-5 text-[#374151]" />
              </button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-[#111827]">Find Your Mentor</h1>
              <p className="text-sm text-[#6B7280]">Browse, search, and filter to find the perfect match</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Filter Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-[#E5E7EB] shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-4 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9CA3AF]" />
            <Input
              placeholder="Search by name, expertise, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-10 h-14 text-base rounded-xl border-[#E5E7EB] focus:border-[#F59E0B] focus:ring-[#F59E0B]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#E5E7EB] flex items-center justify-center hover:bg-[#D1D5DB]"
              >
                <X className="w-4 h-4 text-[#6B7280]" />
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <StatusFilterTabs
            activeTab={statusTab}
            onTabChange={(tab) => { setStatusTab(tab); setDisplayCount(ITEMS_PER_PAGE); }}
            counts={counts}
          />

          {/* Advanced Filters */}
          <InlineFilters
            filters={filters}
            onFiltersChange={setFilters}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
        </div>
      </div>

      {/* Active Filters & Results Count */}
      <div className="max-w-[1400px] mx-auto px-6 py-4">
        <ActiveFilterTags
          filters={filters}
          onRemoveFilter={handleRemoveFilter}
          onClearAll={clearAllFilters}
          resultCount={filteredMentors.length}
          totalCount={mentors.length}
        />
      </div>

      {/* Mentor Grid */}
      <div className="max-w-[1400px] mx-auto px-6">
        <AnimatePresence mode="wait">
          {filteredMentors.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16 bg-white rounded-2xl border border-[#E5E7EB]"
            >
              <div className="w-16 h-16 rounded-full bg-[#F3F4F6] flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-[#9CA3AF]" />
              </div>
              <p className="text-lg font-medium text-[#374151] mb-2">No mentors found</p>
              <p className="text-sm text-[#9CA3AF] mb-4">Try removing some filters or adjusting your search</p>
              {hasActiveFilters && (
                <Button onClick={clearAllFilters} variant="outline">
                  Clear All Filters
                </Button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            >
              {displayedMentors.map((mentor, index) => (
                <MentorGridCard key={mentor.id} mentor={mentor} index={index} />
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
              Load More Mentors ({filteredMentors.length - displayCount} remaining)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}