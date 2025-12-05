import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Loader2, Bell, Search, MessageCircle, Calendar, User, Lightbulb, Users, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

import MenteeStatCard from '@/components/mentee-dashboard/MenteeStatCard';
import MenteeSessionItem from '@/components/mentee-dashboard/MenteeSessionItem';
import MenteeMentorCard from '@/components/mentee-dashboard/MenteeMentorCard';
import MenteeQuickAction from '@/components/mentee-dashboard/MenteeQuickAction';
import CareerStatusCard from '@/components/mentee/CareerStatusCard';
import VideoPerformanceCard from '@/components/mentee/VideoPerformanceCard';
import DashboardVideoCard from '@/components/mentee/DashboardVideoCard';
import CommunityCard from '@/components/community/CommunityCard';

export default function MenteeDashboard() {
  const [user, setUser] = useState({ firstName: '' });
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [savedMentors, setSavedMentors] = useState([]);
  const [featuredMentors, setFeaturedMentors] = useState([]);
  const [stats, setStats] = useState({ totalSessions: 0, mentorsConnected: 0, hoursLearned: 0 });
  const [loading, setLoading] = useState(true);
  const [menteeProfile, setMenteeProfile] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Check if logged in
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) {
          window.location.href = createPageUrl('Welcome');
          return;
        }
        
        const currentUser = await base44.auth.me();
        
        // If no role selected, go to ChooseRole
        if (!currentUser.role_selected) {
          window.location.href = createPageUrl('ChooseRole');
          return;
        }

        // Redirect all users to Community as main hub
        // This page is now "My Profile" accessible from nav
        // Comment out redirect to allow access as profile page
        
        // If not a mentee, redirect to Community
        if (currentUser.user_type !== 'mentee') {
          window.location.href = createPageUrl('Community');
          return;
        }
        setUser({ firstName: currentUser.full_name?.split(' ')[0] || '' });

        const [mentorProfiles, users, sessions, saved, menteeProfiles] = await Promise.all([
          base44.entities.MentorProfile.list('-rating', 6),
          base44.entities.User.list(),
          base44.entities.Session.filter({ mentee_id: currentUser.id }),
          base44.entities.SavedMentor.filter({ mentee_id: currentUser.id }),
          base44.entities.MenteeProfile.filter({ user_id: currentUser.id })
          ]);

          // Set mentee profile for job search status
          if (menteeProfiles.length > 0) {
          setMenteeProfile(menteeProfiles[0]);
          }

        const userMap = {};
        users.forEach(u => { userMap[u.id] = u; });

        const mentorProfileMap = {};
        mentorProfiles.forEach(m => { mentorProfileMap[m.user_id] = m; });

        const confirmedSessions = sessions.filter(s => s.status === 'confirmed');
        const enrichedSessions = confirmedSessions.map(s => {
          const mentorProfile = mentorProfiles.find(m => m.id === s.mentor_id);
          return {
            ...s,
            mentorName: mentorProfile ? userMap[mentorProfile.user_id]?.full_name : 'Mentor',
            mentorPhoto: mentorProfile?.profile_photo || ''
          };
        }).sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date));

        setUpcomingSessions(enrichedSessions);

        const enrichedSaved = saved.map(s => {
          const mentorProfile = mentorProfiles.find(m => m.user_id === s.mentor_id);
          return {
            id: s.mentor_id,
            name: userMap[s.mentor_id]?.full_name || 'Mentor',
            photo: mentorProfile?.profile_photo || '',
            jobTitle: mentorProfile?.job_title || '',
            company: mentorProfile?.company || ''
          };
        });
        setSavedMentors(enrichedSaved);

        const enrichedMentors = mentorProfiles.map(m => ({
          id: m.id,
          name: userMap[m.user_id]?.full_name || 'Mentor',
          photo: m.profile_photo || '',
          jobTitle: m.job_title || '',
          company: m.company || '',
          rating: m.rating || 0,
        }));
        setFeaturedMentors(enrichedMentors);

        const completedSessions = sessions.filter(s => s.status === 'completed');
        const totalHours = completedSessions.reduce((acc, s) => acc + (s.duration || 30), 0) / 60;
        
        setStats({
          totalSessions: completedSessions.length,
          mentorsConnected: saved.length,
          upcomingCount: confirmedSessions.length,
          hoursLearned: Math.round(totalHours)
        });

      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#111827]">
                Welcome back, {user.firstName}!
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">
                Here's your mentorship journey at a glance
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Link to={createPageUrl('Settings')} className="relative">
                <div className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center hover:bg-[#E5E7EB] transition-colors">
                  <Bell className="w-5 h-5 text-[#6B7280]" />
                </div>
              </Link>
              <Link to={createPageUrl('MenteeProfile')}>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center">
                  <span className="text-white font-semibold">{user.firstName?.charAt(0)}</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-8">
        {/* Video Introduction Card - Shows different states */}
        {menteeProfile && (
          <DashboardVideoCard
            menteeProfile={menteeProfile}
            onUpdateProfile={async (updates) => {
              console.log('Updating mentee profile with:', updates);
              await base44.entities.MenteeProfile.update(menteeProfile.id, updates);
              setMenteeProfile(prev => ({ ...prev, ...updates }));
              console.log('Mentee profile updated successfully');
            }}
          />
        )}

        {/* Career Status Card */}
        {menteeProfile && (
          <div className="mb-8">
            <CareerStatusCard
              status={menteeProfile.job_search_status || 'open_to_offers'}
              onStatusChange={async (newStatus) => {
                await base44.entities.MenteeProfile.update(menteeProfile.id, { 
                  job_search_status: newStatus,
                  visible_to_recruiters: newStatus !== 'hidden_from_recruiters'
                });
                setMenteeProfile({ ...menteeProfile, job_search_status: newStatus });
              }}
              profileViews={menteeProfile.recruiter_profile_views || 0}
              messagesCount={menteeProfile.recruiter_messages_count || 0}
            />
          </div>
        )}

        {/* Community Card */}
        <CommunityCard />

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MenteeStatCard 
            value={stats.upcomingCount} 
            label="Upcoming Sessions" 
            detail={upcomingSessions[0] ? `Next: ${upcomingSessions[0].scheduled_date}` : 'None scheduled'}
            color="primary" 
          />
          <MenteeStatCard 
            value={stats.mentorsConnected} 
            label="Mentors Connected" 
            detail="Your network"
            color="blue" 
          />
          <MenteeStatCard 
            value={stats.totalSessions} 
            label="Sessions Completed" 
            detail="Keep learning!"
            color="purple" 
          />
          <MenteeStatCard 
            value={`${stats.hoursLearned}h`} 
            label="Hours Learned" 
            detail="Time invested ⭐"
            color="green" 
          />
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left Column - 60% */}
          <div className="lg:col-span-3 space-y-6">
            {/* Upcoming Sessions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
                <h2 className="text-lg font-semibold text-[#111827]">Upcoming Sessions</h2>
                <Link to={createPageUrl('MyCalendar')} className="text-sm text-[#F59E0B] font-medium hover:underline">
                  View Calendar
                </Link>
              </div>
              
              {upcomingSessions.length === 0 ? (
                <div className="text-center py-12 px-6">
                  <div className="w-16 h-16 rounded-full bg-[#F3F4F6] flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-8 h-8 text-[#9CA3AF]" />
                  </div>
                  <p className="text-[#6B7280] mb-2">No upcoming sessions</p>
                  <p className="text-sm text-[#9CA3AF]">Find a mentor to get started</p>
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {upcomingSessions.slice(0, 4).map(session => (
                    <MenteeSessionItem key={session.id} session={session} />
                  ))}
                </div>
              )}
            </motion.div>

            {/* Featured Mentors */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
                <h2 className="text-lg font-semibold text-[#111827]">Featured Mentors</h2>
                <Link to={createPageUrl('SearchMentors')} className="text-sm text-[#F59E0B] font-medium hover:underline">
                  Browse All
                </Link>
              </div>
              
              {featuredMentors.length === 0 ? (
                <div className="text-center py-12 px-6">
                  <div className="w-16 h-16 rounded-full bg-[#F3F4F6] flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-[#9CA3AF]" />
                  </div>
                  <p className="text-[#6B7280]">No mentors available yet</p>
                </div>
              ) : (
                <div className="p-4 grid grid-cols-2 gap-3">
                  {featuredMentors.slice(0, 4).map(mentor => (
                    <MenteeMentorCard key={mentor.id} mentor={mentor} />
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Right Column - 40% */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-sm p-6"
            >
              <h2 className="text-lg font-semibold text-[#111827] mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <MenteeQuickAction to="SearchMentors" icon={Search} label="Find a Mentor" />
                <MenteeQuickAction to="Community" icon={Sparkles} label="Community Feed" />
                <MenteeQuickAction to="Messages" icon={MessageCircle} label="Check Messages" />
                <MenteeQuickAction to="MyCalendar" icon={Calendar} label="View Calendar" />
                <MenteeQuickAction to="MenteeProfile" icon={User} label="Edit Profile" />
              </div>
            </motion.div>

            {/* Saved Mentors */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-sm p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#111827]">Saved Mentors</h2>
                {savedMentors.length > 4 && (
                  <button className="text-sm text-[#F59E0B] font-medium hover:underline">
                    View All →
                  </button>
                )}
              </div>
              
              {savedMentors.length === 0 ? (
                <p className="text-center text-[#9CA3AF] py-6">No saved mentors yet</p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {savedMentors.slice(0, 4).map(mentor => (
                    <MenteeMentorCard key={mentor.id} mentor={mentor} />
                  ))}
                </div>
              )}
            </motion.div>

            {/* Tips Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl shadow-sm p-6"
            >
              <h2 className="text-lg font-semibold text-[#111827] mb-4">Growth Tips</h2>
              <div className="bg-[#FFFBEB] rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FEF3C7] flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="w-4 h-4 text-[#F59E0B]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#92400E] mb-1">💡 Tip of the Day</p>
                    <p className="text-sm text-[#78350F]">
                      Come prepared with specific questions for your mentor. It helps make sessions more productive and focused.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}