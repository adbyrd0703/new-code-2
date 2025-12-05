import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, MapPin, Bookmark, BookmarkCheck, Share2, MessageCircle,
  Briefcase, GraduationCap, Target, Clock, Star, Calendar, Loader2, Linkedin
} from 'lucide-react';
import { Button } from '@/components/ui/button';

import RecruiterNav from '@/components/recruiter/RecruiterNav';
import MessageComposer from '@/components/recruiter/MessageComposer';

const statusConfig = {
  actively_looking: { label: 'Actively Looking', color: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
  open_to_offers: { label: 'Open to Offers', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  not_looking: { label: 'Not Looking', color: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
};

const goalLabels = {
  career_change: 'Career Switch',
  skill_development: 'Skill Development',
  job_search: 'Job Search',
  leadership: 'Leadership Roles',
  industry_insights: 'Industry Insights',
  interview_prep: 'Interview Prep',
  salary_negotiation: 'Salary Negotiation',
  work_life_balance: 'Work-Life Balance',
};

function Section({ title, icon: Icon, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-gray-200 p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        {Icon && <Icon className="w-5 h-5 text-blue-600" />}
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      </div>
      {children}
    </motion.div>
  );
}

export default function RecruiterCandidateProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [candidate, setCandidate] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const candidateId = urlParams.get('id');
        
        if (!candidateId) {
          navigate(createPageUrl('RecruiterSearch'));
          return;
        }

        const user = await base44.auth.me();
        
        if (user.user_type !== 'recruiter') {
          navigate(createPageUrl('MenteeDashboard'));
          return;
        }

        const [recruiterProfiles, menteeProfiles, users] = await Promise.all([
          base44.entities.RecruiterProfile.filter({ user_id: user.id }),
          base44.entities.MenteeProfile.list(),
          base44.entities.User.list()
        ]);

        if (recruiterProfiles.length > 0) {
          setProfile(recruiterProfiles[0]);
          setIsSaved(recruiterProfiles[0].saved_candidates?.includes(candidateId));
        }

        const menteeProfile = menteeProfiles.find(mp => mp.id === candidateId);
        if (!menteeProfile) {
          navigate(createPageUrl('RecruiterSearch'));
          return;
        }

        const candidateUser = users.find(u => u.id === menteeProfile.user_id);

        setCandidate({
          ...menteeProfile,
          name: candidateUser?.full_name || 'Candidate',
          email: candidateUser?.email,
          job_search_status: menteeProfile.availability_status === 'available' ? 'actively_looking' : 
                            menteeProfile.availability_status === 'busy' ? 'open_to_offers' : 'not_looking',
        });

      } catch (error) {
        console.error('Error loading candidate:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [navigate]);

  const handleToggleSave = async () => {
    if (!profile || !candidate) return;
    
    const newSaved = isSaved
      ? (profile.saved_candidates || []).filter(id => id !== candidate.id)
      : [...(profile.saved_candidates || []), candidate.id];
    
    setIsSaved(!isSaved);
    await base44.entities.RecruiterProfile.update(profile.id, { saved_candidates: newSaved });
  };

  const handleSendMessage = async (message) => {
    await base44.entities.RecruiterMessage.create({
      recruiter_id: profile.id,
      candidate_id: candidate.user_id,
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

  if (!candidate) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p>Candidate not found</p>
      </div>
    );
  }

  const status = statusConfig[candidate.job_search_status] || statusConfig.not_looking;

  return (
    <div className="min-h-screen bg-gray-50">
      <RecruiterNav currentPage="RecruiterSearch" profile={profile} />

      {/* Breadcrumb */}
      <div className="max-w-[1200px] mx-auto px-6 py-4">
        <Link to={createPageUrl('RecruiterSearch')} className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" />
          Back to Search Results
        </Link>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 pb-12">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-gray-200 p-6"
            >
              <div className="flex flex-col md:flex-row gap-6">
                {/* Photo & Basic Info */}
                <div className="flex-shrink-0">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-gray-100">
                    {candidate.profile_photo ? (
                      <img src={candidate.profile_photo} alt={candidate.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                        <span className="text-4xl font-bold text-blue-600">{candidate.name?.charAt(0)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-2xl font-bold text-gray-900">{candidate.name}</h1>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
                          <span className={`inline-block w-2 h-2 rounded-full ${status.dot} mr-1.5`} />
                          {status.label}
                        </span>
                      </div>
                      <p className="text-lg text-gray-600 mb-1">{candidate.current_role || 'Professional'}</p>
                      {candidate.current_company && (
                        <p className="text-gray-500">at {candidate.current_company}</p>
                      )}
                      {candidate.location && (
                        <p className="text-sm text-gray-400 flex items-center gap-1 mt-2">
                          <MapPin className="w-4 h-4" /> {candidate.location}
                        </p>
                      )}
                    </div>
                    {candidate.linkedin_url && (
                      <a href={candidate.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700">
                        <Linkedin className="w-6 h-6" />
                      </a>
                    )}
                  </div>

                  {/* Quick Stats */}
                  <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Briefcase className="w-4 h-4 text-gray-400" />
                      {candidate.years_experience || '3-5'} years experience
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Star className="w-4 h-4 text-amber-400" />
                      4.9 rating
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4 text-gray-400" />
                      12 sessions completed
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* About */}
            {candidate.bio && (
              <Section title="About" icon={null}>
                <p className="text-gray-600 leading-relaxed">{candidate.bio}</p>
              </Section>
            )}

            {/* Career Goals */}
            <Section title="What They're Looking For" icon={Target}>
              <div className="space-y-3">
                {candidate.target_roles?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Target Roles</p>
                    <div className="flex flex-wrap gap-2">
                      {candidate.target_roles.map((role, i) => (
                        <span key={i} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">{role}</span>
                      ))}
                    </div>
                  </div>
                )}
                {candidate.target_companies?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Target Companies</p>
                    <div className="flex flex-wrap gap-2">
                      {candidate.target_companies.map((company, i) => (
                        <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">{company}</span>
                      ))}
                    </div>
                  </div>
                )}
                {candidate.career_goals?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Career Goals</p>
                    <div className="flex flex-wrap gap-2">
                      {candidate.career_goals.map((goal, i) => (
                        <span key={i} className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm">
                          {goalLabels[goal] || goal}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Section>

            {/* Skills */}
            <Section title="Skills & Expertise" icon={GraduationCap}>
              <div className="flex flex-wrap gap-2">
                {candidate.skills_to_develop?.map((skill, i) => (
                  <span key={i} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                    {skill}
                  </span>
                ))}
                {(!candidate.skills_to_develop || candidate.skills_to_develop.length === 0) && (
                  <p className="text-gray-500">No skills listed</p>
                )}
              </div>
            </Section>

            {/* Mentorship Activity */}
            <Section title="Mentorship Journey" icon={Calendar}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">12</p>
                  <p className="text-xs text-gray-500">Sessions Completed</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">4.9</p>
                  <p className="text-xs text-gray-500">Avg Rating</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">6</p>
                  <p className="text-xs text-gray-500">Mentors Connected</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">Jun '24</p>
                  <p className="text-xs text-gray-500">Member Since</p>
                </div>
              </div>
            </Section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-gray-200 p-6 space-y-3"
            >
              <Button
                onClick={() => setShowMessageModal(true)}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                Send Message
              </Button>
              <Button
                variant="outline"
                onClick={handleToggleSave}
                className="w-full h-12 gap-2"
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-5 h-5 text-blue-600" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-5 h-5" />
                    Save Candidate
                  </>
                )}
              </Button>
              <Button variant="outline" className="w-full h-12 gap-2">
                <Share2 className="w-5 h-5" />
                Share Profile
              </Button>
            </motion.div>

            {/* Availability Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl border border-gray-200 p-6"
            >
              <h3 className="font-semibold text-gray-900 mb-4">Availability</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Status</span>
                  <span className={`text-sm font-medium ${status.color.split(' ')[1]}`}>{status.label}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Available</span>
                  <span className="text-sm font-medium text-gray-900">In 1 month</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Notice Period</span>
                  <span className="text-sm font-medium text-gray-900">2 weeks</span>
                </div>
              </div>
            </motion.div>

            {/* Match Score */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl p-6 text-white"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-xl font-bold">95%</span>
                </div>
                <div>
                  <p className="font-semibold">Great Match</p>
                  <p className="text-sm text-blue-100">Based on your preferences</p>
                </div>
              </div>
              <p className="text-sm text-blue-100">Matches 8 of 10 criteria in your saved searches</p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Message Modal */}
      <MessageComposer
        isOpen={showMessageModal}
        onClose={() => setShowMessageModal(false)}
        candidate={candidate}
        onSend={handleSendMessage}
      />
    </div>
  );
}