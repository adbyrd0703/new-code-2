import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Send, Info, Loader2, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { base44 } from '@/api/base44Client';

import MentorSummaryCard from '@/components/session/MentorSummaryCard';
import SessionTypeSelector from '@/components/session/SessionTypeSelector';
import DateTimePicker from '@/components/session/DateTimePicker';
import SessionTextarea from '@/components/session/SessionTextarea';
import SessionTips from '@/components/session/SessionTips';
import MeetingPlatformSelector from '@/components/session/MeetingPlatformSelector';

export default function RequestSession() {
  const navigate = useNavigate();
  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const [sessionType, setSessionType] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [discussionTopic, setDiscussionTopic] = useState('');
  const [questions, setQuestions] = useState('');
  const [meetingPlatform, setMeetingPlatform] = useState('google_meet');
  const [agreed, setAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const sessionTypeLabels = {
    '15-min': '15-min Career Chat',
    '30-min': '30-min Mentorship Session',
    '45-min': '45-min Mock Interview'
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const mentorId = urlParams.get('mentorId');
        
        const user = await base44.auth.me();
        setCurrentUser(user);
        
        if (!mentorId) {
          navigate(createPageUrl('SearchMentors'));
          return;
        }

        // Fetch mentor profile
        const mentorProfiles = await base44.entities.MentorProfile.filter({ id: mentorId });
        if (mentorProfiles.length === 0) {
          navigate(createPageUrl('SearchMentors'));
          return;
        }

        const mentorProfile = mentorProfiles[0];
        const users = await base44.entities.User.filter({ id: mentorProfile.user_id });
        const mentorUser = users[0] || {};

        setMentor({
          id: mentorProfile.id,
          user_id: mentorProfile.user_id,
          name: mentorUser.full_name || 'Mentor',
          photo: mentorProfile.profile_photo || '',
          jobTitle: mentorProfile.job_title || '',
          company: mentorProfile.company || '',
          availabilityStatus: mentorProfile.availability_status || 'available',
          availableSessions: (mentorProfile.session_durations || [30]).map(d => `${d}-min`)
        });
      } catch (error) {
        console.error('Error loading mentor:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [navigate]);

  const isFormValid = 
    sessionType && 
    selectedDate && 
    selectedTime && 
    meetingPlatform &&
    discussionTopic.length >= 50 && 
    agreed;

  const platformLabels = {
    'google_meet': 'Google Meet',
    'zoom': 'Zoom',
    'skype': 'Skype'
  };

  const generateMeetingLink = (platform) => {
    const meetingId = Math.random().toString(36).substring(2, 12);
    switch (platform) {
      case 'google_meet':
        return `https://meet.google.com/${meetingId.slice(0,3)}-${meetingId.slice(3,7)}-${meetingId.slice(7)}`;
      case 'zoom':
        return `https://zoom.us/j/${Math.floor(Math.random() * 9000000000) + 1000000000}`;
      case 'skype':
        return `https://join.skype.com/${meetingId}`;
      default:
        return '';
    }
  };

  const getSummary = () => {
    if (!sessionType || !selectedDate || !selectedTime) return '';
    return `${sessionTypeLabels[sessionType]} • ${format(selectedDate, 'MMM d')} at ${selectedTime} via ${platformLabels[meetingPlatform]}`;
  };

  const handleSubmit = async () => {
    if (!isFormValid || !mentor || !currentUser) return;
    setIsSubmitting(true);
    
    try {
      // Combine date and time for requested_datetime
      const [hours, minutes] = selectedTime.split(':');
      const requestedDateTime = new Date(selectedDate);
      requestedDateTime.setHours(parseInt(hours, 10), parseInt(minutes, 10));

      // Generate meeting link
      const meetingLink = generateMeetingLink(meetingPlatform);

      // Create session request
      await base44.entities.SessionRequest.create({
        mentee_id: currentUser.id,
        mentor_id: mentor.user_id,
        session_type: sessionTypeLabels[sessionType],
        requested_datetime: requestedDateTime.toISOString(),
        status: 'pending',
        mentee_message: discussionTopic,
        mentee_questions: questions || '',
        meeting_platform: meetingPlatform,
        meeting_link: meetingLink,
        expires_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
      });

      // Create notification for mentor
      await base44.entities.Notification.create({
        user_id: mentor.user_id,
        notification_type: 'new_request',
        title: 'New Session Request!',
        message: `${currentUser.full_name} wants to book a ${sessionTypeLabels[sessionType]} with you`,
        related_id: mentor.id,
        action_url: createPageUrl('MentorDashboard'),
        is_read: false,
        is_sent: false
      });

      // Send email notification to mentor
      const mentorUsers = await base44.entities.User.filter({ id: mentor.user_id });
      if (mentorUsers.length > 0) {
        await base44.integrations.Core.SendEmail({
          to: mentorUsers[0].email,
          subject: `New mentorship request from ${currentUser.full_name}`,
          body: `
Hi ${mentor.name},

You have a new mentorship session request!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

FROM: ${currentUser.full_name}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WHAT THEY NEED HELP WITH:
${discussionTopic}

${questions ? `SPECIFIC QUESTIONS:\n${questions}\n` : ''}
SESSION TYPE: ${sessionTypeLabels[sessionType]}
PREFERRED TIME: ${format(requestedDateTime, 'EEEE, MMMM d')} at ${selectedTime}
MEETING PLATFORM: ${platformLabels[meetingPlatform]}
MEETING LINK: ${meetingLink}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Log in to your dashboard to accept or decline this request.

Best regards,
Cheetah Team

P.S. We recommend responding within 24-48 hours to maintain your response rate.
          `
        });
      }

      setShowSuccess(true);
      
      // Redirect after showing success
      setTimeout(() => {
        navigate(createPageUrl('MenteeDashboard'));
      }, 3000);
      
    } catch (error) {
      console.error('Error creating session request:', error);
      setIsSubmitting(false);
    }
  };

  const handleSuggestTime = () => {
    console.log('Suggest custom time');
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

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-lg">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="font-['Poppins'] text-xl font-bold text-[#2D3436] mb-2">
            Request Sent!
          </h2>
          <p className="font-['Inter'] text-[#6C757D] mb-6">
            Your session request has been sent to {mentor.name}. 
            You'll receive an email when they respond. Most mentors respond within 24-48 hours.
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => navigate(createPageUrl('MenteeDashboard'))}
              className="flex-1"
            >
              Go to Dashboard
            </Button>
            <Button
              onClick={() => navigate(createPageUrl('SearchMentors'))}
              className="flex-1 bg-[#F59E0B] hover:bg-[#D97706]"
            >
              Find More Mentors
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-32">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 z-30 bg-white border-b border-[#E9ECEF]">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to={createPageUrl('MentorDetail')}>
            <button className="w-10 h-10 rounded-full hover:bg-[#F8F9FA] flex items-center justify-center transition-colors">
              <ArrowLeft className="w-5 h-5 text-[#2D3436]" />
            </button>
          </Link>
          <div className="text-center">
            <h1 className="font-['Poppins'] text-base font-semibold text-[#2D3436]">
              Request a Session
            </h1>
            <p className="font-['Inter'] text-xs text-[#6C757D]">
              with {mentor.name}
            </p>
          </div>
          <div className="w-10" />
        </div>
        <div className="px-4 pb-3">
          <p className="font-['Inter'] text-xs text-[#6C757D] text-center">Step 1 of 2</p>
          <div className="h-1 bg-[#E9ECEF] rounded-full mt-2">
            <div className="h-full w-1/2 bg-[#F59E0B] rounded-full" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="pt-28 px-6">
        {/* Mentor Summary */}
        <MentorSummaryCard mentor={mentor} />

        {/* Session Type */}
        <SessionTypeSelector
          selected={sessionType}
          onSelect={setSessionType}
          availableTypes={mentor.availableSessions}
        />

        {/* Date & Time */}
        <DateTimePicker
          selectedDate={selectedDate}
          selectedTime={selectedTime}
          onDateSelect={setSelectedDate}
          onTimeSelect={setSelectedTime}
          onSuggestTime={handleSuggestTime}
        />

        {/* Meeting Platform */}
        <MeetingPlatformSelector
          selected={meetingPlatform}
          onSelect={setMeetingPlatform}
        />

        {/* Discussion Topic */}
        <SessionTextarea
          label={`Tell ${mentor.name} what you'd like to discuss`}
          placeholder="Example: I'm looking to transition into product management and would love guidance on developing the right skills and understanding what companies look for..."
          value={discussionTopic}
          onChange={setDiscussionTopic}
          maxLength={500}
          required
          minHeight="120px"
        />

        {/* Tips */}
        <SessionTips />

        {/* Specific Questions */}
        <SessionTextarea
          label="Any specific questions?"
          placeholder="Example: How did you break into your current role? What certifications should I prioritize? How do I negotiate salary?"
          value={questions}
          onChange={setQuestions}
          maxLength={300}
          minHeight="100px"
        />

        {/* Confirmation Checkbox */}
        <div className="bg-white rounded-xl p-4 mb-5">
          <label className="flex items-start gap-3 cursor-pointer">
            <Checkbox
              checked={agreed}
              onCheckedChange={setAgreed}
              className="mt-0.5 border-[#DFE1E6] data-[state=checked]:bg-[#F59E0B] data-[state=checked]:border-[#F59E0B]"
            />
            <span className="font-['Inter'] text-[13px] text-[#6C757D] leading-relaxed">
              I understand this is a request. {mentor.name} will review and respond within 24-48 hours.
            </span>
          </label>
        </div>

        {/* Pro Tip */}
        <div className="flex gap-3 p-4 bg-[#F59E0B]/10 border-l-4 border-[#F59E0B] rounded-r-xl mb-6">
          <Info className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
          <p className="font-['Inter'] text-[13px] text-[#2D3436] leading-relaxed">
            <span className="font-medium">Pro tip:</span> Mentors are more likely to accept specific, well-thought-out requests. Show you've done your homework!
          </p>
        </div>
      </div>

      {/* Fixed Bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E9ECEF] shadow-[0_-2px_10px_rgba(0,0,0,0.05)] px-6 py-4 z-30">
        {getSummary() && (
          <p className="font-['Inter'] text-[13px] text-[#6C757D] text-center mb-3">
            {getSummary()}
          </p>
        )}
        <Button
          onClick={handleSubmit}
          disabled={!isFormValid || isSubmitting}
          className="w-full h-[52px] rounded-xl bg-[#F59E0B] hover:bg-[#D97706] disabled:bg-[#E9ECEF] disabled:text-[#ADB5BD] font-['Poppins'] font-semibold text-base transition-all"
        >
          {isSubmitting ? 'Sending...' : 'Send Request'}
          {!isSubmitting && <Send className="w-5 h-5 ml-2" />}
        </Button>
      </div>
    </div>
  );
}