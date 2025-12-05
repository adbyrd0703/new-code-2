import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, User, Mail, Lock, Phone, Link as LinkIcon, Bell, MessageSquare, Settings as SettingsIcon, Globe, Clock, Calendar, Moon, Shield, UserX, FileText, HelpCircle, MessageCircle, Star, Share, Gift, Info, LogOut, Trash2, Users } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import SettingsSection from '@/components/settings/SettingsSection';
import SettingsRow from '@/components/settings/SettingsRow';
import { base44 } from '@/api/base44Client';

export default function Settings() {
  const navigate = useNavigate();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  
  const [notifications, setNotifications] = useState({
    push: true,
    email: true,
    sms: false,
  });

  const handleLogout = async () => {
    setShowLogoutDialog(false);
    await base44.auth.logout(createPageUrl('Welcome'));
  };

  const handleChangeRole = async () => {
    setShowRoleDialog(false);
    await base44.auth.updateMe({ role_selected: false });
    navigate(createPageUrl('ChooseRole'));
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-24">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-30 bg-white border-b border-[#E9ECEF]">
        <div className="flex items-center justify-between px-4 h-[60px]">
          <Link to={createPageUrl('MenteeProfile')}>
            <button className="w-10 h-10 rounded-full hover:bg-[#F8F9FA] flex items-center justify-center">
              <ArrowLeft className="w-5 h-5 text-[#2D3436]" />
            </button>
          </Link>
          <h1 className="font-['Poppins'] text-xl font-semibold text-[#2D3436]">
            Settings
          </h1>
          <div className="w-10" />
        </div>
      </div>

      {/* Content */}
      <div className="pt-[76px] px-4">
        {/* Account */}
        <SettingsSection title="Account">
          <SettingsRow icon={User} label="Edit Profile" linkTo="MenteeProfile" />
          <SettingsRow 
            icon={Users} 
            label="Change My Role" 
            subtitle="Switch between mentor and mentee"
            onClick={() => setShowRoleDialog(true)}
          />
          <SettingsRow icon={Mail} label="Email" subtitle="alex.johnson@email.com" linkTo="Settings" />
          <SettingsRow icon={Lock} label="Change Password" linkTo="Settings" />
          <SettingsRow icon={Phone} label="Phone Number" subtitle="Add phone number" linkTo="Settings" />
          <SettingsRow icon={LinkIcon} label="Linked Accounts" subtitle="None" linkTo="Settings" />
        </SettingsSection>

        {/* Notifications */}
        <SettingsSection title="Notifications">
          <SettingsRow 
            icon={Bell} 
            label="Push Notifications" 
            isToggle 
            toggleValue={notifications.push}
            onToggle={(val) => setNotifications({...notifications, push: val})}
          />
          <SettingsRow 
            icon={Mail} 
            label="Email Notifications" 
            isToggle 
            toggleValue={notifications.email}
            onToggle={(val) => setNotifications({...notifications, email: val})}
          />
          <SettingsRow 
            icon={MessageSquare} 
            label="SMS Notifications" 
            isToggle 
            toggleValue={notifications.sms}
            onToggle={(val) => setNotifications({...notifications, sms: val})}
            disabled
          />
          <SettingsRow icon={SettingsIcon} label="Manage Notifications" subtitle="Customize what you're notified about" linkTo="Settings" />
        </SettingsSection>

        {/* Preferences */}
        <SettingsSection title="Preferences">
          <SettingsRow icon={Globe} label="Language" subtitle="English (US)" linkTo="Settings" />
          <SettingsRow icon={Clock} label="Timezone" subtitle="America/Los_Angeles" linkTo="Settings" />
          <SettingsRow icon={Calendar} label="My Availability" subtitle="Set your preferred times" linkTo="Settings" />
          <SettingsRow icon={Moon} label="Appearance" subtitle="Light" badge="Soon" disabled />
        </SettingsSection>

        {/* Privacy & Security */}
        <SettingsSection title="Privacy & Security">
          <SettingsRow icon={Shield} label="Privacy Settings" subtitle="Control your profile visibility" linkTo="Settings" />
          <SettingsRow icon={UserX} label="Blocked Users" subtitle="None" linkTo="Settings" />
          <SettingsRow icon={FileText} label="Data & Privacy" subtitle="Manage your data" linkTo="Settings" />
        </SettingsSection>

        {/* Support */}
        <SettingsSection title="Support">
          <SettingsRow icon={HelpCircle} label="Help Center" linkTo="Settings" />
          <SettingsRow icon={MessageCircle} label="Contact Support" linkTo="Settings" />
          <SettingsRow icon={FileText} label="Terms of Service" linkTo="Settings" />
          <SettingsRow icon={FileText} label="Privacy Policy" linkTo="Settings" />
        </SettingsSection>

        {/* About */}
        <SettingsSection title="About">
          <SettingsRow icon={Info} label="Version" value="1.0.0" />
          <SettingsRow icon={Star} label="Rate Compass Point" linkTo="Settings" />
          <SettingsRow icon={Share} label="Share Compass Point" onClick={() => console.log('Share')} />
          <SettingsRow icon={Gift} label="What's New" badge="New" linkTo="Settings" />
        </SettingsSection>

        {/* Dangerous Actions */}
        <SettingsSection title="Account Actions">
          <SettingsRow 
            icon={LogOut} 
            label="Log Out" 
            isDestructive
            onClick={() => setShowLogoutDialog(true)}
          />
          <SettingsRow 
            icon={Trash2} 
            label="Delete Account" 
            isDestructive
            linkTo="Settings"
          />
        </SettingsSection>
      </div>

      {/* Logout Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-['Poppins'] text-lg">Log out?</AlertDialogTitle>
            <AlertDialogDescription className="font-['Inter'] text-sm">
              You'll need to sign in again to access your account
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleLogout}
              className="rounded-xl bg-[#F59E0B] hover:bg-[#D97706]"
            >
              Log Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Change Role Dialog */}
      <AlertDialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-['Poppins'] text-lg">Change your role?</AlertDialogTitle>
            <AlertDialogDescription className="font-['Inter'] text-sm">
              You'll be redirected to select a new role. Your current profile data will be preserved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleChangeRole}
              className="rounded-xl bg-[#F59E0B] hover:bg-[#D97706]"
            >
              Change Role
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </div>
      );
      }