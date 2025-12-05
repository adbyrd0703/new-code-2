import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Building2, Users, GraduationCap, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react';

const roles = [
  {
    id: 'mentee',
    title: 'Mentee',
    icon: GraduationCap,
    description: 'Learn from experienced professionals and accelerate your career',
    benefits: [
      'Connect with industry experts',
      'Get personalized career advice',
      'Be discovered by recruiters'
    ],
    gradient: 'from-[#F59E0B] to-[#D97706]',
    hoverBorder: 'hover:border-[#F59E0B]',
  },
  {
    id: 'mentor',
    title: 'Mentor',
    icon: Users,
    description: 'Share your expertise and guide the next generation of professionals',
    benefits: [
      'Make an impact on careers',
      'Build your personal brand',
      'Flexible time commitment'
    ],
    gradient: 'from-[#EA580C] to-[#C2410C]',
    hoverBorder: 'hover:border-[#EA580C]',
  },
  {
    id: 'recruiter',
    title: 'Recruiter',
    icon: Building2,
    description: 'Find pre-vetted, motivated talent for your open positions',
    benefits: [
      'Access growth-minded candidates',
      'Pre-qualified talent pool',
      'Direct messaging included'
    ],
    gradient: 'from-blue-600 to-indigo-600',
    hoverBorder: 'hover:border-blue-600',
  }
];

export default function GetStarted() {
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Check if already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          // Already logged in - redirect to ChooseRole
          window.location.href = createPageUrl('ChooseRole');
          return;
        }
      } catch {
        // Not logged in - continue showing page
      }
      setCheckingAuth(false);
    };
    checkAuth();
  }, []);

  const handleRoleClick = (roleId) => {
    if (roleId === 'recruiter') {
      // Recruiters go to special landing page
      window.location.href = createPageUrl('RecruitersLanding');
    } else {
      // For mentee/mentor, redirect to login first
      // After login, they'll go to ChooseRole
      base44.auth.redirectToLogin(createPageUrl('ChooseRole'));
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#F59E0B] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      {/* Header */}
      <header className="py-6 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to={createPageUrl('Welcome')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🐆</span>
            <span className="font-bold text-xl text-gray-900">Cheetah</span>
          </div>
          <button 
            onClick={() => base44.auth.redirectToLogin(createPageUrl('ChooseRole'))}
            className="text-[#F59E0B] font-medium hover:underline"
          >
            Sign in
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[1200px]">
          {/* Title */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-[#111827] mb-3">
              Welcome! Let's Get Started
            </h1>
            <p className="text-lg text-[#6B7280]">
              Choose your path to continue
            </p>
          </motion.div>

          {/* Role Cards */}
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {roles.map((role, i) => (
              <motion.div
                key={role.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                onClick={() => handleRoleClick(role.id)}
                className={`group bg-white border-2 border-[#E5E7EB] rounded-2xl p-8 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${role.hoverBorder}`}
              >
                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${role.gradient} flex items-center justify-center mb-6`}>
                  <role.icon className="w-7 h-7 text-white" />
                </div>

                {/* Title */}
                <h2 className="text-2xl font-bold text-[#111827] mb-3">
                  {role.title}
                </h2>

                {/* Description */}
                <p className="text-[#6B7280] mb-6 leading-relaxed">
                  {role.description}
                </p>

                {/* Benefits */}
                <ul className="space-y-2 mb-6">
                  {role.benefits.map((benefit, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-[#4B5563]">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      {benefit}
                    </li>
                  ))}
                </ul>

                {/* Button */}
                <button className={`w-full h-12 bg-gradient-to-r ${role.gradient} text-white font-semibold rounded-lg transition-all duration-200 hover:opacity-90`}>
                  I'm a {role.title}
                </button>
              </motion.div>
            ))}
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-center mt-10"
          >
            <p className="text-sm text-[#9CA3AF]">
              By continuing, you agree to our{' '}
              <a href="#" className="text-[#6B7280] hover:underline">Terms of Service</a>
              {' '}and{' '}
              <a href="#" className="text-[#6B7280] hover:underline">Privacy Policy</a>
            </p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}