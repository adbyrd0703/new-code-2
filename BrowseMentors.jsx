import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Loader2, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const statusConfig = {
  available: { color: '#10B981', label: 'Available', buttonClass: 'bg-[#10B981] hover:bg-[#059669] text-white' },
  busy: { color: '#F59E0B', label: 'Busy', buttonClass: 'bg-[#F59E0B] hover:bg-[#D97706] text-white' },
  offline: { color: '#6B7280', label: 'Offline', buttonClass: 'border border-[#E5E7EB] text-[#374151] hover:bg-[#F3F4F6]' },
};

function MentorCard({ mentor, index }) {
  const status = statusConfig[mentor.status] || statusConfig.offline;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-2xl p-5 shadow-sm border border-[#E5E7EB] hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
    >
      {/* Status Badge */}
      <div className="flex justify-end mb-2">
        <span 
          className="px-2.5 py-1 rounded-full text-[11px] font-bold text-white"
          style={{ backgroundColor: status.color }}
        >
          {status.label}
        </span>
      </div>

      {/* Profile Photo */}
      <div className="flex justify-center mb-4">
        <div className="relative">
          <div 
            className="w-20 h-20 rounded-full border-2 overflow-hidden bg-[#F3F4F6]"
            style={{ borderColor: status.color }}
          >
            {mentor.photo ? (
              <img src={mentor.photo} alt={mentor.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white font-bold text-2xl">
                {mentor.name?.charAt(0)}
              </div>
            )}
          </div>
          {/* Status Dot */}
          <div 
            className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-white"
            style={{ backgroundColor: status.color }}
          />
        </div>
      </div>

      {/* Mentor Info */}
      <div className="text-center mb-3">
        <h3 className="text-lg font-bold text-[#111827]">{mentor.name}</h3>
        <p className="text-sm text-[#6B7280]">{mentor.jobTitle}</p>
        <p className="text-xs text-[#9CA3AF]">{mentor.company}</p>
      </div>

      {/* Expertise Tags */}
      <div className="flex flex-wrap justify-center gap-1.5 mb-4">
        {mentor.expertise?.slice(0, 3).map((skill, i) => (
          <span key={i} className="px-2 py-0.5 bg-[#FEF3C7] text-[#92400E] rounded text-[11px]">
            {skill}
          </span>
        ))}
      </div>

      {/* Rating */}
      <div className="flex items-center justify-center gap-1 text-sm text-[#6B7280] mb-4">
        <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
        <span>{mentor.rating?.toFixed(1) || '5.0'}</span>
        <span className="text-[#9CA3AF]">• {mentor.sessions || 0} sessions</span>
      </div>

      {/* Connect Button */}
      <Link to={createPageUrl(`MentorDetail?id=${mentor.id}`)}>
        <button className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-all ${status.buttonClass}`}>
          Connect
        </button>
      </Link>
    </motion.div>
  );
}

export default function BrowseMentors() {
  const [activeTab, setActiveTab] = useState('all');
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMentors = async () => {
      try {
        const [profiles, users] = await Promise.all([
          base44.entities.MentorProfile.list('-rating', 50),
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
          status: p.availability_status || 'offline',
          rating: p.rating || 4.8,
          sessions: p.total_sessions || 0,
          expertise: p.expertise_areas?.slice(0, 3).map(e => e.replace(/_/g, ' ')) || [],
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

  const tabs = [
    { id: 'all', label: 'All Mentors' },
    { id: 'available', label: 'Available Now', dotColor: '#10B981' },
    { id: 'busy', label: 'Busy', dotColor: '#F59E0B' },
    { id: 'offline', label: 'Offline', dotColor: '#6B7280' },
  ];

  const filteredMentors = mentors.filter(m => {
    if (activeTab === 'all') return true;
    return m.status === activeTab;
  });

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
          <h1 className="text-2xl font-bold text-[#111827]">Browse Mentors</h1>
          <p className="text-sm text-[#6B7280] mt-1">Find and connect with mentors</p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-6">
        {/* Tabs */}
        <div className="flex gap-3 overflow-x-auto pb-4 mb-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-[#F59E0B] text-white shadow-md'
                  : 'bg-white text-[#374151] hover:bg-[#F3F4F6] border border-[#E5E7EB]'
              }`}
            >
              {tab.dotColor && (
                <span 
                  className="w-2 h-2 rounded-full" 
                  style={{ backgroundColor: activeTab === tab.id ? 'white' : tab.dotColor }}
                />
              )}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Mentor Grid */}
        {filteredMentors.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#E5E7EB]">
            <p className="text-[#6B7280]">No mentors found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredMentors.map((mentor, index) => (
              <MentorCard key={mentor.id} mentor={mentor} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}