import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { ArrowRight, Users, Target, Star, TrendingUp, GraduationCap, Briefcase, Video, Zap, CheckCircle, MessageCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

const stats = [
  { value: '5,847', label: 'Active Professionals' },
  { value: '1,847', label: 'Actively Job Searching' },
  { value: '1,200+', label: 'Expert Mentors' },
  { value: '100', label: 'Founding Recruiters' },
];

const benefits = [
  { 
    icon: Users, 
    title: 'Expert Mentors', 
    desc: 'Connect with professionals from top companies who guide your career path'
  },
  { 
    icon: Target, 
    title: 'Get Discovered', 
    desc: 'Recruiters actively search for motivated talent investing in their growth'
  },
  { 
    icon: TrendingUp, 
    title: 'Accelerate Growth', 
    desc: 'Personalized sessions help you develop skills and land your dream role'
  },
];

const steps = [
  { num: '1', title: 'Create Profile', desc: 'Sign up and tell us about your goals' },
  { num: '2', title: 'Find Mentors', desc: 'Browse and connect with industry experts' },
  { num: '3', title: 'Get Hired', desc: 'Recruiters discover and reach out to you' },
];

const testimonials = [
  {
    name: "Sarah M.",
    role: "Product Manager at Google",
    text: "My mentor helped me land my dream job. The guidance was invaluable!",
    rating: 5
  },
  {
    name: "James K.",
    role: "Software Engineer at Meta",
    text: "Switched careers successfully thanks to amazing mentorship.",
    rating: 5
  },
  {
    name: "Emily R.",
    role: "UX Designer at Airbnb",
    text: "The personalized advice exceeded my expectations. Highly recommend!",
    rating: 5
  }
];

export default function Welcome() {
  // Simple handler: always trigger login, after login user goes to ChooseRole
  const handleGetStarted = () => {
    base44.auth.redirectToLogin(createPageUrl('ChooseRole'));
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🐆</span>
            <span className="font-bold text-xl text-gray-900">Cheetah</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#benefits" className="text-gray-600 hover:text-gray-900 font-medium">
              For Mentees
            </a>
            <a href="#benefits" className="text-gray-600 hover:text-gray-900 font-medium">
              For Mentors
            </a>
            <Link to={createPageUrl('RecruitersLanding')} className="text-gray-600 hover:text-gray-900 font-medium">
              For Recruiters
            </Link>
            <Link to={createPageUrl('About')} className="text-gray-600 hover:text-gray-900 font-medium">
              About
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleGetStarted}
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              Sign In
            </button>
            <Button 
              className="bg-[#F59E0B] hover:bg-[#D97706] text-white"
              onClick={handleGetStarted}
            >
              Let's Run Free
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 bg-gradient-to-br from-amber-50 via-white to-orange-50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Logo */}
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] shadow-xl shadow-[#F59E0B]/20 mb-8">
                <span className="text-4xl">🐆</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Mentorship That Gets You{' '}
                <span className="text-[#F59E0B]">Hired</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-4 max-w-2xl mx-auto">
                Connect with expert mentors and get discovered by top recruiters
              </p>
              <p className="text-lg text-gray-500 mb-10">
                The only platform where mentorship meets recruiting
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button 
                  size="lg" 
                  className="bg-[#F59E0B] hover:bg-[#D97706] h-14 px-8 text-lg font-semibold shadow-lg shadow-[#F59E0B]/25"
                  onClick={handleGetStarted}
                >
                  Find a Mentor <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Link to={createPageUrl('RecruitersLanding')}>
                  <Button 
                    size="lg" 
                    variant="outline"
                    className="h-14 px-8 text-lg font-semibold border-2 border-gray-300 hover:border-[#10B981] hover:text-[#10B981]"
                  >
                    <Briefcase className="mr-2 w-5 h-5" /> Hire Top Talent
                  </Button>
                </Link>
              </div>
              <button 
                onClick={handleGetStarted}
                className="text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 mt-4 mx-auto"
              >
                Already have an account? <span className="text-[#F59E0B]">Sign In</span>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-[#F59E0B]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <p className="text-3xl md:text-4xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-amber-100 text-sm md:text-base">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Three-Sided Value Proposition */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-16">
            One Platform, Three Powerful Ways to Grow
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* For Professionals */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center p-8 rounded-2xl border border-gray-200 hover:shadow-lg transition-all"
            >
              <div className="text-6xl mb-6">🎓</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">For Professionals</h3>
              <p className="text-gray-600 mb-6">
                Get expert mentorship to accelerate your career AND get discovered by recruiters actively hiring.
              </p>
              <ul className="text-left space-y-3">
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  Free 1-on-1 mentorship sessions
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  Career guidance from industry leaders
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  Get discovered by top companies
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  Upload video introductions
                </li>
              </ul>
            </motion.div>

            {/* For Mentors */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              viewport={{ once: true }}
              className="text-center p-8 rounded-2xl border border-gray-200 hover:shadow-lg transition-all"
            >
              <div className="text-6xl mb-6">👨‍🏫</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">For Mentors</h3>
              <p className="text-gray-600 mb-6">
                Give back by guiding the next generation. Build your personal brand and expand your network.
              </p>
              <ul className="text-left space-y-3">
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  Completely free to join
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  Flexible scheduling on your terms
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  Make a lasting impact
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  Build your professional brand
                </li>
              </ul>
            </motion.div>

            {/* For Recruiters */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              viewport={{ once: true }}
              className="text-center p-8 rounded-2xl border-3 border-[#10B981] bg-gradient-to-br from-green-50 to-emerald-50 relative"
            >
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-[#10B981] to-[#059669] text-white px-4 py-1.5 rounded-full text-sm font-semibold">
                ⭐ FREE FOR FOUNDERS
              </div>
              <div className="text-6xl mb-6">💼</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">For Recruiters</h3>
              <p className="text-gray-700 mb-6">
                Access thousands of qualified candidates with video intros and mentor-validated skills.
              </p>
              <ul className="text-left space-y-3">
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <strong>5,847 active candidates</strong>
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <strong>1,847 actively searching NOW</strong>
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  Watch video introductions
                </li>
                <li className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-[#10B981] font-semibold">FREE lifetime for first 100!</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Recruiter Benefits Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block bg-gradient-to-r from-[#10B981] to-[#059669] text-white px-5 py-2 rounded-full text-sm font-semibold mb-6">
              FOR RECRUITERS & HIRING MANAGERS
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Find Your Next Great Hire in Minutes, Not Months
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Access a curated pool of motivated professionals actively seeking new opportunities, complete with video introductions.
            </p>
          </div>

          {/* Recruiter Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            <div className="bg-white p-6 rounded-xl shadow-sm text-center">
              <p className="text-4xl font-bold text-[#10B981] mb-2">1,847</p>
              <p className="text-sm font-medium text-gray-500">ACTIVELY SEARCHING</p>
              <p className="text-xs text-gray-400 mt-1">Ready to interview now</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm text-center">
              <p className="text-4xl font-bold text-blue-600 mb-2">234</p>
              <p className="text-sm font-medium text-gray-500">WITH VIDEO INTROS</p>
              <p className="text-xs text-gray-400 mt-1">Pre-screen before messaging</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm text-center">
              <p className="text-4xl font-bold text-purple-600 mb-2">89</p>
              <p className="text-sm font-medium text-gray-500">ADDED THIS WEEK</p>
              <p className="text-xs text-gray-400 mt-1">Fresh talent daily</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm text-center">
              <p className="text-4xl font-bold text-[#F59E0B] mb-2">24h</p>
              <p className="text-sm font-medium text-gray-500">AVG RESPONSE TIME</p>
              <p className="text-xs text-gray-400 mt-1">Engaged candidates</p>
            </div>
          </div>

          {/* Benefits Grid */}
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-8">Why Top Companies Choose Us</h3>
              
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center flex-shrink-0">
                  <Video className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Video Pre-Screening</h4>
                  <p className="text-gray-600 text-sm">Watch candidates answer your top questions before reaching out. Save hours on phone screens.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Active Job Seekers Only</h4>
                  <p className="text-gray-600 text-sm">Filter by "Actively Searching" to find candidates ready to interview immediately.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Mentor-Validated Skills</h4>
                  <p className="text-gray-600 text-sm">Candidates are actively developing through mentorship. See their growth trajectory.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">No Placement Fees</h4>
                  <p className="text-gray-600 text-sm">Unlike traditional recruiters, we don't charge 20-30% placement fees.</p>
                </div>
              </div>
            </div>

            {/* Mock Preview Card */}
            <div className="bg-white rounded-2xl p-8 shadow-xl">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
                <div className="bg-white/95 rounded-xl p-5 text-gray-900 mb-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                    <div>
                      <p className="font-semibold">Sarah Johnson</p>
                      <p className="text-sm text-gray-500">Senior Product Manager</p>
                    </div>
                  </div>
                  <div className="bg-gray-100 rounded-lg p-8 text-center relative mb-3">
                    <span className="text-4xl">▶️</span>
                    <span className="absolute top-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">1:23</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    Actively Searching · Available: Immediately
                  </p>
                </div>
                <p className="text-sm text-center opacity-90">
                  <strong>Preview candidate videos</strong> before reaching out
                </p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <Link to={createPageUrl('RecruiterSignup')}>
              <Button size="lg" className="bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#059669] hover:to-[#047857] h-14 px-10 text-lg font-semibold shadow-lg">
                Claim Your Free Founder Access <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <p className="text-sm text-gray-600 mt-4">
              ⭐ First 100 recruiters get lifetime free access (34 spots remaining)
            </p>
          </div>
        </div>
      </section>

      {/* Founding Recruiter Program */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-900 to-indigo-900">
        <div className="max-w-4xl mx-auto text-center text-white">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-block bg-gradient-to-r from-[#F59E0B] to-[#D97706] px-5 py-2 rounded-full text-sm font-semibold mb-6"
          >
            🔥 LIMITED TIME OFFER
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Join as a Founding Recruiter
          </h2>
          <p className="text-xl text-blue-100 mb-10">
            Be one of the first 100 recruiters and get lifetime free access to all premium features. Forever.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            <div className="bg-white/10 backdrop-blur p-5 rounded-xl">
              <p className="text-2xl mb-2">✅</p>
              <p className="font-semibold">Free Forever</p>
              <p className="text-xs text-blue-200 mt-1">No credit card required</p>
            </div>
            <div className="bg-white/10 backdrop-blur p-5 rounded-xl">
              <p className="text-2xl mb-2">🎯</p>
              <p className="font-semibold">Unlimited Access</p>
              <p className="text-xs text-blue-200 mt-1">Profiles, messages, videos</p>
            </div>
            <div className="bg-white/10 backdrop-blur p-5 rounded-xl">
              <p className="text-2xl mb-2">⭐</p>
              <p className="font-semibold">Founding Badge</p>
              <p className="text-xs text-blue-200 mt-1">Exclusive founder status</p>
            </div>
            <div className="bg-white/10 backdrop-blur p-5 rounded-xl">
              <p className="text-2xl mb-2">🚀</p>
              <p className="font-semibold">Priority Support</p>
              <p className="text-xs text-blue-200 mt-1">Direct access to our team</p>
            </div>
          </div>

          <div className="bg-white/15 border border-white/30 rounded-xl p-6 mb-10 backdrop-blur">
            <p className="text-blue-200 mb-2">Regular Price After Launch</p>
            <div className="flex items-center justify-center gap-4">
              <span className="text-3xl font-bold line-through opacity-60">$199/month</span>
              <span className="text-xl">→</span>
              <span className="text-4xl font-bold text-[#10B981]">FREE</span>
            </div>
            <p className="text-sm text-blue-200 mt-2">Save $2,388 per year. Forever.</p>
          </div>

          <div className="mb-8">
            <p className="text-5xl font-bold mb-2">34 of 100</p>
            <p className="text-lg text-blue-200">Founding spots remaining</p>
            <div className="bg-white/20 h-3 rounded-full mt-4 max-w-md mx-auto overflow-hidden">
              <div className="bg-gradient-to-r from-[#10B981] to-[#059669] h-full w-[66%] rounded-full"></div>
            </div>
          </div>

          <Link to={createPageUrl('RecruiterSignup')}>
            <Button size="lg" className="bg-white text-blue-900 hover:bg-gray-100 h-14 px-12 text-lg font-semibold shadow-xl">
              Claim Your Founder Spot Now <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <p className="text-sm text-blue-200 mt-4">
            ⏱ Offer expires when all 100 spots are filled
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose Cheetah</h2>
            <p className="text-xl text-gray-600">Career growth at full speed</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, i) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-8 border border-gray-200 hover:shadow-lg hover:border-[#F59E0B]/30 transition-all text-center"
              >
                <div className="w-14 h-14 rounded-xl bg-amber-100 flex items-center justify-center mx-auto mb-6">
                  <benefit.icon className="w-7 h-7 text-[#F59E0B]" />
                </div>
                <h3 className="font-bold text-xl text-gray-900 mb-3">{benefit.title}</h3>
                <p className="text-gray-600">{benefit.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Get started in minutes</p>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-8 border border-gray-200 w-full md:w-64 text-center relative"
              >
                <div className="w-12 h-12 rounded-full bg-[#F59E0B] text-white font-bold text-xl flex items-center justify-center mx-auto mb-4">
                  {step.num}
                </div>
                <h3 className="font-bold text-lg text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600 text-sm">{step.desc}</p>
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className="w-6 h-6 text-gray-300" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-full mb-4">
              <Star className="w-5 h-5 text-[#F59E0B] fill-[#F59E0B]" />
              <span className="font-semibold text-[#92400E]">Rated 4.9/5 by our community</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Success Stories</h2>
            <p className="text-xl text-gray-600">Hear from mentees who transformed their careers</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, i) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, j) => (
                    <Star key={j} className="w-5 h-5 text-[#F59E0B] fill-[#F59E0B]" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6">"{testimonial.text}"</p>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-gray-500 text-sm">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-gradient-to-br from-[#F59E0B] to-[#D97706]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Accelerate Your Career?
          </h2>
          <p className="text-xl text-amber-100 mb-8">
            Join thousands of professionals growing their careers with Cheetah
          </p>
          <Button 
            size="lg" 
            className="bg-white text-[#D97706] hover:bg-gray-100 h-14 px-10 text-lg font-semibold"
            onClick={handleGetStarted}
          >
            Let's Run Free <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 px-6 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🐆</span>
                <span className="font-bold text-xl text-white">Cheetah</span>
              </div>
              <p className="text-gray-400 text-sm">
                The platform where mentorship meets recruiting.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">For Professionals</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><button onClick={handleGetStarted} className="hover:text-white transition-colors">Find a Mentor</button></li>
                <li><button onClick={handleGetStarted} className="hover:text-white transition-colors">Get Hired</button></li>
                <li><button onClick={handleGetStarted} className="hover:text-white transition-colors">Sign In</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">For Recruiters</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link to={createPageUrl('RecruiterSignup')} className="hover:text-white transition-colors">Join as Founder</Link></li>
                <li><Link to={createPageUrl('RecruitersLanding')} className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link to={createPageUrl('RecruiterSignup')} className="hover:text-white transition-colors">Recruiter Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link to={createPageUrl('About')} className="hover:text-white transition-colors">About Us</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-6 text-gray-400 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
            <p className="text-gray-400 text-sm">© 2025 Cheetah. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}