import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Loader2, Users, ArrowRight, Building2, GraduationCap, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ChooseRole() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) {
          // If not logged in, redirect to Welcome page
          navigate(createPageUrl('Welcome'));
          return;
        }
        
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        
        // If user already has a role and completed setup, redirect to their dashboard
        if (currentUser.role_selected && currentUser.user_type) {
          // All users go to The Savannah (Community) as the main hub
          navigate(createPageUrl('Community'));
          return;
        }
        
        // Show role selection
        setLoading(false);
      } catch {
        navigate(createPageUrl('Welcome'));
      }
    };
    checkAuth();
  }, []);

  const handleSelectRole = async (role) => {
    setSelecting(true);
    
    try {
      await base44.auth.updateMe({
        user_type: role,
        role_selected: false
      });

      if (role === 'recruiter') {
        navigate(createPageUrl('RecruiterSignup'));
      } else if (role === 'mentor') {
        navigate(createPageUrl('MentorProfileSetup'));
      } else {
        navigate(createPageUrl('MenteeProfileSetup'));
      }
    } catch (error) {
      console.error('Error selecting role:', error);
      setSelecting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#F59E0B] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <header className="py-6 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-center">
          <Link to={createPageUrl('Welcome')} className="flex items-center gap-2">
            <span className="text-2xl">🐆</span>
            <span className="font-bold text-xl text-gray-900">Cheetah</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-3xl"
        >
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-[#111827] mb-3">
              {user?.full_name ? `Welcome, ${user.full_name.split(' ')[0]}!` : 'Welcome! Let\'s Get Started'}
            </h1>
            <p className="text-lg text-[#6B7280]">
              What brings you here today?
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              onClick={() => handleSelectRole('mentee')}
              disabled={selecting}
              className="group bg-white rounded-2xl border-2 border-[#E5E7EB] hover:border-[#F59E0B] p-8 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center mb-6">
                <GraduationCap className="w-7 h-7 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-[#111827] mb-3">I'm a Mentee</h2>
              
              <p className="text-[#6B7280] mb-5 leading-relaxed">
                Learn from experienced professionals and accelerate your career
              </p>

              <ul className="space-y-2 mb-6">
                <li className="flex items-center gap-2 text-sm text-[#4B5563]">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Connect with industry experts
                </li>
                <li className="flex items-center gap-2 text-sm text-[#4B5563]">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Get personalized career advice
                </li>
                <li className="flex items-center gap-2 text-sm text-[#4B5563]">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Be discovered by recruiters
                </li>
              </ul>

              <div className="flex items-center gap-2 text-[#F59E0B] font-semibold">
                {selecting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Continue as Mentee
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </div>
            </motion.button>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              onClick={() => handleSelectRole('mentor')}
              disabled={selecting}
              className="group bg-white rounded-2xl border-2 border-[#E5E7EB] hover:border-[#EA580C] p-8 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#EA580C] to-[#C2410C] flex items-center justify-center mb-6">
                <Users className="w-7 h-7 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-[#111827] mb-3">I'm a Mentor</h2>
              
              <p className="text-[#6B7280] mb-5 leading-relaxed">
                Share your expertise and guide the next generation of professionals
              </p>

              <ul className="space-y-2 mb-6">
                <li className="flex items-center gap-2 text-sm text-[#4B5563]">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Make an impact on careers
                </li>
                <li className="flex items-center gap-2 text-sm text-[#4B5563]">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Build your personal brand
                </li>
                <li className="flex items-center gap-2 text-sm text-[#4B5563]">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Flexible time commitment
                </li>
              </ul>

              <div className="flex items-center gap-2 text-[#EA580C] font-semibold">
                {selecting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Continue as Mentor
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </div>
            </motion.button>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              onClick={() => handleSelectRole('recruiter')}
              disabled={selecting}
              className="group bg-white rounded-2xl border-2 border-[#E5E7EB] hover:border-blue-600 p-8 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mb-6">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-[#111827] mb-3">I'm a Recruiter</h2>
              
              <p className="text-[#6B7280] mb-5 leading-relaxed">
                Find pre-vetted, motivated talent for your open positions
              </p>

              <ul className="space-y-2 mb-6">
                <li className="flex items-center gap-2 text-sm text-[#4B5563]">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Access growth-minded candidates
                </li>
                <li className="flex items-center gap-2 text-sm text-[#4B5563]">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Pre-qualified talent pool
                </li>
                <li className="flex items-center gap-2 text-sm text-[#4B5563]">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Direct messaging included
                </li>
              </ul>

              <div className="flex items-center gap-2 text-blue-600 font-semibold">
                Continue as Recruiter
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.button>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-center mt-6 space-y-2"
          >
            <p className="text-sm text-[#9CA3AF]">
              You can always change this later in your settings
            </p>
            <button
              onClick={() => base44.auth.logout(createPageUrl('Welcome'))}
              className="text-sm text-[#6B7280] hover:text-[#111827] hover:underline"
            >
              Not you? Log out
            </button>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}