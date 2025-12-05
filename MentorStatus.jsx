import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2, RefreshCw, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

import StatusTabs from '@/components/mentor-status/StatusTabs';
import StatusStats from '@/components/mentor-status/StatusStats';
import MentorStatusCard from '@/components/mentor-status/MentorStatusCard';

export default function MentorStatus() {
  const [activeTab, setActiveTab] = useState('all');
  const [sortBy, setSortBy] = useState('available');
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const loadMentors = useCallback(async () => {
    try {
      const [profiles, users] = await Promise.all([
        base44.entities.MentorProfile.list('-rating', 100),
        base44.entities.User.list()
      ]);

      const userMap = {};
      users.forEach(u => { userMap[u.id] = u; });

      const enriched = profiles.map(p => ({
        id: p.id,
        name: userMap[p.user_id]?.full_name || 'Mentor',
        photo: p.profile_photo,
        jobTitle: p.job_title || 'Professional',
        company: p.company || '',
        yearsExperience: p.years_of_experience || '5+',
        status: p.availability_status || 'offline',
        rating: p.rating || 4.8,
        sessions: p.total_sessions || Math.floor(Math.random() * 50) + 10,
        responseRate: 95,
        responseTime: '5 min',
        expertise: p.expertise_areas?.slice(0, 4).map(e => e.replace(/_/g, ' ')) || [],
        isFree: Math.random() > 0.7,
        price: Math.random() > 0.5 ? Math.floor(Math.random() * 100) + 30 : null,
        lastActive: '2 hours ago',
        freeAfter: '3:00 PM'
      }));

      setMentors(enriched);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error loading mentors:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMentors();
    // Auto-refresh every 60 seconds
    const interval = setInterval(() => {
      loadMentors();
    }, 60000);
    return () => clearInterval(interval);
  }, [loadMentors]);

  const counts = {
    all: mentors.length,
    available: mentors.filter(m => m.status === 'available').length,
    busy: mentors.filter(m => m.status === 'busy').length,
    offline: mentors.filter(m => m.status === 'offline').length,
    free: mentors.filter(m => m.isFree).length,
  };

  const stats = {
    available: counts.available,
    inSession: counts.busy,
    free: counts.free,
    activeWeek: Math.floor(mentors.length * 0.65),
  };

  const filteredMentors = mentors.filter(m => {
    if (activeTab === 'all') return true;
    if (activeTab === 'free') return m.isFree;
    return m.status === activeTab;
  });

  const sortedMentors = [...filteredMentors].sort((a, b) => {
    switch (sortBy) {
      case 'available':
        const order = { available: 0, busy: 1, offline: 2 };
        return order[a.status] - order[b.status];
      case 'rating':
        return b.rating - a.rating;
      case 'experience':
        return parseInt(b.yearsExperience) - parseInt(a.yearsExperience);
      case 'recent':
        return b.sessions - a.sessions;
      default:
        return 0;
    }
  });

  const timeSinceUpdate = () => {
    const diff = Math.floor((new Date() - lastUpdated) / 60000);
    if (diff < 1) return 'just now';
    return `${diff} minute${diff > 1 ? 's' : ''} ago`;
  };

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
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-[28px] font-bold text-[#111827]">Find Available Mentors</h1>
              <p className="text-sm text-[#6B7280] mt-1">Connect with mentors who are online right now</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                <span className="text-xs text-[#9CA3AF]">Live • Updated {timeSinceUpdate()}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available First</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="experience">Most Experienced</SelectItem>
                  <SelectItem value="recent">Recently Active</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" onClick={loadMentors}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
        {/* Tabs */}
        <div className="sticky top-0 z-10 bg-[#F9FAFB] py-3 -mx-6 px-6">
          <StatusTabs activeTab={activeTab} onTabChange={setActiveTab} counts={counts} />
        </div>

        {/* Stats */}
        <StatusStats stats={stats} />

        {/* Mentor Grid */}
        {sortedMentors.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 bg-white rounded-2xl border border-[#E5E7EB]"
          >
            <div className="w-16 h-16 rounded-full bg-[#F3F4F6] flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-[#9CA3AF]" />
            </div>
            <p className="text-[#6B7280] mb-2">No mentors match your filter</p>
            <p className="text-sm text-[#9CA3AF] mb-4">Try adjusting your filters or check back soon</p>
            <Button variant="outline" onClick={() => setActiveTab('all')}>
              Show All Mentors
            </Button>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {sortedMentors.map((mentor, index) => (
              <MentorStatusCard key={mentor.id} mentor={mentor} index={index} />
            ))}
          </motion.div>
        )}

        {/* Load More */}
        {sortedMentors.length >= 20 && (
          <div className="text-center pt-4">
            <Button variant="outline" className="px-8">
              Load More Mentors
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}