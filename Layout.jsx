
import React, { useState, useEffect } from 'react';
import LogoutButton from '@/components/shared/LogoutButton';
import BottomNavBar from '@/components/shared/BottomNavBar';
import { base44 } from '@/api/base44Client';

export default function Layout({ children, currentPageName }) {
  const [userType, setUserType] = useState(null);
  
  // Pages that don't show navigation (public or onboarding pages)
  const publicPages = ['Welcome', 'ChooseRole', 'MenteeSignUp', 'MentorSignUp', 'MenteeProfileSetup', 'MentorProfileSetup', 'GetStarted', 'RecruitersLanding', 'RecruiterSignup', 'Home', 'Signup'];
  const showNav = !publicPages.includes(currentPageName);

  useEffect(() => {
    const checkUserType = async () => {
      if (!showNav) return;
      try {
        const user = await base44.auth.me();
        // Use user_type from user record
        setUserType(user.user_type || 'mentee');
      } catch {
        setUserType('mentee');
      }
    };
    checkUserType();
  }, [showNav]);

  return (
    <div className="min-h-screen">
      {children}
      {showNav && <BottomNavBar currentPage={currentPageName} userType={userType} />}
      {showNav && <LogoutButton />}
    </div>
  );
}
