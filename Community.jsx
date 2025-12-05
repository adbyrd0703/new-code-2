import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  Heart, MessageCircle, Bookmark, Share2, Briefcase, Lightbulb, 
  Users, MapPin, Clock, DollarSign, Target, Loader2, Send,
  TrendingUp, Filter, ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';

import CommunityLeftSidebar from '@/components/community/CommunityLeftSidebar';
import CommunityRightSidebar from '@/components/community/CommunityRightSidebar';
import CommunityPostCard from '@/components/community/CommunityPostCard';
import CreatePostCard from '@/components/community/CreatePostCard';

export default function Community() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [posts, setPosts] = useState([]);
  const [jobFilters, setJobFilters] = useState({ location: '', salaryMin: '', experienceLevel: 'all' });

  // Mock posts data - in production this would come from an entity
  const mockPosts = [
    {
      id: 1,
      type: 'job',
      author: 'TechCorp Recruiting',
      authorRole: 'Recruiter',
      authorAvatar: null,
      postedAt: '2 hours ago',
      location: 'San Francisco, CA',
      title: 'Senior Product Manager - AI/ML',
      content: "We're looking for an experienced Product Manager to lead our AI initiatives. You'll work directly with engineering and design to shape the future of our platform.",
      salary: '$150k - $200k',
      workType: 'Hybrid',
      jobType: 'Full-time',
      experience: '5+ years exp',
      likes: 24,
      comments: 8,
      isLiked: false,
    },
    {
      id: 2,
      type: 'advice',
      author: 'Sarah Chen',
      authorRole: 'Senior PM at Google',
      authorAvatar: null,
      postedAt: '3 hours ago',
      title: '5 Things I Wish I Knew Before My First PM Interview',
      content: `After conducting 100+ PM interviews, here's what separates great candidates from good ones:

1️⃣ Show your thought process, not just the answer
2️⃣ Ask clarifying questions before diving in
3️⃣ Use real metrics and data when possible
4️⃣ Connect your answer to business impact
5️⃣ Be comfortable saying "I don't know, but here's how I'd find out"

Remember: Interviewers want to see how you think, not just what you know.`,
      likes: 156,
      comments: 34,
      isLiked: true,
    },
    {
      id: 3,
      type: 'mentor',
      author: 'Michael Torres',
      authorRole: 'Engineering Manager at Meta',
      authorAvatar: null,
      postedAt: 'Just joined',
      title: '👋 New Mentor Available: Engineering Leadership & Career Growth',
      content: `Hey everyone! I just joined as a mentor. I've been in tech for 12 years, currently leading a team of 15 engineers at Meta.

Happy to help with: Engineering career paths, leadership transitions, coding interviews, system design, or just navigating big tech.

Book a session if you're looking to level up! 🚀`,
      likes: 43,
      comments: 12,
      isLiked: false,
    },
    {
      id: 4,
      type: 'job',
      author: 'Startup XYZ',
      authorRole: 'Recruiter',
      authorAvatar: null,
      postedAt: '5 hours ago',
      location: 'Remote',
      title: 'Frontend Engineer - React/TypeScript',
      content: 'Join our early-stage startup building the future of fintech. Looking for someone passionate about clean code and great UX.',
      salary: '$120k - $160k + equity',
      workType: 'Fully Remote',
      jobType: 'Full-time',
      experience: '3+ years exp',
      likes: 67,
      comments: 15,
      isLiked: false,
    },
  ];

  useEffect(() => {
    const loadData = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) {
          window.location.href = createPageUrl('Welcome');
          return;
        }

        const currentUser = await base44.auth.me();
        setUser(currentUser);
        setUserType(currentUser.user_type);
        setPosts(mockPosts);
      } catch (error) {
        console.error('Error loading community:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleLike = (postId) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1
        };
      }
      return post;
    }));
  };

  const handleCreatePost = (newPost) => {
    const post = {
      id: Date.now(),
      type: newPost.type,
      author: user?.full_name || 'You',
      authorRole: userType === 'mentor' ? 'Mentor' : userType === 'recruiter' ? 'Recruiter' : 'Professional',
      authorAvatar: null,
      postedAt: 'Just now',
      title: newPost.title || '',
      content: newPost.content,
      likes: 0,
      comments: 0,
      isLiked: false,
      location: newPost.jobDetails?.location,
      salary: newPost.jobDetails?.salary,
      experience: newPost.jobDetails?.experience,
    };
    setPosts([post, ...posts]);
  };

  const filteredPosts = posts.filter(post => {
    // Type filter
    if (filter === 'jobs' && post.type !== 'job') return false;
    if (filter === 'advice' && post.type !== 'advice') return false;
    if (filter === 'mentors' && post.type !== 'mentor') return false;
    
    // Job-specific filters (only apply when viewing jobs)
    if (filter === 'jobs' && post.type === 'job') {
      // Location filter
      if (jobFilters.location && post.location) {
        const searchLoc = jobFilters.location.toLowerCase();
        const postLoc = post.location.toLowerCase();
        if (!postLoc.includes(searchLoc)) return false;
      }
      
      // Salary filter (parse salary string like "$150k - $200k")
      if (jobFilters.salaryMin && post.salary) {
        const salaryMatch = post.salary.match(/\$(\d+)k/);
        if (salaryMatch) {
          const minSalary = parseInt(salaryMatch[1]);
          if (minSalary < parseInt(jobFilters.salaryMin)) return false;
        }
      }
      
      // Experience level filter
      if (jobFilters.experienceLevel && jobFilters.experienceLevel !== 'all' && post.experience) {
        if (post.experience !== jobFilters.experienceLevel) return false;
      }
    }
    
    return true;
  });

  const stats = {
    activeToday: 1234,
    newJobs: posts.filter(p => p.type === 'job').length,
    advicePosts: posts.filter(p => p.type === 'advice').length,
    totalPosts: posts.length,
    jobCount: posts.filter(p => p.type === 'job').length,
    adviceCount: posts.filter(p => p.type === 'advice').length,
    mentorCount: posts.filter(p => p.type === 'mentor').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#F59E0B] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to={createPageUrl('Community')} className="flex items-center gap-2">
            <span className="text-2xl">🐆</span>
            <span className="font-bold text-xl text-gray-900">Cheetah</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8">
            <span className="text-[#F59E0B] font-semibold">
              Home
            </span>
            <Link to={createPageUrl('SearchMentors')} className="text-gray-600 hover:text-gray-900 font-medium">
              Find Mentors
            </Link>
            <Link to={createPageUrl('MyCalendar')} className="text-gray-600 hover:text-gray-900 font-medium">
              Sessions
            </Link>
            <Link to={createPageUrl('Messages')} className="text-gray-600 hover:text-gray-900 font-medium">
              Messages
            </Link>
            <Link 
              to={createPageUrl(userType === 'mentor' ? 'MentorProfile' : userType === 'recruiter' ? 'RecruiterDashboard' : 'MenteeProfile')} 
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              My Profile
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link to={createPageUrl(userType === 'mentor' ? 'MentorProfile' : 'MenteeProfile')}>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center text-white font-semibold">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar */}
          <div className="hidden lg:block lg:col-span-3">
            <CommunityLeftSidebar 
              filter={filter}
              onFilterChange={setFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
              stats={stats}
              jobFilters={jobFilters}
              onJobFiltersChange={setJobFilters}
            />
          </div>

          {/* Main Feed */}
          <div className="lg:col-span-6 space-y-6">
            {/* Mobile Filter */}
            <div className="lg:hidden flex gap-2 overflow-x-auto pb-2">
              {['all', 'jobs', 'advice', 'mentors'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                    filter === f 
                      ? 'bg-[#F59E0B] text-white' 
                      : 'bg-white text-gray-600 border border-gray-200'
                  }`}
                >
                  {f === 'all' && '📋 All'}
                  {f === 'jobs' && '💼 Jobs'}
                  {f === 'advice' && '💡 Advice'}
                  {f === 'mentors' && '👨‍🏫 Mentors'}
                </button>
              ))}
            </div>

            {/* Create Post */}
            <CreatePostCard 
              user={user} 
              userType={userType}
              onCreatePost={handleCreatePost}
            />

            {/* Posts Feed */}
            <div className="space-y-5">
              {filteredPosts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <CommunityPostCard 
                    post={post}
                    onLike={() => handleLike(post.id)}
                  />
                </motion.div>
              ))}
            </div>

            {filteredPosts.length === 0 && (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <div className="text-4xl mb-4">📭</div>
                <p className="text-gray-500">No posts found for this filter</p>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="hidden lg:block lg:col-span-3">
            <CommunityRightSidebar stats={stats} />
          </div>
        </div>
      </div>
    </div>
  );
}