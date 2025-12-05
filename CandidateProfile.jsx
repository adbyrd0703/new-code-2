import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, MessageCircle, Bookmark, Linkedin, MapPin, Briefcase, 
  GraduationCap, Target, Calendar, Award, Loader2, Star, Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <h2 className="font-semibold text-gray-900 mb-4">{title}</h2>
      {children}
    </div>
  );
}

export default function CandidateProfile() {
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const loadCandidate = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        
        if (!id) {
          navigate(createPageUrl('BrowseCandidates'));
          return;
        }

        const [profile] = await base44.entities.MenteeProfile.filter({ id });
        if (profile) {
          const users = await base44.entities.User.list();
          const user = users.find(u => u.id === profile.user_id);
          
          setCandidate({
            ...profile,
            name: user?.full_name || 'Candidate',
            email: user?.email,
          });
        }
      } catch (error) {
        console.error('Error loading candidate:', error);
      } finally {
        setLoading(false);
      }
    };
    loadCandidate();
  }, [navigate]);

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
        <p className="text-gray-500">Candidate not found</p>
      </div>
    );
  }

  const statusColors = {
    available: { bg: 'bg-green-100', text: 'text-green-700', label: 'Actively Looking' },
    busy: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Open to Offers' },
    offline: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Not Looking' },
  };
  const status = statusColors[candidate.availability_status] || statusColors.busy;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Link to={createPageUrl('BrowseCandidates')} className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4" /> Back to Search
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 border border-gray-100 mb-6"
        >
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-3xl">
                {candidate.name?.charAt(0)}
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{candidate.name}</h1>
                  <p className="text-gray-600">{candidate.current_role} at {candidate.current_company}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.bg} ${status.text}`}>
                  {status.label}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
                {candidate.location && (
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {candidate.location}</span>
                )}
                <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {candidate.years_experience || '3-5'} years</span>
                {candidate.industry && (
                  <span className="flex items-center gap-1 capitalize">{candidate.industry}</span>
                )}
              </div>
              <div className="flex gap-3">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <MessageCircle className="w-4 h-4 mr-2" /> Message Candidate
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setSaved(!saved)}
                  className={saved ? 'bg-amber-50 border-amber-300 text-amber-700' : ''}
                >
                  <Bookmark className={`w-4 h-4 mr-2 ${saved ? 'fill-amber-500' : ''}`} /> 
                  {saved ? 'Saved' : 'Save'}
                </Button>
                {candidate.linkedin_url && (
                  <a href={candidate.linkedin_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline">
                      <Linkedin className="w-4 h-4" />
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* About */}
            <Section title="About">
              <p className="text-gray-600">{candidate.bio || 'No bio provided.'}</p>
            </Section>

            {/* Career Goals */}
            {candidate.career_goals?.length > 0 && (
              <Section title="Career Goals">
                <div className="flex flex-wrap gap-2">
                  {candidate.career_goals.map(goal => (
                    <span key={goal} className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm capitalize">
                      {goal.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </Section>
            )}

            {/* Skills */}
            {candidate.skills_to_develop?.length > 0 && (
              <Section title="Skills & Interests">
                <div className="flex flex-wrap gap-2">
                  {candidate.skills_to_develop.map(skill => (
                    <span key={skill} className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </Section>
            )}

            {/* Target Companies */}
            {candidate.target_companies?.length > 0 && (
              <Section title="Target Companies">
                <div className="flex flex-wrap gap-2">
                  {candidate.target_companies.map(company => (
                    <span key={company} className="px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg text-sm">
                      {company}
                    </span>
                  ))}
                </div>
              </Section>
            )}

            {/* Target Roles */}
            {candidate.target_roles?.length > 0 && (
              <Section title="Target Roles">
                <div className="flex flex-wrap gap-2">
                  {candidate.target_roles.map(role => (
                    <span key={role} className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm">
                      {role}
                    </span>
                  ))}
                </div>
              </Section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-xl p-6 border border-gray-100">
              <h2 className="font-semibold text-gray-900 mb-4">Mentorship Activity</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">0 Sessions</p>
                    <p className="text-xs text-gray-500">Completed</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                    <Star className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">New Member</p>
                    <p className="text-xs text-gray-500">Joined recently</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Active</p>
                    <p className="text-xs text-gray-500">This week</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Availability */}
            <div className="bg-white rounded-xl p-6 border border-gray-100">
              <h2 className="font-semibold text-gray-900 mb-4">Availability</h2>
              <div className="space-y-2 text-sm">
                <p className="text-gray-600">
                  <span className="font-medium">Status:</span> {status.label}
                </p>
                {candidate.preferred_session_lengths?.length > 0 && (
                  <p className="text-gray-600">
                    <span className="font-medium">Prefers:</span> {candidate.preferred_session_lengths.join(', ')}
                  </p>
                )}
                {candidate.timezone && (
                  <p className="text-gray-600">
                    <span className="font-medium">Timezone:</span> {candidate.timezone}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}