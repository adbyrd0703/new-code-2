import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Loader2, ArrowRight, ArrowLeft, CheckCircle, Briefcase, Target, User } from 'lucide-react';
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
  { value: 'marketing', label: 'Marketing' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'education', label: 'Education' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'retail', label: 'Retail' },
  { value: 'media', label: 'Media' },
  { value: 'nonprofit', label: 'Nonprofit' },
  { value: 'other', label: 'Other' },
];

const experienceOptions = [
  { value: '0-1', label: '0-1 years' },
  { value: '1-3', label: '1-3 years' },
  { value: '3-5', label: '3-5 years' },
  { value: '5-10', label: '5-10 years' },
  { value: '10+', label: '10+ years' },
];

const careerGoals = [
  { value: 'career_change', label: 'Career Change' },
  { value: 'skill_development', label: 'Skill Development' },
  { value: 'job_search', label: 'Job Search' },
  { value: 'leadership', label: 'Leadership Growth' },
  { value: 'industry_insights', label: 'Industry Insights' },
  { value: 'interview_prep', label: 'Interview Prep' },
  { value: 'salary_negotiation', label: 'Salary Negotiation' },
  { value: 'work_life_balance', label: 'Work-Life Balance' },
];

export default function MenteeProfileSetup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1);
  const [user, setUser] = useState(null);
  
  const [formData, setFormData] = useState({
    current_role: '',
    current_company: '',
    industry: '',
    years_experience: '',
    career_goals: [],
    target_roles: [],
    bio: '',
    linkedin_url: '',
  });

  const [targetRoleInput, setTargetRoleInput] = useState('');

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
        if (currentUser.role_selected && currentUser.user_type === 'mentee') {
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

  const addTargetRole = () => {
    if (targetRoleInput.trim() && !formData.target_roles.includes(targetRoleInput.trim())) {
      setFormData(prev => ({ ...prev, target_roles: [...prev.target_roles, targetRoleInput.trim()] }));
      setTargetRoleInput('');
    }
  };

  const removeTargetRole = (role) => {
    setFormData(prev => ({ ...prev, target_roles: prev.target_roles.filter(r => r !== role) }));
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await base44.entities.MenteeProfile.create({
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
        <Loader2 className="w-8 h-8 text-[#F59E0B] animate-spin" />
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
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Set Up Your Profile</h1>
          <p className="text-gray-600">Help mentors understand how they can help you</p>
        </div>

        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`w-3 h-3 rounded-full transition-colors ${s <= step ? 'bg-[#F59E0B]' : 'bg-gray-300'}`} />
          ))}
        </div>

        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-2xl shadow-sm p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-[#F59E0B]" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">Current Situation</h2>
                  <p className="text-sm text-gray-500">Where are you now in your career?</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Current Role (or most recent)</label>
                <Input value={formData.current_role} onChange={(e) => handleChange('current_role', e.target.value)} placeholder="e.g., Software Engineer" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company (optional)</label>
                <Input value={formData.current_company} onChange={(e) => handleChange('current_company', e.target.value)} placeholder="e.g., Tech Startup" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                <Select value={formData.industry} onValueChange={(v) => handleChange('industry', v)}>
                  <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                  <SelectContent>
                    {industries.map(ind => <SelectItem key={ind.value} value={ind.value}>{ind.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Years of Experience</label>
                <Select value={formData.years_experience} onValueChange={(v) => handleChange('years_experience', v)}>
                  <SelectTrigger><SelectValue placeholder="Select experience" /></SelectTrigger>
                  <SelectContent>
                    {experienceOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Target className="w-5 h-5 text-[#F59E0B]" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">Your Goals</h2>
                  <p className="text-sm text-gray-500">What do you want to achieve?</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">What are you looking for help with?</label>
                <div className="grid grid-cols-2 gap-3">
                  {careerGoals.map(goal => (
                    <label key={goal.value} className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${formData.career_goals.includes(goal.value) ? 'border-[#F59E0B] bg-amber-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <Checkbox checked={formData.career_goals.includes(goal.value)} onCheckedChange={() => toggleArrayItem('career_goals', goal.value)} />
                      <span className="text-sm text-gray-700">{goal.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target Roles (optional)</label>
                <div className="flex gap-2">
                  <Input value={targetRoleInput} onChange={(e) => setTargetRoleInput(e.target.value)} placeholder="e.g., Product Manager" onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTargetRole())} />
                  <Button type="button" variant="outline" onClick={addTargetRole}>Add</Button>
                </div>
                {formData.target_roles.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.target_roles.map(role => (
                      <span key={role} className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm">
                        {role}
                        <button onClick={() => removeTargetRole(role)} className="ml-1 hover:text-amber-900">×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-[#F59E0B]" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">About You</h2>
                  <p className="text-sm text-gray-500">Help mentors get to know you</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <Textarea value={formData.bio} onChange={(e) => handleChange('bio', e.target.value)} placeholder="Tell mentors about yourself..." rows={5} />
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
              <Button onClick={() => setStep(step + 1)} className="bg-[#F59E0B] hover:bg-[#D97706]"
                disabled={(step === 1 && (!formData.current_role || !formData.industry || !formData.years_experience)) || (step === 2 && formData.career_goals.length === 0)}>
                Continue <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} className="bg-[#F59E0B] hover:bg-[#D97706]" disabled={saving}>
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