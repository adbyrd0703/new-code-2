import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Users, Briefcase, MapPin, Star, Clock, Loader2, ArrowRight, Search } from 'lucide-react';

function ProfileCard({ profile, type, index }) {
  const isMentor = type === 'mentor';
  const tags = isMentor ? (profile.industries || []) : (profile.career_goals || []);
  
  return (
    <Link to={createPageUrl(isMentor ? 'MentorDetail' : 'MenteeProfile') + `?id=${profile.user_id}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer border border-[#E5E7EB] group"
      >
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center text-white font-bold text-lg flex-shrink-0 overflow-hidden">
            {profile.profile_photo ? (
              <img src={profile.profile_photo} alt="" className="w-full h-full object-cover" />
            ) : (
              (profile.full_name || 'U').charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[#111827] text-base truncate group-hover:text-[#F59E0B] transition-colors">
              {profile.full_name || 'Anonymous'}
            </h3>
            {isMentor ? (
              <>
                <p className="text-sm text-[#6B7280] truncate mt-0.5">
                  {profile.job_title || 'Professional'} {profile.company && `@ ${profile.company}`}
                </p>
                <div className="flex items-center gap-3 mt-2">
                  {(profile.rating || 0) > 0 && (
                    <span className="flex items-center gap-1 text-sm font-medium text-[#F59E0B]">
                      <Star className="w-4 h-4 fill-current" />
                      {profile.rating.toFixed(1)}
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-sm text-[#9CA3AF]">
                    <Clock className="w-4 h-4" />
                    {profile.total_sessions || 0} sessions
                  </span>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-[#6B7280] truncate mt-0.5">
                  {profile.current_role || 'Career Explorer'} {profile.current_company && `@ ${profile.current_company}`}
                </p>
                {profile.location && (
                  <div className="flex items-center gap-1 mt-2 text-sm text-[#9CA3AF]">
                    <MapPin className="w-4 h-4" />
                    {profile.location}
                  </div>
                )}
              </>
            )}
          </div>
          <ArrowRight className="w-5 h-5 text-[#E5E7EB] group-hover:text-[#F59E0B] group-hover:translate-x-1 transition-all" />
        </div>
        
        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.slice(0, 3).map((item, idx) => (
              <span 
                key={idx}
                className="px-3 py-1 rounded-full text-xs font-medium capitalize bg-[#FEF3C7] text-[#92400E]"
              >
                {item.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        )}
      </motion.div>
    </Link>
  );
}

function EmptyState({ type }) {
  const isMentor = type === 'mentor';
  const Icon = isMentor ? Briefcase : Users;
  
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white rounded-2xl p-8 text-center border-2 border-dashed border-[#E5E7EB]"
    >
      <div className="w-16 h-16 rounded-full bg-[#F3F4F6] mx-auto mb-4 flex items-center justify-center">
        <Icon className="w-8 h-8 text-[#9CA3AF]" />
      </div>
      <p className="text-[#6B7280] text-sm">
        No {isMentor ? 'mentors' : 'mentees'} have joined yet
      </p>
      <p className="text-[#9CA3AF] text-xs mt-1">
        Check back soon!
      </p>
    </motion.div>
  );
}

export default function Home() {
  const [mentors, setMentors] = useState([]);
  const [mentees, setMentees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
        
        const [mentorProfiles, menteeProfiles, users] = await Promise.all([
          base44.entities.MentorProfile.list('-created_date', 50),
          base44.entities.MenteeProfile.list('-created_date', 50),
          base44.entities.User.list()
        ]);
        
        const userMap = {};
        users.forEach(u => { userMap[u.id] = u; });
        
        setMentors(mentorProfiles.map(m => ({
          ...m,
          full_name: userMap[m.user_id]?.full_name || 'Mentor'
        })));
        
        setMentees(menteeProfiles.map(m => ({
          ...m,
          full_name: userMap[m.user_id]?.full_name || 'Mentee'
        })));
      } catch (error) {
        console.error('Error loading data:', error);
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
                Community Hub
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">
                {currentUser?.full_name ? `Welcome back, ${currentUser.full_name.split(' ')[0]}! ` : ''}Discover mentors and connect with career explorers
              </p>
            </div>
            <Link 
              to={createPageUrl('SearchMentors')}
              className="flex items-center gap-2 px-4 py-2 bg-[#F59E0B] text-white rounded-xl font-medium hover:bg-[#D97706] transition-colors"
            >
              <Search className="w-4 h-4" />
              Find Mentors
            </Link>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-[#FFFBEB] rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-[#92400E]">{mentors.length}</p>
              <p className="text-sm text-[#B45309]">Mentors</p>
            </div>
            <div className="bg-[#FEF3C7] rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-[#92400E]">{mentees.length}</p>
              <p className="text-sm text-[#B45309]">Mentees</p>
            </div>
            <div className="bg-[#F3F4F6] rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-[#111827]">{mentors.filter(m => m.total_sessions > 0).length}</p>
              <p className="text-sm text-[#6B7280]">Active Mentors</p>
            </div>
            <div className="bg-[#F3F4F6] rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-[#111827]">{mentors.reduce((acc, m) => acc + (m.total_sessions || 0), 0)}</p>
              <p className="text-sm text-[#6B7280]">Sessions Completed</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-8">
        {/* Mentors Section */}
        <section className="mb-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#111827]">Mentors</h2>
                  <p className="text-sm text-[#6B7280]">{mentors.length} available to help</p>
                </div>
              </div>
              {mentors.length > 6 && (
                <Link to={createPageUrl('SearchMentors')} className="text-[#F59E0B] font-medium text-sm flex items-center gap-1 hover:underline">
                  View all <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
            
            {mentors.length === 0 ? (
              <div className="p-6">
                <EmptyState type="mentor" />
              </div>
            ) : (
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mentors.slice(0, 6).map((mentor, idx) => (
                  <ProfileCard key={mentor.id} profile={mentor} type="mentor" index={idx} />
                ))}
              </div>
            )}
          </motion.div>
        </section>

        {/* Mentees Section */}
        <section>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-sm overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#111827]">Mentees</h2>
                  <p className="text-sm text-[#6B7280]">{mentees.length} seeking guidance</p>
                </div>
              </div>
            </div>
            
            {mentees.length === 0 ? (
              <div className="p-6">
                <EmptyState type="mentee" />
              </div>
            ) : (
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mentees.slice(0, 6).map((mentee, idx) => (
                  <ProfileCard key={mentee.id} profile={mentee} type="mentee" index={idx} />
                ))}
              </div>
            )}
          </motion.div>
        </section>
      </div>
    </div>
  );
}