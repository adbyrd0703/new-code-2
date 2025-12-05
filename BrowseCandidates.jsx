import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, X, Filter, ChevronDown, Check, Users, Star, 
  MapPin, Briefcase, GraduationCap, Loader2, ArrowLeft 
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover, PopoverContent, PopoverTrigger,
} from '@/components/ui/popover';

const statusTabs = [
  { id: 'all', label: 'All Candidates' },
  { id: 'active', label: 'Actively Looking', color: '#10B981' },
  { id: 'open', label: 'Open to Offers', color: '#3B82F6' },
  { id: 'not_looking', label: 'Not Looking', color: '#6B7280' },
];

const skillOptions = ['Python', 'React', 'JavaScript', 'AWS', 'Product Management', 'Data Analysis', 'Leadership', 'Marketing', 'Sales', 'Design'];
const experienceLevels = [
  { value: 'entry', label: 'Entry (0-2 years)' },
  { value: 'mid', label: 'Mid (3-5 years)' },
  { value: 'senior', label: 'Senior (5-10 years)' },
  { value: 'lead', label: 'Lead (10+ years)' },
];
const sortOptions = [
  { value: 'recent', label: 'Recently Active' },
  { value: 'experience', label: 'Most Experienced' },
  { value: 'newest', label: 'Newest Members' },
];

