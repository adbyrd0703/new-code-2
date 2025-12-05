import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { ArrowRight, Users, Video, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';

const stats = [
  { value: '5,847', label: 'PROFESSIONALS CONNECTED' },
  { value: '1,200+', label: 'EXPERT MENTORS' },
  { value: '234', label: 'VIDEO INTRODUCTIONS' },
];

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to={createPageUrl('Welcome')} className="flex items-center gap-2">
            <span className="text-2xl">🐆</span>
            <span className="font-bold text-xl text-gray-900">Cheetah</span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link to={createPageUrl('Welcome')} className="text-gray-600 hover:text-gray-900 font-medium">Home</Link>
            <Link to={createPageUrl('About')} className="text-[#F59E0B] font-medium">About</Link>
            <Link to={createPageUrl('RecruitersLanding')} className="text-gray-600 hover:text-gray-900 font-medium">For Recruiters</Link>
          </div>
          <Link to={createPageUrl('ChooseRole')}>
            <Button className="bg-[#F59E0B] hover:bg-[#D97706] text-white">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-24 px-6 bg-gradient-to-br from-indigo-600 via-purple-600 to-purple-700 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0" style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%23ffffff\" fill-opacity=\"0.05\"%3E%3Cpath d=\"M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')" }}></div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-4xl mx-auto"
        >
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            We Built This Because We Lived It
          </h1>
          <p className="text-xl md:text-2xl opacity-95">
            A broken job search system and a passion for helping others led us here.
          </p>
        </motion.div>
      </section>

      {/* Main Story Card */}
      <div className="max-w-4xl mx-auto px-6 -mt-16 relative z-20 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="bg-white rounded-3xl shadow-2xl p-8 md:p-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-10">Why Cheetah Exists</h2>
          
          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            Two years ago, I got let go. Like millions of others, I turned to LinkedIn—posting my resume, updating my profile, sending hundreds of messages to recruiters and hiring managers.
          </p>
          
          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            And then... <strong className="text-gray-900">silence.</strong>
          </p>
          
          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            Sure, some people replied. But most didn't. I'd spend hours crafting personalized messages, only to be ignored by the very recruiters who posted jobs saying they were "actively hiring." It didn't make sense.
          </p>

          <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mt-14 mb-6">The Phone Screen Hell</h3>
          
          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            When I finally did get through, it got worse. Every recruiter started with the same basic questions:
          </p>

          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 rounded-r-xl p-6 my-8">
            <p className="text-xl text-blue-800 italic leading-relaxed">
              "Tell me about yourself."<br/>
              "Why are you looking for a new role?"<br/>
              "Walk me through your experience with [skill]."
            </p>
          </div>

          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            Over. And over. And <strong className="text-gray-900">over.</strong>
          </p>
          
          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            I must have answered those questions 30 times. Same questions, different person, same 20-minute phone call that could've been avoided. It was exhausting. It was inefficient. And honestly? It felt disrespectful to everyone's time.
          </p>

          <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mt-14 mb-6">Meanwhile, My Wife Was Doing Something Different</h3>
          
          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            While I was drowning in the job search chaos, my wife was quietly mentoring friends and former colleagues. Young professionals fresh out of college would reach out—desperate for guidance, hungry for someone to decode the corporate world.
          </p>
          
          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            She'd spend hours on calls with them. Reviewing resumes. Practicing interview answers. Explaining the unwritten rules nobody teaches you in college. And it worked. People she mentored were landing jobs, getting promoted, finally breaking through.
          </p>

          <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-l-4 border-amber-500 rounded-r-xl p-6 my-8">
            <h4 className="text-xl font-semibold text-amber-800 mb-3 flex items-center gap-2">
              💡 The Insight
            </h4>
            <p className="text-lg text-amber-900 leading-relaxed">
              Whether you're a college grad trying to break in, or mid-career struggling to level up—having someone who's been there, done that, and actually gives a damn? That's invaluable. That's what changes careers.
            </p>
          </div>

          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            One day she said: <strong className="text-gray-900">"What if people could just record their answers once? And what if they had mentors to help them get ready?"</strong>
          </p>
          
          <p className="text-lg text-gray-700 mb-10 leading-relaxed">
            That's when it clicked.
          </p>

          {/* Problem vs Solution */}
          <div className="grid md:grid-cols-2 gap-6 my-12">
            <div className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
              <h4 className="text-xl font-bold text-red-700 mb-4">❌ The Old Way</h4>
              <ul className="space-y-3">
                {[
                  'Navigate your career completely alone',
                  'Send 100 messages, get 5 replies',
                  'Repeat the same phone screen 30+ times',
                  'Waste hours on basic questions',
                  'Recruiters ghost qualified candidates',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-red-800">
                    <span className="font-bold">✗</span> {item}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-emerald-100 border-2 border-green-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
              <h4 className="text-xl font-bold text-green-700 mb-4">✓ The Cheetah Way</h4>
              <ul className="space-y-3">
                {[
                  'Connect with mentors who\'ve been there',
                  'Video answers pre-screen for recruiters',
                  'Skip repetitive phone screens',
                  'Get real guidance from real professionals',
                  'Everyone saves time, everyone wins',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-green-800">
                    <span className="font-bold">✓</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mt-14 mb-6">This Is Personal</h3>
          
          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            I built Cheetah because I lived through the broken job search system and got sick of it. Fast.
          </p>
          
          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            My wife inspired it because she saw the power of mentorship firsthand—watching friends and contacts transform their careers with just a little guidance from someone who cared.
          </p>
          
          <p className="text-lg text-gray-700 mb-10 leading-relaxed">
            Together, we created something that fixes both problems. Because you deserve better than being ignored. You deserve better than repeating yourself 30 times. And you absolutely deserve guidance from someone who's been where you are and wants to help.
          </p>

          <p className="text-xl font-semibold text-gray-900 mb-10">
            Welcome to Cheetah. Let's get you where you're going, faster.
          </p>

          {/* Founder Card */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-8 flex flex-col md:flex-row items-center gap-6 border-2 border-gray-200">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold shadow-xl border-4 border-white flex-shrink-0">
              AB
            </div>
            <div className="text-center md:text-left">
              <h4 className="text-2xl font-bold text-gray-900">Anthony Byrd</h4>
              <p className="text-gray-600">Founder & CEO, Cheetah</p>
              <p className="text-gray-700 mt-2 italic">
                "My wife had the idea. I just got tired of the BS and built it." 🚀
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-transparent hover:border-blue-500"
            >
              <p className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
                {stat.value}
              </p>
              <p className="text-sm font-semibold text-gray-500 tracking-wide">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-12 text-center text-white mt-16 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]"></div>
          <div className="relative z-10">
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Skip the BS and Get Real Guidance?
            </h3>
            <p className="text-xl opacity-95 mb-8 max-w-2xl mx-auto">
              Join thousands who are navigating their careers with expert mentors and getting discovered by top companies.
            </p>
            <Link to={createPageUrl('ChooseRole')}>
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 h-14 px-10 text-lg font-semibold shadow-xl">
                Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>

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
                <li><Link to={createPageUrl('ChooseRole')} className="hover:text-white transition-colors">Find a Mentor</Link></li>
                <li><Link to={createPageUrl('ChooseRole')} className="hover:text-white transition-colors">Get Hired</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">For Recruiters</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link to={createPageUrl('RecruiterSignup')} className="hover:text-white transition-colors">Join as Founder</Link></li>
                <li><Link to={createPageUrl('RecruitersLanding')} className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link to={createPageUrl('About')} className="hover:text-white transition-colors">About Us</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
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