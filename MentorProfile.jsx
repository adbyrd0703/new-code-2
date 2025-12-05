import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Share2, Check, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

import PremiumHeroSection from '@/components/mentor-profile/PremiumHeroSection';
import ProfileNavTabs from '@/components/mentor-profile/ProfileNavTabs';
import AboutSection from '@/components/mentor-profile/AboutSection';
import PremiumExpertiseSection from '@/components/mentor-profile/PremiumExpertiseSection';
import PremiumExperienceSection from '@/components/mentor-profile/PremiumExperienceSection';
import SessionTopicsSection from '@/components/mentor-profile/SessionTopicsSection';
import PremiumReviewsSection from '@/components/mentor-profile/PremiumReviewsSection';
import ProfileSidebar from '@/components/mentor-profile/ProfileSidebar';
import WorkExperienceSection from '@/components/mentor-profile/WorkExperienceSection';

const defaultMentorProfile = {
  id: '',
  full_name: '',
  email: '',
  profile_photo: '',
  cover_photo: '',
  job_title: '',
  company: '',
  location: '',
  bio: '',
  why_mentor: '',
  is_available: true,
  availability_status: 'available',
  hours_available_weekly: 0,
  industries: [],
  specialties: [],
  expertise_areas: [],
  areas_of_help: [],
  session_types_offered: ['30-min'],
  experience: [],
  linkedin_url: '',
  linkedin_verified: false,
  company_supported: false,
  email_verified: false,
  is_founding_mentor: false,
  languages: [],
  bestFor: [],
  stats: {
    total_sessions: 0,
    mentees_helped: 0,
    hours_given: 0,
    rating: 0,
    response_rate: 95,
    repeat_mentees: 0,
  },
  reviews: [],
};

export default function MentorProfile() {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(defaultMentorProfile);
  const [editedProfile, setEditedProfile] = useState(defaultMentorProfile);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const user = await base44.auth.me();
        const mentorProfiles = await base44.entities.MentorProfile.filter({ user_id: user.id });
        
        const userData = {
          ...defaultMentorProfile,
          id: user.id,
          full_name: user.full_name || '',
          email: user.email || '',
          created_at: user.created_date || new Date().toISOString(),
        };
        
        if (mentorProfiles.length > 0) {
          const mentorData = mentorProfiles[0];
          const merged = {
            ...userData,
            ...mentorData,
            full_name: user.full_name || mentorData.full_name || '',
            email: user.email || '',
            expertise_areas: mentorData.expertise_areas || mentorData.specialties || [],
          };
          setProfile(merged);
          setEditedProfile(merged);
        } else {
          setProfile(userData);
          setEditedProfile(userData);
        }
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleEditToggle = () => {
    if (isEditing) {
      setEditedProfile(profile);
    }
    setIsEditing(!isEditing);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Find existing mentor profile
      const user = await base44.auth.me();
      const mentorProfiles = await base44.entities.MentorProfile.filter({ user_id: user.id });
      
      const dataToSave = {
        job_title: editedProfile.job_title,
        company: editedProfile.company,
        location: editedProfile.location,
        bio: editedProfile.bio,
        why_mentor: editedProfile.why_mentor,
        profile_photo: editedProfile.profile_photo,
        cover_photo: editedProfile.cover_photo,
        expertise_areas: editedProfile.expertise_areas,
        experience: editedProfile.experience,
        linkedin_url: editedProfile.linkedin_url,
        availability_status: editedProfile.availability_status,
      };

      if (mentorProfiles.length > 0) {
        await base44.entities.MentorProfile.update(mentorProfiles[0].id, dataToSave);
      }
      
      setProfile(editedProfile);
      setIsEditing(false);
      toast({ title: "Profile updated successfully! ✓", duration: 3000, className: "auto-dismiss" });
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({ title: "Failed to save profile", variant: "destructive", duration: 3000, className: "auto-dismiss" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const updateField = (field, value) => {
    setEditedProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile.full_name} - Mentor on Cheetah`,
          text: `Connect with ${profile.full_name}, ${profile.job_title} at ${profile.company}`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link copied to clipboard!", duration: 2000, className: "auto-dismiss" });
    }
  };

  const currentProfile = isEditing ? editedProfile : profile;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Fixed Header Actions */}
      <div className="fixed top-0 left-0 right-0 z-40 px-4 py-3 flex items-center justify-between bg-gradient-to-b from-black/30 to-transparent">
        <Link to={createPageUrl('MentorDashboard')}>
          <button className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleEditToggle}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              isEditing
                ? 'bg-red-500 text-white'
                : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30'
            }`}
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
          <button 
            onClick={handleShare}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <Share2 className="w-5 h-5 text-white" />
          </button>
          <Link to={createPageUrl('Settings')}>
            <button className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
              <Settings className="w-5 h-5 text-white" />
            </button>
          </Link>
        </div>
      </div>

      {/* Premium Hero Section */}
      <PremiumHeroSection 
        profile={currentProfile} 
        isEditing={isEditing}
        onUpdateField={updateField}
        isOwnProfile={true}
      />

      {/* Navigation Tabs */}
      <div className="mt-6">
        <ProfileNavTabs activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column - Main Content (70%) */}
          <div className="flex-1 space-y-12">
            {/* About Section */}
            <AboutSection
              bio={currentProfile.bio}
              whyMentor={currentProfile.why_mentor}
              isEditing={isEditing}
              onUpdateBio={(value) => updateField('bio', value)}
              onUpdateWhyMentor={(value) => updateField('why_mentor', value)}
            />

            {/* Expertise Section */}
            <PremiumExpertiseSection
              expertise={currentProfile.expertise_areas || currentProfile.specialties || []}
              isEditing={isEditing}
            />

            {/* Experience Section */}
            {isEditing ? (
              <WorkExperienceSection
                experience={currentProfile.experience}
                isEditing={isEditing}
                onUpdate={(value) => updateField('experience', value)}
              />
            ) : (
              <PremiumExperienceSection
                experience={currentProfile.experience}
                isEditing={isEditing}
                onAdd={() => {}}
              />
            )}

            {/* Session Topics */}
            <SessionTopicsSection topics={currentProfile.areas_of_help} />

            {/* Reviews Section */}
            <PremiumReviewsSection
              reviews={currentProfile.reviews}
              totalSessions={currentProfile.stats?.total_sessions}
              averageRating={currentProfile.stats?.rating}
            />
          </div>

          {/* Right Column - Sidebar (30%) */}
          <div className="lg:w-[320px] flex-shrink-0">
            <ProfileSidebar profile={currentProfile} isOwnProfile={true} />
          </div>
        </div>
      </div>

      {/* Fixed Save Bar (Edit Mode) */}
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4 z-50 shadow-lg"
          >
            <div className="max-w-[1200px] mx-auto flex gap-3">
              <Button
                variant="outline"
                onClick={handleCancel}
                className="flex-1 h-12 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 h-12 rounded-xl bg-blue-600 hover:bg-blue-700"
              >
                {isSaving ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    Save Changes
                  </span>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}