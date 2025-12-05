import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  Users, UserCheck, TrendingUp, FileText, MessageCircle, Filter, 
  CheckCircle, ArrowRight, Building2, Star, Clock, Zap, Rocket, Gift
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const valueProps = [
  { icon: TrendingUp, title: 'Growth-Minded Professionals', desc: 'Connect with candidates actively investing in their careers through mentorship' },
  { icon: UserCheck, title: 'Pre-Qualified Talent Pool', desc: 'Every member is verified and demonstrably career-focused' },
  { icon: Users, title: 'Passive Candidate Pipeline', desc: 'Reach professionals before they hit the job boards' },
  { icon: FileText, title: 'Detailed Profiles', desc: 'See skills, goals, experience, and career trajectory' },
  { icon: MessageCircle, title: 'Direct Messaging', desc: 'Connect directly with candidates who match your criteria' },
  { icon: Filter, title: 'Advanced Filters', desc: 'Find exactly who you\'re looking for with powerful search' },
];

const steps = [
  { num: '1', title: 'Create Account', desc: 'Sign up with your company email in 2 minutes' },
  { num: '2', title: 'Browse Talent', desc: 'Access thousands of pre-qualified candidates' },
  { num: '3', title: 'Filter & Search', desc: 'Find candidates by skills, experience, and goals' },
  { num: '4', title: 'Message Directly', desc: 'Reach out to candidates who match your needs' },
  { num: '5', title: 'Hire Faster', desc: 'Schedule interviews and make great hires' },
];

const stats = [
  { value: '5,000+', label: 'Active Job Seekers' },
  { value: '300+', label: 'Hires Made' },
  { value: '2 weeks', label: 'Avg. Time to Hire' },
];

const founderBenefits = [
  'Free platform access forever',
  'Unlimited candidate profile views',
  'Unlimited messaging',
  'Exclusive "Founding Recruiter" badge',
  'Priority customer support',
  'Early access to new features',
  'Input on product roadmap',
  'Recognition on Founding Partners page',
];

export default function RecruitersLanding() {
  const navigate = useNavigate();

  // Check if already logged in as recruiter
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          const user = await base44.auth.me();
          if (user.user_type === 'recruiter' && user.role_selected) {
            window.location.href = createPageUrl('RecruiterDashboard');
          }
        }
      } catch {
        // Not logged in - continue showing landing page
      }
    };
    checkAuth();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🐆</span>
            <span className="font-bold text-xl text-gray-900">Cheetah</span>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium ml-2">For Recruiters</span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => base44.auth.redirectToLogin(createPageUrl('RecruiterDashboard'))}
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              Sign In
            </button>
            <Button 
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => base44.auth.redirectToLogin(createPageUrl('RecruiterSignup'))}
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Find Pre-Vetted,<br />
                <span className="text-blue-600">Motivated Talent</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl">
                Access thousands of professionals actively seeking mentorship and career growth. 
                They're invested in their futures — and ready for their next opportunity.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  className="bg-blue-600 hover:bg-blue-700 h-14 px-8 text-lg font-semibold shadow-lg shadow-blue-600/25"
                  onClick={() => base44.auth.redirectToLogin(createPageUrl('RecruiterSignup'))}
                >
                  Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-gray-300 font-medium">
                  Schedule Demo
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-6 mt-8 text-sm text-gray-500">
                <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> No credit card required</span>
                <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Free forever for founding members</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-blue-600">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-3 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-4xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-blue-100">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Recruiters Choose Cheetah</h2>
            <p className="text-xl text-gray-600">Access talent that's actively investing in their growth</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {valueProps.map((prop, i) => (
              <motion.div
                key={prop.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-xl p-6 border border-gray-100 hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center mb-4">
                  <prop.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{prop.title}</h3>
                <p className="text-gray-600 text-sm">{prop.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Start finding great candidates in minutes</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-xl p-6 border border-gray-100 w-52 text-center"
              >
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center mx-auto mb-4">
                  {step.num}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{step.title}</h3>
                <p className="text-gray-500 text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Founding Recruiter Program */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-10 border-2 border-blue-200 text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-semibold mb-6">
              <Rocket className="w-4 h-4" />
              Founding Recruiter Program
            </div>
            
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Join During Our Launch — Get Free Access Forever
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Be one of our first 100 recruiters. Lock in lifetime benefits and free access to our entire platform.
            </p>

            <div className="bg-white rounded-2xl p-8 border border-blue-100 mb-8 max-w-2xl mx-auto">
              <div className="flex items-center gap-2 justify-center mb-6">
                <Gift className="w-6 h-6 text-blue-600" />
                <h3 className="font-bold text-xl text-gray-900">Your Founding Member Benefits</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-3 text-left">
                {founderBenefits.map((benefit, i) => (
                  <div key={i} className="flex items-center gap-2 text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{benefit}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-500 italic mt-6">
                Valued at $199/month — yours free as a founding member
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-orange-600 font-medium mb-6">
              <Clock className="w-4 h-4" />
              Only 67 spots remaining | Join 33 founding recruiters already on board
            </div>

            <Button 
              size="lg" 
              className="bg-blue-600 hover:bg-blue-700 h-14 px-10 text-lg hover:scale-105 transition-transform"
              onClick={() => base44.auth.redirectToLogin(createPageUrl('RecruiterSignup'))}
            >
              Claim My Founder Access <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-3xl mx-auto text-center">
          <Star className="w-8 h-8 text-yellow-400 mx-auto mb-4" />
          <blockquote className="text-2xl text-gray-900 font-medium mb-6">
            "We hired 3 amazing engineers through Cheetah. The candidates were already motivated and growth-focused — exactly what we needed."
          </blockquote>
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gray-300" />
            <div className="text-left">
              <p className="font-semibold text-gray-900">Sarah Chen</p>
              <p className="text-gray-500 text-sm">Head of Talent, TechCorp</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-blue-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Don't Miss Your Founding Member Spot</h2>
          <p className="text-xl text-blue-100 mb-8">Join 33 recruiters already using Cheetah for free</p>
          <Button 
            size="lg" 
            className="bg-white text-blue-600 hover:bg-gray-100 h-14 px-8 text-lg"
            onClick={() => base44.auth.redirectToLogin(createPageUrl('RecruiterSignup'))}
          >
            Join as Founding Recruiter <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🐆</span>
              <span className="font-bold text-xl text-white">Cheetah</span>
              <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full font-medium ml-2">For Recruiters</span>
            </div>
            <div className="flex items-center gap-6 text-gray-400 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
            <p className="text-gray-400 text-sm">© 2025 Cheetah. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}