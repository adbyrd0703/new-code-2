import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Building2, Bell, CreditCard, Users, Upload, 
  Loader2, CheckCircle, ChevronRight, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';

function SettingsSection({ title, children }) {
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <h2 className="font-semibold text-gray-900 mb-4">{title}</h2>
      {children}
    </div>
  );
}

function PlanCard({ name, price, period, features, isCurrent, isPopular }) {
  return (
    <div className={`rounded-xl p-5 border-2 ${isCurrent ? 'border-blue-600 bg-blue-50' : isPopular ? 'border-blue-300' : 'border-gray-200'}`}>
      {isPopular && !isCurrent && (
        <span className="text-xs font-medium text-blue-600 mb-2 block">Most Popular</span>
      )}
      {isCurrent && (
        <span className="text-xs font-medium text-blue-600 mb-2 block flex items-center gap-1">
          <CheckCircle className="w-3 h-3" /> Current Plan
        </span>
      )}
      <h3 className="font-bold text-gray-900">{name}</h3>
      <p className="text-2xl font-bold text-gray-900 mt-1">
        {price}<span className="text-sm font-normal text-gray-500">{period}</span>
      </p>
      <ul className="mt-4 space-y-2">
        {features.map(f => (
          <li key={f} className="text-sm text-gray-600 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-500" /> {f}
          </li>
        ))}
      </ul>
      <Button 
        className={`w-full mt-4 ${isCurrent ? 'bg-gray-200 text-gray-600' : 'bg-blue-600 hover:bg-blue-700'}`}
        disabled={isCurrent}
      >
        {isCurrent ? 'Current' : 'Upgrade'}
      </Button>
    </div>
  );
}

export default function RecruiterSettings() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState({
    newCandidates: true,
    messageReplies: true,
    weeklyDigest: true,
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const user = await base44.auth.me();
        const profiles = await base44.entities.RecruiterProfile.filter({ user_id: user.id });
        if (profiles.length > 0) {
          setProfile(profiles[0]);
        }
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await base44.entities.RecruiterProfile.update(profile.id, profile);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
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
        <div className="max-w-3xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('RecruiterDashboard')}>
              <button className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Settings</h1>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* Founding Recruiter Badge */}
        {profile?.subscription_plan === 'founder' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-300 rounded-xl p-4 flex items-center gap-3"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center">
              <Star className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <p className="font-bold text-amber-800 flex items-center gap-2">
                ⭐ Founding Recruiter
              </p>
              <p className="text-sm text-amber-600">You have lifetime free access to all features</p>
            </div>
          </motion.div>
        )}

        {/* Company Profile */}
        <SettingsSection title="Company Profile">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-blue-100 flex items-center justify-center relative">
                {profile?.company_logo ? (
                  <img src={profile.company_logo} alt="Logo" className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <Building2 className="w-8 h-8 text-blue-600" />
                )}
                {profile?.subscription_plan === 'founder' && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center">
                    <Star className="w-3 h-3 text-white fill-white" />
                  </div>
                )}
              </div>
              <Button variant="outline" size="sm">
                <Upload className="w-4 h-4 mr-2" /> Upload Logo
              </Button>
            </div>
            <div>
              <Label>Company Name</Label>
              <Input
                value={profile?.company_name || ''}
                onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Company Website</Label>
              <Input
                value={profile?.company_website || ''}
                onChange={(e) => setProfile({ ...profile, company_website: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Company Description</Label>
              <Textarea
                value={profile?.company_description || ''}
                onChange={(e) => setProfile({ ...profile, company_description: e.target.value })}
                className="mt-1"
                rows={3}
              />
            </div>
            <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700" disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
            </Button>
          </div>
        </SettingsSection>

        {/* Notifications */}
        <SettingsSection title="Notifications">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">New Matching Candidates</p>
                <p className="text-sm text-gray-500">Get notified when new candidates match your searches</p>
              </div>
              <Switch
                checked={notifications.newCandidates}
                onCheckedChange={(checked) => setNotifications({ ...notifications, newCandidates: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Message Replies</p>
                <p className="text-sm text-gray-500">Get notified when candidates respond</p>
              </div>
              <Switch
                checked={notifications.messageReplies}
                onCheckedChange={(checked) => setNotifications({ ...notifications, messageReplies: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Weekly Talent Digest</p>
                <p className="text-sm text-gray-500">Receive a weekly summary of new talent</p>
              </div>
              <Switch
                checked={notifications.weeklyDigest}
                onCheckedChange={(checked) => setNotifications({ ...notifications, weeklyDigest: checked })}
              />
            </div>
          </div>
        </SettingsSection>

        {/* Billing */}
        <SettingsSection title="Billing & Subscription">
          {profile?.subscription_plan === 'founder' ? (
            <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-white fill-white" />
              </div>
              <h3 className="font-bold text-xl text-amber-800 mb-2">Founding Recruiter Plan</h3>
              <p className="text-amber-600 mb-4">You're one of our first 100 members with lifetime free access!</p>
              <div className="grid grid-cols-2 gap-3 max-w-md mx-auto text-left">
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <CheckCircle className="w-4 h-4 text-green-500" /> Unlimited profile views
                </div>
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <CheckCircle className="w-4 h-4 text-green-500" /> Unlimited messaging
                </div>
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <CheckCircle className="w-4 h-4 text-green-500" /> Advanced filters
                </div>
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <CheckCircle className="w-4 h-4 text-green-500" /> Priority support
                </div>
              </div>
              <p className="text-xs text-amber-500 mt-4">Valued at $199/month — yours free forever</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              <PlanCard
                name="Starter"
                price="Free"
                period=""
                features={['5 profile views/month', 'Basic filters', 'Limited messaging']}
                isCurrent={profile?.subscription_plan === 'free'}
              />
              <PlanCard
                name="Pro"
                price="$299"
                period="/month"
                features={['Unlimited views', 'Advanced filters', 'Unlimited messaging', 'Saved searches']}
                isCurrent={profile?.subscription_plan === 'pro'}
                isPopular
              />
              <PlanCard
                name="Enterprise"
                price="Custom"
                period=""
                features={['Everything in Pro', 'API access', 'Dedicated support', 'Team features']}
                isCurrent={profile?.subscription_plan === 'enterprise'}
              />
            </div>
          )}
        </SettingsSection>

        {/* Team (Enterprise) */}
        <SettingsSection title="Team Management">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">Add Team Members</p>
                <p className="text-sm text-gray-500">Upgrade to Enterprise to add team members</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </SettingsSection>
      </div>
    </div>
  );
}