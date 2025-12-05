import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Share2, Eye, Clock, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';

import MentorHero from '@/components/mentor/MentorHero';
import AvailabilityBanner from '@/components/mentor/AvailabilityBanner';
import MentorActionButtons from '@/components/mentor/MentorActionButtons';
import MentorAbout from '@/components/mentor/MentorAbout';
import MentorExpertise from '@/components/mentor/MentorExpertise';
import MentorSessions from '@/components/mentor/MentorSessions';
import MentorExperience from '@/components/mentor/MentorExperience';
import MentorReviews from '@/components/mentor/MentorReviews';
import MentorCompanyCard from '@/components/mentor/MentorCompanyCard';
import StickyCTA from '@/components/mentor/StickyCTA';

export default function MentorDetail() {
  const navigate = useNavigate();
  const [showStickyCTA, setShowStickyCTA] = useState(false);
  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMentor = async () => {
      try {
        // Check if user is authenticated
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) {
          base44.auth.redirectToLogin(window.location.href);
          return;
        }

        const urlParams = new URLSearchParams(window.location.search);
        const mentorId = urlParams.get('id');
        
        if (!mentorId) {
          navigate(createPageUrl('SearchMentors'));
          return;
        }

        // Fetch mentor profile and user data
        const mentorProfiles = await base44.entities.MentorProfile.filter({ id: mentorId });
        
        if (mentorProfiles.length === 0) {
          navigate(createPageUrl('SearchMentors'));
          return;
        }

        const mentorProfile = mentorProfiles[0];
        const users = await base44.entities.User.filter({ id: mentorProfile.user_id });
        const user = users[0] || {};

        setMentor({
          id: mentorProfile.id,
          name: user.full_name || '',
          photo: mentorProfile.profile_photo || '',
          coverPhoto: '',
          jobTitle: mentorProfile.job_title || '',
          company: mentorProfile.company || '',
          location: mentorProfile.timezone || '',
          yearsExperience: mentorProfile.years_of_experience || '',
          totalSessions: mentorProfile.total_sessions || 0,
          rating: mentorProfile.rating || 0,
          availabilityStatus: mentorProfile.availability_status || 'available',
          bio: mentorProfile.bio || '',
          expertise: mentorProfile.expertise_areas || [],
          offeredSessions: mentorProfile.session_durations || [30],
          experience: mentorProfile.experience || [],
          linkedinUrl: mentorProfile.linkedin_url || '',
          reviews: [],
          companyInfo: {
            name: mentorProfile.company || '',
            industry: '',
            size: '',
            founded: '',
            mentorCount: 0,
            logo: '',
          },
          viewsToday: 0,
          lastActive: 'recently',
        });
      } catch (error) {
        console.error('Error loading mentor:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMentor();
  }, [navigate]);

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyCTA(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${mentor.name} - Mentor on Compass`,
          text: `Check out ${mentor.name}, ${mentor.jobTitle} at ${mentor.company}`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    }
  };

  const handleRequestSession = () => {
    navigate(createPageUrl(`RequestSession?mentorId=${mentor.id}`));
  };

  const handleToggleSave = (saved) => {
    console.log('Mentor saved:', saved);
  };

  const handleViewCompanyMentors = () => {
    navigate(createPageUrl(`SearchMentors?company=${mentor?.company}`));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#F59E0B] animate-spin" />
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <p className="text-gray-500">Mentor not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 z-30 px-4 py-3 flex items-center justify-between">
        <Link to={createPageUrl('SearchMentors')}>
          <button className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center hover:bg-black/40 transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
        </Link>
        <button 
          onClick={handleShare}
          className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center hover:bg-black/40 transition-colors"
        >
          <Share2 className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Hero Section */}
      <MentorHero mentor={mentor} />

      {/* Social Proof */}
      <div className="flex items-center justify-center gap-3 px-6 py-3 bg-gradient-to-r from-amber-50/50 to-orange-50/50">
        <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-sm border border-amber-100">
          <Eye className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-medium text-gray-700">
            {mentor.viewsToday || 12} viewed today
          </span>
        </div>
        <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-sm border border-amber-100">
          <Clock className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-medium text-gray-700">
            Active {mentor.lastActive || 'now'}
          </span>
        </div>
      </div>

      {/* Availability Banner */}
      <AvailabilityBanner
        isAvailable={mentor.availabilityStatus === 'available'}
        hoursRemaining="3"
        nextAvailableDate="Dec 15"
      />

      {/* Action Buttons */}
      <MentorActionButtons
        onRequestSession={handleRequestSession}
        onToggleSave={handleToggleSave}
      />

      {/* Main Content */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white px-6 pt-6 pb-32"
      >
        <MentorAbout bio={mentor.bio} />
        
        <MentorExpertise expertise={mentor.expertise} />
        
        <MentorSessions offeredSessions={mentor.offeredSessions} />
        
        <MentorExperience 
          experience={mentor.experience} 
          linkedinUrl={mentor.linkedinUrl} 
        />
        
        <MentorReviews 
          reviews={mentor.reviews}
          averageRating={mentor.rating}
          totalReviews={23}
        />
        
        <MentorCompanyCard 
          company={mentor.companyInfo}
          onViewCompanyMentors={handleViewCompanyMentors}
        />
      </motion.div>

      {/* Sticky CTA */}
      <StickyCTA
        mentor={mentor}
        isVisible={showStickyCTA}
        onRequestSession={handleRequestSession}
      />
    </div>
  );
}