import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video, Play, ArrowLeft, Search, Filter, X, Heart, MessageCircle,
  MapPin, Clock, DollarSign, Briefcase, ChevronDown, Loader2, Eye,
  Building2, Bookmark, Send, ExternalLink, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';

const statusConfig = {
  actively_looking: { label: 'Actively Searching', color: 'bg-green-500', textColor: 'text-green-700', bgLight: 'bg-green-100' },
  open_to_offers: { label: 'Open to Offers', color: 'bg-blue-500', textColor: 'text-blue-700', bgLight: 'bg-blue-100' },
  not_looking: { label: 'Not Looking', color: 'bg-gray-400', textColor: 'text-gray-600', bgLight: 'bg-gray-100' },
};

function VideoCard({ candidate, onWatch, onSave, isSaved }) {
  const status = statusConfig[candidate.job_search_status] || statusConfig.open_to_offers;
  const videoCount = [candidate.video_1_url, candidate.video_2_url, candidate.video_3_url].filter(Boolean).length;
  const totalDuration = (candidate.video_1_duration || 0) + (candidate.video_2_duration || 0) + (candidate.video_3_duration || 0);
  const mins = Math.floor(totalDuration / 60);
  const secs = totalDuration % 60;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, boxShadow: '0 8px 20px rgba(0,0,0,0.12)' }}
      className="bg-white rounded-xl border border-gray-200 overflow-hidden cursor-pointer group"
    >
      {/* Video Thumbnail */}
      <div 
        className="relative aspect-video bg-gradient-to-br from-purple-600 to-blue-600 overflow-hidden"
        onClick={() => onWatch(candidate)}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
            <Play className="w-8 h-8 text-white fill-white ml-1" />
          </div>
        </div>
        
        {/* Status Badge */}
        <div className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold text-white ${status.color}`}>
          {candidate.job_search_status === 'actively_looking' && <span className="inline-block w-1.5 h-1.5 rounded-full bg-white mr-1.5 animate-pulse" />}
          {status.label}
        </div>

        {/* Video Count Badge */}
        <div className="absolute top-3 right-3 px-2 py-1 bg-black/60 rounded text-xs text-white font-medium">
          {videoCount} video{videoCount > 1 ? 's' : ''}
        </div>

        {/* Duration Badge */}
        <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 rounded text-xs text-white">
          {mins}:{secs.toString().padStart(2, '0')}
        </div>

        {/* Save Button */}
        <button
          onClick={(e) => { e.stopPropagation(); onSave(candidate); }}
          className={`absolute bottom-3 left-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
            isSaved ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Candidate Info */}
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
            {candidate.profile_photo ? (
              <img src={candidate.profile_photo} alt="" className="w-full h-full object-cover" />
            ) : (
              candidate.name?.charAt(0) || '?'
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{candidate.name}</h3>
            <p className="text-sm text-gray-600 truncate">{candidate.current_role || 'Professional'}</p>
            {candidate.current_company && (
              <p className="text-xs text-gray-400">at {candidate.current_company}</p>
            )}
          </div>
        </div>

        {/* Quick Info */}
        <div className="space-y-1.5 text-xs text-gray-600 mb-3">
          {candidate.location && (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-gray-400" />
              <span className="truncate">{candidate.location}</span>
            </div>
          )}
          {candidate.availability_start && (
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>Available: {candidate.availability_start.replace('_', ' ')}</span>
            </div>
          )}
          {candidate.salary_disclosed && candidate.salary_range_min && (
            <div className="flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-gray-400" />
              <span>${candidate.salary_range_min}k - ${candidate.salary_range_max}k</span>
            </div>
          )}
        </div>

        {/* Target Role */}
        {candidate.target_role && (
          <p className="text-xs text-gray-500 mb-3 line-clamp-1">
            🎯 Looking for: {candidate.target_role}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
          <span className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" /> {candidate.video_view_count || 0} views
          </span>
          {candidate.videos_uploaded_at && (
            <span>
              {new Date(candidate.videos_uploaded_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) 
                ? '🆕 New' 
                : ''}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            onClick={() => onWatch(candidate)}
            className="flex-1 h-9 bg-purple-600 hover:bg-purple-700 text-sm"
          >
            <Play className="w-4 h-4 mr-1.5" /> Watch
          </Button>
          <Button 
            variant="outline" 
            className="flex-1 h-9 text-sm"
            asChild
          >
            <Link to={createPageUrl(`RecruiterCandidateProfile?id=${candidate.user_id}`)}>
              View Profile
            </Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function VideoPlayerModal({ candidate, isOpen, onClose, onNext, onPrev, onSave, onMessage, isSaved }) {
  const [currentVideo, setCurrentVideo] = useState(1);
  
  if (!candidate) return null;

  const videos = [
    { num: 1, url: candidate.video_1_url, title: "Tell me about yourself", duration: candidate.video_1_duration },
    { num: 2, url: candidate.video_2_url, title: "Why are you looking?", duration: candidate.video_2_duration },
    { num: 3, url: candidate.video_3_url, title: "Your key experience", duration: candidate.video_3_duration },
  ].filter(v => v.url);

  const status = statusConfig[candidate.job_search_status] || statusConfig.open_to_offers;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl p-0 gap-0 overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          {/* Video Section */}
          <div className="flex-1 bg-black">
            {/* Video Tabs */}
            <div className="flex bg-gray-900 border-b border-gray-800">
              {videos.map((v, i) => (
                <button
                  key={v.num}
                  onClick={() => setCurrentVideo(v.num)}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                    currentVideo === v.num 
                      ? 'bg-purple-600 text-white' 
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  {i + 1}. {v.title}
                </button>
              ))}
            </div>
            
            {/* Video Player */}
            <div className="aspect-video">
              {videos.find(v => v.num === currentVideo)?.url && (
                <video
                  key={currentVideo}
                  src={videos.find(v => v.num === currentVideo)?.url}
                  controls
                  autoPlay
                  className="w-full h-full"
                />
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between px-4 py-3 bg-gray-900">
              <button
                onClick={onPrev}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" /> Previous Candidate
              </button>
              <button
                onClick={onNext}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                Next Candidate <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Candidate Info Sidebar */}
          <div className="w-full lg:w-80 bg-white p-6 overflow-y-auto max-h-[80vh]">
            {/* Profile Header */}
            <div className="flex items-start gap-4 mb-6">
              <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xl font-bold">
                {candidate.profile_photo ? (
                  <img src={candidate.profile_photo} alt="" className="w-full h-full object-cover" />
                ) : (
                  candidate.name?.charAt(0) || '?'
                )}
              </div>
              <div>
                <h2 className="font-bold text-gray-900 text-lg">{candidate.name}</h2>
                <p className="text-gray-600">{candidate.current_role}</p>
                {candidate.current_company && (
                  <p className="text-sm text-gray-400">{candidate.current_company}</p>
                )}
                {candidate.location && (
                  <p className="text-sm text-gray-400 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5" /> {candidate.location}
                  </p>
                )}
              </div>
            </div>

            {/* Status Badge */}
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium mb-4 ${status.bgLight} ${status.textColor}`}>
              <span className={`w-2 h-2 rounded-full ${status.color}`} />
              {status.label}
            </div>

            <hr className="mb-4" />

            {/* What They're Looking For */}
            <div className="mb-4">
              <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                🎯 What They're Looking For
              </h4>
              <div className="space-y-2 text-sm text-gray-600">
                {candidate.target_role && (
                  <p><span className="text-gray-400">Role:</span> {candidate.target_role}</p>
                )}
                {candidate.availability_start && (
                  <p><span className="text-gray-400">Available:</span> {candidate.availability_start.replace('_', ' ')}</p>
                )}
                {candidate.desired_employment_type?.length > 0 && (
                  <p><span className="text-gray-400">Type:</span> {candidate.desired_employment_type.map(t => t.replace('_', ' ')).join(', ')}</p>
                )}
                {candidate.salary_disclosed && candidate.salary_range_min && (
                  <p><span className="text-gray-400">Salary:</span> ${candidate.salary_range_min}k - ${candidate.salary_range_max}k</p>
                )}
              </div>
            </div>

            <hr className="mb-4" />

            {/* Experience */}
            <div className="mb-4">
              <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                💼 Experience
              </h4>
              <p className="text-sm text-gray-600">
                {candidate.years_experience ? `${candidate.years_experience} years` : 'Not specified'}
              </p>
            </div>

            {/* Skills */}
            {candidate.skills_to_develop?.length > 0 && (
              <>
                <hr className="mb-4" />
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    🔧 Skills
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skills_to_develop.slice(0, 6).map((skill, i) => (
                      <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}

            <hr className="mb-4" />

            {/* Actions */}
            <div className="space-y-2">
              <Button onClick={() => onMessage(candidate)} className="w-full h-11 bg-blue-600 hover:bg-blue-700">
                <Send className="w-4 h-4 mr-2" /> Send Message
              </Button>
              <Button 
                variant="outline" 
                onClick={() => onSave(candidate)}
                className={`w-full h-11 ${isSaved ? 'border-red-300 text-red-600' : ''}`}
              >
                <Heart className={`w-4 h-4 mr-2 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved' : 'Save Candidate'}
              </Button>
              <Button variant="outline" className="w-full h-11" asChild>
                <Link to={createPageUrl(`RecruiterCandidateProfile?id=${candidate.user_id}`)}>
                  <ExternalLink className="w-4 h-4 mr-2" /> View Full Profile
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function RecruiterVideos() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [candidates, setCandidates] = useState([]);
  const [recruiterProfile, setRecruiterProfile] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = await base44.auth.me();
        if (user.user_type !== 'recruiter') {
          navigate(createPageUrl('MenteeDashboard'));
          return;
        }

        const [profiles, menteeProfiles, users] = await Promise.all([
          base44.entities.RecruiterProfile.filter({ user_id: user.id }),
          base44.entities.MenteeProfile.list(),
          base44.entities.User.list(),
        ]);

        if (profiles.length > 0) {
          setRecruiterProfile(profiles[0]);
        }

        // Enrich with user data and filter for those with videos
        const userMap = {};
        users.forEach(u => { userMap[u.id] = u; });

        const candidatesWithVideos = menteeProfiles
          .filter(mp => {
            // Must have at least one video and videos visible to recruiters
            const hasVideo = mp.video_1_url || mp.video_2_url || mp.video_3_url;
            const isVisible = mp.videos_visible_to_recruiters !== false;
            const notHidden = mp.job_search_status !== 'hidden_from_recruiters';
            return hasVideo && isVisible && notHidden;
          })
          .map(mp => ({
            ...mp,
            name: userMap[mp.user_id]?.full_name || 'Candidate',
            email: userMap[mp.user_id]?.email,
          }));

        setCandidates(candidatesWithVideos);
      } catch (error) {
        console.error('Error loading videos:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [navigate]);

  const filteredCandidates = useMemo(() => {
    let result = [...candidates];

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(c => c.job_search_status === statusFilter);
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(c =>
        c.name?.toLowerCase().includes(query) ||
        c.current_role?.toLowerCase().includes(query) ||
        c.target_role?.toLowerCase().includes(query)
      );
    }

    // Sort
    if (sortBy === 'recent') {
      result.sort((a, b) => new Date(b.videos_uploaded_at || 0) - new Date(a.videos_uploaded_at || 0));
    } else if (sortBy === 'views') {
      result.sort((a, b) => (b.video_view_count || 0) - (a.video_view_count || 0));
    } else if (sortBy === 'active_first') {
      result.sort((a, b) => {
        if (a.job_search_status === 'actively_looking' && b.job_search_status !== 'actively_looking') return -1;
        if (b.job_search_status === 'actively_looking' && a.job_search_status !== 'actively_looking') return 1;
        return 0;
      });
    }

    return result;
  }, [candidates, statusFilter, searchQuery, sortBy]);

  const handleWatch = (candidate) => {
    setSelectedCandidate(candidate);
    setModalOpen(true);
  };

  const handleSave = async (candidate) => {
    if (!recruiterProfile) return;
    const saved = recruiterProfile.saved_candidates || [];
    const isAlreadySaved = saved.includes(candidate.id);
    const newSaved = isAlreadySaved
      ? saved.filter(id => id !== candidate.id)
      : [...saved, candidate.id];

    await base44.entities.RecruiterProfile.update(recruiterProfile.id, { saved_candidates: newSaved });
    setRecruiterProfile({ ...recruiterProfile, saved_candidates: newSaved });
  };

  const handleMessage = (candidate) => {
    navigate(createPageUrl(`RecruiterMessages?candidate=${candidate.user_id}`));
  };

  const handleNextCandidate = () => {
    const currentIndex = filteredCandidates.findIndex(c => c.id === selectedCandidate?.id);
    if (currentIndex < filteredCandidates.length - 1) {
      setSelectedCandidate(filteredCandidates[currentIndex + 1]);
    }
  };

  const handlePrevCandidate = () => {
    const currentIndex = filteredCandidates.findIndex(c => c.id === selectedCandidate?.id);
    if (currentIndex > 0) {
      setSelectedCandidate(filteredCandidates[currentIndex - 1]);
    }
  };

  const activeCount = candidates.filter(c => c.job_search_status === 'actively_looking').length;
  const openCount = candidates.filter(c => c.job_search_status === 'open_to_offers').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Link to={createPageUrl('RecruiterDashboard')} className="text-gray-500 hover:text-gray-700">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                🎥 Candidate Video Introductions
              </h1>
              <p className="text-gray-600 text-sm">
                Watch candidate videos to pre-screen and identify the best fits before messaging
              </p>
            </div>
          </div>

          {/* Stats Banner */}
          <div className="bg-purple-50 border border-purple-100 rounded-lg p-3 mb-4">
            <p className="text-sm text-purple-800">
              💡 <span className="font-medium">{candidates.length} videos available</span> • 
              <span className="text-green-600 font-medium"> {activeCount} actively searching</span> • 
              <span className="text-blue-600"> {openCount} open to offers</span>
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, role, or skills..."
                className="pl-9"
              />
            </div>

            {/* Status Tabs */}
            <div className="flex gap-2">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('all')}
                className={statusFilter === 'all' ? 'bg-gray-900' : ''}
                size="sm"
              >
                All ({candidates.length})
              </Button>
              <Button
                variant={statusFilter === 'actively_looking' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('actively_looking')}
                className={statusFilter === 'actively_looking' ? 'bg-green-600 hover:bg-green-700' : 'border-green-300 text-green-700'}
                size="sm"
              >
                Actively Searching ({activeCount})
              </Button>
              <Button
                variant={statusFilter === 'open_to_offers' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('open_to_offers')}
                className={statusFilter === 'open_to_offers' ? 'bg-blue-600 hover:bg-blue-700' : 'border-blue-300 text-blue-700'}
                size="sm"
              >
                Open to Offers ({openCount})
              </Button>
            </div>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Recently Added</SelectItem>
                <SelectItem value="views">Most Viewed</SelectItem>
                <SelectItem value="active_first">Actively Searching First</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Results Count */}
        <p className="text-sm text-gray-600 mb-4">
          Showing <span className="font-semibold">{filteredCandidates.length}</span> candidates with video introductions
        </p>

        {/* Grid */}
        {filteredCandidates.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Video className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No videos match your filters</h3>
            <p className="text-gray-500 mb-4">Try adjusting your search criteria</p>
            <Button variant="outline" onClick={() => { setStatusFilter('all'); setSearchQuery(''); }}>
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCandidates.map((candidate) => (
              <VideoCard
                key={candidate.id}
                candidate={candidate}
                onWatch={handleWatch}
                onSave={handleSave}
                isSaved={recruiterProfile?.saved_candidates?.includes(candidate.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      <VideoPlayerModal
        candidate={selectedCandidate}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onNext={handleNextCandidate}
        onPrev={handlePrevCandidate}
        onSave={handleSave}
        onMessage={handleMessage}
        isSaved={recruiterProfile?.saved_candidates?.includes(selectedCandidate?.id)}
      />
    </div>
  );
}