function CandidateCard({ candidate, index }) {
  const statusColors = {
    active: { bg: 'bg-green-100', text: 'text-green-700', label: 'Actively Looking' },
    open: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Open to Offers' },
    not_looking: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Not Looking' },
  };
  const status = statusColors[candidate.status] || statusColors.open;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.3) }}
      className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all"
    >
      <div className="flex justify-end mb-2">
        <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${status.bg} ${status.text}`}>
          {status.label}
        </span>
      </div>

      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xl">
          {candidate.name?.charAt(0)}
        </div>
      </div>

      <div className="text-center mb-3">
        <h3 className="font-bold text-gray-900">{candidate.name}</h3>
        <p className="text-sm text-gray-600">{candidate.role}</p>
        <p className="text-xs text-gray-400">{candidate.company}</p>
        {candidate.location && (
          <p className="text-xs text-gray-400 flex items-center justify-center gap-1 mt-1">
            <MapPin className="w-3 h-3" /> {candidate.location}
          </p>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-1.5 mb-3">
        {candidate.skills?.slice(0, 3).map(skill => (
          <span key={skill} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[11px]">
            {skill}
          </span>
        ))}
        {candidate.skills?.length > 3 && (
          <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-[11px]">
            +{candidate.skills.length - 3}
          </span>
        )}
      </div>

      <p className="text-xs text-gray-500 text-center mb-3 line-clamp-2">
        {candidate.goals || 'Seeking new opportunities'}
      </p>

      <div className="flex items-center justify-center gap-3 text-[11px] text-gray-400 mb-4">
        <span>{candidate.experience}</span>
        <span>•</span>
        <span>{candidate.sessions || 0} sessions</span>
      </div>

      <Link to={createPageUrl(`CandidateProfile?id=${candidate.id}`)}>
        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-sm">
          View Profile
        </Button>
      </Link>
    </motion.div>
  );
}

export default function BrowseCandidates() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [filters, setFilters] = useState({ skills: [], experience: '', location: '' });
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [displayCount, setDisplayCount] = useState(24);

  useEffect(() => {
    const loadCandidates = async () => {
      try {
        const [menteeProfiles, users] = await Promise.all([
          base44.entities.MenteeProfile.list(),
          base44.entities.User.list()
        ]);

        const userMap = {};
        users.forEach(u => { userMap[u.id] = u; });

        const enriched = menteeProfiles.map(p => ({
          id: p.id,
          user_id: p.user_id,
          name: userMap[p.user_id]?.full_name || 'Candidate',
          photo: p.profile_photo,
          role: p.current_role || 'Professional',
          company: p.current_company || '',
          location: p.location || '',
          experience: p.years_experience || '3-5 years',
          status: p.availability_status === 'available' ? 'active' : p.availability_status === 'busy' ? 'open' : 'not_looking',
          skills: p.skills_to_develop || [],
          goals: p.bio || '',
          sessions: 0,
        }));

        setCandidates(enriched);
      } catch (error) {
        console.error('Error loading candidates:', error);
      } finally {
        setLoading(false);
      }
    };
    loadCandidates();
  }, []);

  const counts = useMemo(() => ({
    all: candidates.length,
    active: candidates.filter(c => c.status === 'active').length,
    open: candidates.filter(c => c.status === 'open').length,
    not_looking: candidates.filter(c => c.status === 'not_looking').length,
  }), [candidates]);

  const filteredCandidates = useMemo(() => {
    let results = [...candidates];

    if (statusTab !== 'all') {
      results = results.filter(c => c.status === statusTab);
    }

    if (searchQuery.length >= 2) {
      const q = searchQuery.toLowerCase();
      results = results.filter(c =>
        c.name?.toLowerCase().includes(q) ||
        c.role?.toLowerCase().includes(q) ||
        c.company?.toLowerCase().includes(q) ||
        c.skills?.some(s => s.toLowerCase().includes(q))
      );
    }

    if (filters.skills.length > 0) {
      results = results.filter(c =>
        c.skills?.some(s => filters.skills.some(f => s.toLowerCase().includes(f.toLowerCase())))
      );
    }

    if (filters.location) {
      results = results.filter(c => c.location?.toLowerCase().includes(filters.location.toLowerCase()));
    }

    return results;
  }, [candidates, statusTab, searchQuery, filters]);

  const displayedCandidates = filteredCandidates.slice(0, displayCount);

  const toggleSkill = (skill) => {
    setFilters(prev => ({
      ...prev,
      skills: prev.skills.includes(skill) 
        ? prev.skills.filter(s => s !== skill) 
        : [...prev.skills, skill]
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('RecruiterDashboard')}>
              <button className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Browse Talent</h1>
              <p className="text-sm text-gray-500">{filteredCandidates.length} candidates available</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-4 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search by name, skills, role, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-10 h-12 text-base rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {statusTabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setStatusTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  statusTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {tab.color && (
                  <span 
                    className="w-2 h-2 rounded-full" 
                    style={{ backgroundColor: statusTab === tab.id ? 'white' : tab.color }}
                  />
                )}
                {tab.label} ({counts[tab.id]})
              </button>
            ))}
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-3">
            <Popover>
              <PopoverTrigger asChild>
                <button className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                  filters.skills.length > 0 ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-gray-200 text-gray-600'
                }`}>
                  Skills {filters.skills.length > 0 && `(${filters.skills.length})`}
                  <ChevronDown className="w-4 h-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-3">
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {skillOptions.map(skill => (
                    <label key={skill} className="flex items-center gap-2 py-1.5 cursor-pointer">
                      <Checkbox
                        checked={filters.skills.includes(skill)}
                        onCheckedChange={() => toggleSkill(skill)}
                      />
                      <span className="text-sm text-gray-700">{skill}</span>
                    </label>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                  filters.experience ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-gray-200 text-gray-600'
                }`}>
                  Experience <ChevronDown className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setFilters(p => ({ ...p, experience: '' }))}>
                  All Levels
                </DropdownMenuItem>
                {experienceLevels.map(level => (
                  <DropdownMenuItem key={level.value} onClick={() => setFilters(p => ({ ...p, experience: level.value }))}>
                    {level.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Input
              placeholder="Location..."
              value={filters.location}
              onChange={(e) => setFilters(p => ({ ...p, location: e.target.value }))}
              className={`w-32 h-9 text-sm ${filters.location ? 'border-blue-300 bg-blue-50' : ''}`}
            />

            <div className="flex-1" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-white border border-gray-200 text-gray-600">
                  Sort: {sortOptions.find(o => o.value === sortBy)?.label}
                  <ChevronDown className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {sortOptions.map(opt => (
                  <DropdownMenuItem key={opt.value} onClick={() => setSortBy(opt.value)}>
                    {opt.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-[1400px] mx-auto px-6 py-6">
        <AnimatePresence mode="wait">
          {filteredCandidates.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 bg-white rounded-xl border border-gray-100"
            >
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">No candidates found</p>
              <p className="text-sm text-gray-400">Try adjusting your filters</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            >
              {displayedCandidates.map((candidate, index) => (
                <CandidateCard key={candidate.id} candidate={candidate} index={index} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {displayCount < filteredCandidates.length && (
          <div className="text-center py-8">
            <Button variant="outline" onClick={() => setDisplayCount(prev => prev + 24)}>
              Load More ({filteredCandidates.length - displayCount} remaining)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}