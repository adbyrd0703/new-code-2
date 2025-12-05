import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Loader2, Bell, User, MessageCircle, Calendar, Users, Settings, Lightbulb, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Switch } from '@/components/ui/switch';
import { motion } from 'framer-motion';

import StatCard from '@/components/mentor-dashboard/StatCard';
import RequestItem from '@/components/mentor-dashboard/RequestItem';
import SessionItem from '@/components/mentor-dashboard/SessionItem';
import QuickActionButton from '@/components/mentor-dashboard/QuickActionButton';
import MenteeCard from '@/components/mentor-dashboard/MenteeCard';
import ActivityItem from '@/components/mentor-dashboard/ActivityItem';

export default function MentorDashboard() {
  const [user, setUser] = useState({ firstName: '', fullName: '' });
  const [mentorProfile, setMentorProfile] = useState(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [mentees, setMentees] = useState([]);
  const [stats, setStats] = useState({ activeMentees: 0, totalSessions: 0, responseRate: 95 });
  const [loading, setLoading] = useState(true);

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
        
        // If not a mentor, redirect to correct dashboard
        if (currentUser.user_type !== 'mentor') {
          window.location.href = createPageUrl(currentUser.user_type === 'recruiter' ? 'RecruiterDashboard' : 'MenteeDashboard');
          return;
        }
        setUser({ 
          firstName: currentUser.full_name?.split(' ')[0] || '', 
          fullName: currentUser.full_name || 'Mentor'
        });

        const [mentorProfiles, users, requests, sessions] = await Promise.all([
          base44.entities.MentorProfile.filter({ user_id: currentUser.id }),
          base44.entities.User.list(),
          base44.entities.SessionRequest.filter({ status: 'pending' }),
          base44.entities.Session.list()
        ]);

        if (mentorProfiles.length > 0) {
          setMentorProfile(mentorProfiles[0]);
          setIsAvailable(mentorProfiles[0].availability_status === 'available');
        }

        const userMap = {};
        users.forEach(u => { userMap[u.id] = u; });

        // Filter requests where the mentor is the current user (by user_id, not profile id)
        const myRequests = requests.filter(r => 
          r.mentor_id === currentUser.id
        ).map(r => ({
          ...r,
          menteeName: userMap[r.mentee_id]?.full_name || 'Mentee',
          menteePhoto: null // Could fetch from MenteeProfile if needed
        }));
        setPendingRequests(myRequests);

        const mySessions = sessions.filter(s => 
          mentorProfiles.length > 0 && s.mentor_id === mentorProfiles[0].id
        );
        
        const confirmedSessions = mySessions.filter(s => s.status === 'confirmed').map(s => ({
          ...s,
          menteeName: userMap[s.mentee_id]?.full_name || 'Mentee'
        }));
        setUpcomingSessions(confirmedSessions);

        // Get unique mentees
        const menteeIds = [...new Set(mySessions.map(s => s.mentee_id))];
        const menteeList = menteeIds.slice(0, 4).map(id => ({
          id,
          name: userMap[id]?.full_name || 'Mentee',
          photo: null
        }));
        setMentees(menteeList);

        setStats({
          activeMentees: menteeIds.length,
          totalSessions: mySessions.filter(s => s.status === 'completed').length,
          upcomingCount: confirmedSessions.length,
          responseRate: 95
        });

      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleAvailabilityChange = async (checked) => {
    setIsAvailable(checked);
    if (mentorProfile) {
      await base44.entities.MentorProfile.update(mentorProfile.id, {
        availability_status: checked ? 'available' : 'busy'
      });
    }
  };

  const handleAcceptRequest = async (request) => {
    try {
      // Update request status
      await base44.entities.SessionRequest.update(request.id, { 
        status: 'accepted',
        responded_at: new Date().toISOString()
      });

      // Create a session from the request
      await base44.entities.Session.create({
        mentor_id: mentorProfile.id,
        mentee_id: request.mentee_id,
        scheduled_date: request.requested_datetime ? format(new Date(request.requested_datetime), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
        scheduled_time: request.requested_datetime ? format(new Date(request.requested_datetime), 'HH:mm') : '10:00',
        duration: request.session_type?.includes('15') ? 15 : request.session_type?.includes('45') ? 45 : 30,
        status: 'confirmed',
        topic: request.mentee_message?.slice(0, 100) || 'Mentorship Session',
        notes: request.mentee_questions || ''
      });

      // Notify mentee
      await base44.entities.Notification.create({
        user_id: request.mentee_id,
        notification_type: 'request_accepted',
        title: 'Session Request Accepted!',
        message: `${user.fullName} accepted your session request`,
        related_id: request.id,
        action_url: createPageUrl('MenteeDashboard'),
        is_read: false,
        is_sent: false
      });

      // Send email to mentee
      const menteeUsers = await base44.entities.User.filter({ id: request.mentee_id });
      if (menteeUsers.length > 0) {
        await base44.integrations.Core.SendEmail({
          to: menteeUsers[0].email,
          subject: `✓ ${user.fullName} accepted your session request!`,
          body: `
Great news!

${user.fullName} has accepted your mentorship session request.

SESSION DETAILS:
Type: ${request.session_type}
Date: ${request.requested_datetime ? format(new Date(request.requested_datetime), 'EEEE, MMMM d, yyyy') : 'To be confirmed'}

Next steps:
- Check your dashboard for session details
- Prepare any questions or topics you'd like to discuss
- Be ready 5 minutes before the session starts

Looking forward to your session!

Best regards,
Cheetah Team
          `
        });
      }

      setPendingRequests(prev => prev.filter(r => r.id !== request.id));
    } catch (error) {
      console.error('Error accepting request:', error);
    }
  };

  const handleDeclineRequest = async (request, reason = '') => {
    try {
      await base44.entities.SessionRequest.update(request.id, { 
        status: 'declined',
        responded_at: new Date().toISOString(),
        decline_reason: reason
      });

      // Notify mentee
      await base44.entities.Notification.create({
        user_id: request.mentee_id,
        notification_type: 'request_declined',
        title: 'Session Request Update',
        message: `${user.fullName} is unable to accept your request at this time`,
        related_id: request.id,
        action_url: createPageUrl('SearchMentors'),
        is_read: false,
        is_sent: false
      });

      // Send email to mentee
      const menteeUsers = await base44.entities.User.filter({ id: request.mentee_id });
      if (menteeUsers.length > 0) {
        await base44.integrations.Core.SendEmail({
          to: menteeUsers[0].email,
          subject: 'Session request update',
          body: `
Hi there,

${user.fullName} is unable to accept your session request at this time.

${reason ? `Reason: ${reason}\n` : ''}
Don't worry! There are many other great mentors available who can help you.

Browse our mentor directory to find someone who matches your needs.

Best regards,
Cheetah Team
          `
        });
      }

      setPendingRequests(prev => prev.filter(r => r.id !== request.id));
    } catch (error) {
      console.error('Error declining request:', error);
    }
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#111827]">
                Welcome back, {user.firstName}!
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">
                Here's what's happening with your mentees
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 bg-[#F9FAFB] rounded-xl px-4 py-2">
                <div className={`w-2.5 h-2.5 rounded-full ${isAvailable ? 'bg-[#10B981]' : 'bg-[#9CA3AF]'}`} />
                <span className="text-sm text-[#4B5563]">
                  {isAvailable ? 'Available' : 'Busy'}
                </span>
                <Switch checked={isAvailable} onCheckedChange={handleAvailabilityChange} />
              </div>
              <Link to={createPageUrl('Settings')} className="relative">
                <div className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center hover:bg-[#E5E7EB] transition-colors">
                  <Bell className="w-5 h-5 text-[#6B7280]" />
                </div>
                {pendingRequests.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#EF4444] text-white text-xs rounded-full flex items-center justify-center">
                    {pendingRequests.length}
                  </span>
                )}
              </Link>
              <Link to={createPageUrl('MentorProfile')}>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center">
                  <span className="text-white font-semibold">{user.firstName?.charAt(0)}</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-8">
        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard 
            value={stats.activeMentees} 
            label="Active Mentees" 
            trend={stats.activeMentees > 0 ? `↑ ${Math.min(stats.activeMentees, 2)} this month` : null}
            color="primary" 
          />
          <StatCard 
            value={stats.upcomingCount} 
            label="Upcoming Sessions" 
            detail={upcomingSessions[0] ? `Next: ${upcomingSessions[0].scheduled_date}` : 'None scheduled'}
            color="blue" 
          />
          <StatCard 
            value={stats.totalSessions} 
            label="Total Sessions" 
            detail="Completed sessions"
            color="purple" 
          />
          <StatCard 
            value={`${stats.responseRate}%`} 
            label="Response Rate" 
            detail="Great job! ⭐"
            color="green" 
          />
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left Column - 60% */}
          <div className="lg:col-span-3 space-y-6">
            {/* Pending Requests - Prominent Section */}
            {pendingRequests.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#FFFBEB] border-2 border-[#F59E0B] rounded-2xl p-4 mb-6"
              >
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-5 h-5 text-[#F59E0B]" />
                  <span className="font-semibold text-[#92400E]">
                    {pendingRequests.length} pending request{pendingRequests.length > 1 ? 's' : ''} awaiting response
                  </span>
                </div>
                <p className="text-sm text-[#78350F]">
                  Respond within 24-48 hours to maintain your response rate
                </p>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
                <h2 className="text-lg font-semibold text-[#111827]">Mentorship Requests</h2>
                {pendingRequests.length > 0 && (
                  <span className="px-3 py-1 bg-[#FEF3C7] text-[#D97706] text-sm font-medium rounded-full">
                    {pendingRequests.length} pending
                  </span>
                )}
              </div>
              
              {pendingRequests.length === 0 ? (
                <div className="text-center py-12 px-6">
                  <div className="w-16 h-16 rounded-full bg-[#F3F4F6] flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-[#9CA3AF]" />
                  </div>
                  <p className="text-[#6B7280] mb-2">No pending requests</p>
                  <p className="text-sm text-[#9CA3AF]">Your profile is visible to mentees looking for guidance</p>
                </div>
              ) : (
                <div>
                  {pendingRequests.slice(0, 3).map(request => (
                    <RequestItem 
                      key={request.id} 
                      request={request}
                      onAccept={handleAcceptRequest}
                      onDecline={handleDeclineRequest}
                    />
                  ))}
                </div>
              )}
            </motion.div>

            {/* Upcoming Sessions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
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
                  <p className="text-sm text-[#9CA3AF]">Check your mentorship requests to get started</p>
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {upcomingSessions.slice(0, 4).map(session => (
                    <SessionItem key={session.id} session={session} />
                  ))}
                </div>
              )}
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
                <h2 className="text-lg font-semibold text-[#111827]">Recent Activity</h2>
              </div>
              <div className="px-6 py-4">
                {upcomingSessions.length === 0 && pendingRequests.length === 0 ? (
                  <p className="text-center text-[#9CA3AF] py-6">No recent activity</p>
                ) : (
                  <>
                    {pendingRequests.slice(0, 2).map(r => (
                      <ActivityItem 
                        key={r.id}
                        type="request"
                        text={`${r.menteeName} sent you a mentorship request`}
                        time="Recently"
                        action="View"
                      />
                    ))}
                    {upcomingSessions.slice(0, 2).map(s => (
                      <ActivityItem 
                        key={s.id}
                        type="session"
                        text={`Session scheduled with ${s.menteeName}`}
                        time={s.scheduled_date}
                      />
                    ))}
                  </>
                )}
              </div>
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
                <QuickActionButton to="MentorProfile" icon={User} label="View My Profile" />
                <QuickActionButton to="Messages" icon={MessageCircle} label="Check Messages" badge={0} />
                <QuickActionButton to="Settings" icon={Settings} label="Update Availability" />
                <QuickActionButton to="MyCalendar" icon={Calendar} label="View Calendar" />
              </div>
            </motion.div>

            {/* Your Mentees */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-sm p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#111827]">Your Mentees</h2>
                {mentees.length > 4 && (
                  <button className="text-sm text-[#F59E0B] font-medium hover:underline">
                    View All →
                  </button>
                )}
              </div>
              
              {mentees.length === 0 ? (
                <p className="text-center text-[#9CA3AF] py-6">No mentees yet</p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {mentees.map(mentee => (
                    <MenteeCard key={mentee.id} mentee={mentee} />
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
              <h2 className="text-lg font-semibold text-[#111827] mb-4">Mentorship Tips</h2>
              <div className="bg-[#FFFBEB] rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FEF3C7] flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="w-4 h-4 text-[#F59E0B]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#92400E] mb-1">💡 Tip of the Day</p>
                    <p className="text-sm text-[#78350F]">
                      Start each session by asking your mentee about their wins since you last spoke. It builds confidence and rapport.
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