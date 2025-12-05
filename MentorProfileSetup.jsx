import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Loader2, ArrowRight, ArrowLeft, CheckCircle, Building2, Briefcase, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

const industries = [
  { value: 'technology', label: 'Technology' },
  { value: 'finance', label: 'Finance' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'education', label: 'Education' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'retail', label: 'Retail' },
  { value: 'media', label: 'Media' },
  { value: 'nonprofit', label: 'Nonprofit' },
  { value: 'other', label: 'Other' },
];

const experienceOptions = [
  { value: '0-2', label: '0-2 years' },
  { value: '3-5', label: '3-5 years' },
  { value: '5-10', label: '5-10 years' },
  { value: '10-15', label: '10-15 years' },
  { value: '15-20', label: '15-20 years' },
  { value: '20+', label: '20+ years' },
];

const expertiseAreas = [
  'Career Transitions', 'Leadership', 'Technical Skills', 'Interview Prep',
  'Resume Review', 'Salary Negotiation', 'Work-Life Balance', 'Networking',
  'Personal Branding', 'Industry Insights', 'Startup Advice', 'Management'
];

export default function MentorProfileSetup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1);
  const [user, setUser] = useState(null);
  
  const [formData, setFormData] = useState({
    company: '',
    job_title: '',
    years_of_experience: '',
    industries: [],
    expertise_areas: [],
    bio: '',
    linkedin_url: '',
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) {
          // Redirect to Welcome page if not logged in
          window.location.href = createPageUrl('Welcome');
          return;
        }
        
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        
        // If already completed setup, go to The Savannah
        if (currentUser.role_selected && currentUser.user_type === 'mentor') {
          window.location.href = createPageUrl('Community');
          return;
        }
        
        setLoading(false);
      } catch {
        window.location.href = createPageUrl('Welcome');
      }
    };
    checkAuth();
  }, []);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayItem = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(v => v !== value)
        : [...prev[field], value]
    }));
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await base44.entities.MentorProfile.create({
        user_id: user.id,
        ...formData,
        onboarding_completed: true,
      });

      await base44.auth.updateMe({ role_selected: true });
      window.location.href = createPageUrl('Community');
    } catch (error) {
      console.error('Error creating profile:', error);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#EA580C] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="text-2xl">🐆</span>
            <span className="font-bold text-xl text-gray-900">Cheetah</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Set Up Your Mentor Profile</h1>
          <p className="text-gray-600">Help mentees find you by completing your profile</p>
        </div>

        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`w-3 h-3 rounded-full transition-colors ${s <= step ? 'bg-[#EA580C]' : 'bg-gray-300'}`} />
          ))}
        </div>

        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-2xl shadow-sm p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-[#EA580C]" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">Work Experience</h2>
                  <p className="text-sm text-gray-500">Tell us about your current role</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company</label>
                <Input value={formData.company} onChange={(e) => handleChange('company', e.target.value)} placeholder="e.g., Google, Meta, Startup Inc." />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
                <Input value={formData.job_title} onChange={(e) => handleChange('job_title', e.target.value)} placeholder="e.g., Senior Product Manager" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Years of Experience</label>
                <Select value={formData.years_of_experience} onValueChange={(v) => handleChange('years_of_experience', v)}>
                  <SelectTrigger><SelectValue placeholder="Select experience" /></SelectTrigger>
                  <SelectContent>
                    {experienceOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                <div className="flex flex-wrap gap-2">
                  {industries.map(ind => (
                    <button key={ind.value} type="button" onClick={() => toggleArrayItem('industries', ind.value)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${formData.industries.includes(ind.value) ? 'bg-[#EA580C] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                      {ind.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-[#EA580C]" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">Your Expertise</h2>
                  <p className="text-sm text-gray-500">What can you help mentees with?</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Areas of Expertise</label>
                <div className="grid grid-cols-2 gap-3">
                  {expertiseAreas.map(area => (
                    <label key={area} className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${formData.expertise_areas.includes(area) ? 'border-[#EA580C] bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <Checkbox checked={formData.expertise_areas.includes(area)} onCheckedChange={() => toggleArrayItem('expertise_areas', area)} />
                      <span className="text-sm text-gray-700">{area}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-[#EA580C]" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">About You</h2>
                  <p className="text-sm text-gray-500">Help mentees get to know you</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <Textarea value={formData.bio} onChange={(e) => handleChange('bio', e.target.value)} placeholder="Tell mentees about your background..." rows={5} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn URL (optional)</label>
                <Input value={formData.linkedin_url} onChange={(e) => handleChange('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/yourprofile" />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
            {step > 1 ? <Button variant="outline" onClick={() => setStep(step - 1)}><ArrowLeft className="w-4 h-4 mr-2" /> Back</Button> : <div />}

            {step < 3 ? (
              <Button onClick={() => setStep(step + 1)} className="bg-[#EA580C] hover:bg-[#C2410C]"
                disabled={(step === 1 && (!formData.company || !formData.job_title || !formData.years_of_experience)) || (step === 2 && formData.expertise_areas.length === 0)}>
                Continue <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} className="bg-[#EA580C] hover:bg-[#C2410C]" disabled={saving || !formData.bio}>
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                Complete Setup
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}