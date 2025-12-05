import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, ArrowLeft, Settings, Share2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

import MenteeHeroSection from '@/components/mentee-profile/MenteeHeroSection';
import MenteeAboutSection from '@/components/mentee-profile/MenteeAboutSection';
import MenteeGoalsSection from '@/components/mentee-profile/MenteeGoalsSection';
import MenteeProfileSidebar from '@/components/mentee-profile/MenteeProfileSidebar';

const defaultProfile = {
  name: '',
  email: '',
  photo: '',
  coverPhoto: '',
  currentRole: '',
  currentCompany: '',
  location: '',
  bio: '',
  industry: '',
  yearsExperience: '',
  careerGoals: [],
  targetCompanies: [],
  targetRoles: [],
  skillsToDevelop: [],
  preferredSessionLengths: ['30-min'],
  jobSearchStatus: 'open_to_offers',
  memberSince: new Date().toISOString(),
  stats: { sessionsCompleted: 0, mentorsConnected: 0 }
};

export default function MenteeProfile() {
  const { toast } = useToast();
  const [profile, setProfile] = useState(defaultProfile);
  const [editedProfile, setEditedProfile] = useState(defaultProfile);
  const [menteeProfileId, setMenteeProfileId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const user = await base44.auth.me();
        const profiles = await base44.entities.MenteeProfile.filter({ user_id: user.id });
        
        const baseProfile = {
          ...defaultProfile,
          name: user.full_name || '',
          email: user.email || '',
        };

        if (profiles.length > 0) {
          const p = profiles[0];
          setMenteeProfileId(p.id);
          const merged = {
            ...baseProfile,
            photo: p.profile_photo || '',
            coverPhoto: p.cover_photo || '',
            currentRole: p.current_role || '',
            currentCompany: p.current_company || '',
            location: p.location || '',
            bio: p.bio || '',
            industry: p.industry || '',
            yearsExperience: p.years_experience || '',
            careerGoals: p.career_goals || [],
            targetCompanies: p.target_companies || [],
            targetRoles: p.target_roles || [],
            skillsToDevelop: p.skills_to_develop || [],
            preferredSessionLengths: p.preferred_session_lengths || ['30-min'],
            jobSearchStatus: p.job_search_status || 'open_to_offers',
            memberSince: p.created_date || new Date().toISOString(),
          };
          setProfile(merged);
          setEditedProfile(merged);
        } else {
          setProfile(baseProfile);
          setEditedProfile(baseProfile);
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
      const updateData = {
        profile_photo: editedProfile.photo,
        cover_photo: editedProfile.coverPhoto,
        current_role: editedProfile.currentRole,
        current_company: editedProfile.currentCompany,
        location: editedProfile.location,
        industry: editedProfile.industry,
        years_experience: editedProfile.yearsExperience,
        bio: editedProfile.bio,
        career_goals: editedProfile.careerGoals,
        target_companies: editedProfile.targetCompanies,
        target_roles: editedProfile.targetRoles,
        skills_to_develop: editedProfile.skillsToDevelop,
        job_search_status: editedProfile.jobSearchStatus,
      };

      if (menteeProfileId) {
        await base44.entities.MenteeProfile.update(menteeProfileId, updateData);
      } else {
        const user = await base44.auth.me();
        const newProfile = await base44.entities.MenteeProfile.create({
          user_id: user.id,
          ...updateData
        });
        setMenteeProfileId(newProfile.id);
      }
      
      setProfile(editedProfile);
      setIsEditing(false);
      toast({ title: "Profile updated successfully!", duration: 3000, className: "auto-dismiss" });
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
          title: `${profile.name} - Mentee on Cheetah`,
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
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Fixed Header Actions */}
      <div className="fixed top-0 left-0 right-0 z-40 px-4 py-3 flex items-center justify-between bg-gradient-to-b from-black/30 to-transparent">
        <Link to={createPageUrl('MenteeDashboard')}>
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

      {/* Hero Section */}
      <MenteeHeroSection 
        profile={currentProfile} 
        isEditing={isEditing}
        onUpdateField={updateField}
      />

      {/* Main Content - Two Column Layout */}
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column - Main Content (70%) */}
          <div className="flex-1 space-y-8">
            {/* About Section */}
            <MenteeAboutSection
              bio={currentProfile.bio}
              isEditing={isEditing}
              onUpdateBio={(value) => updateField('bio', value)}
            />

            {/* Goals Section */}
            <MenteeGoalsSection
              careerGoals={currentProfile.careerGoals}
              targetCompanies={currentProfile.targetCompanies}
              targetRoles={currentProfile.targetRoles}
              skillsToDevelop={currentProfile.skillsToDevelop}
            />
          </div>

          {/* Right Column - Sidebar (30%) */}
          <div className="lg:w-[320px] flex-shrink-0">
            <MenteeProfileSidebar 
              profile={currentProfile} 
              isEditing={isEditing}
              onUpdateField={updateField}
            />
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
                className="flex-1 h-12 rounded-xl bg-amber-500 hover:bg-amber-600"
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