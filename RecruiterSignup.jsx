import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { ArrowLeft, Building2, Loader2, CheckCircle, Rocket, Gift, Check, Sparkles, Clock, Zap, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import FoundingRecruiterModal from '@/components/recruiter/FoundingRecruiterModal';

const hiringFor = [
  { value: 'software_engineering', label: 'Software Engineering' },
  { value: 'product_management', label: 'Product Management' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'sales', label: 'Sales' },
  { value: 'design', label: 'Design' },
  { value: 'data_science', label: 'Data Science' },
  { value: 'operations', label: 'Operations' },
  { value: 'other', label: 'Other' },
];

const companySizes = [
  { value: '1-10', label: '1-10 employees' },
  { value: '11-50', label: '11-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '201-1000', label: '201-1000 employees' },
  { value: '1000+', label: '1000+ employees' },
];

const referralSources = [
  { value: 'google', label: 'Google Search' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'referral', label: 'Referral from colleague' },
  { value: 'social', label: 'Social Media' },
  { value: 'event', label: 'Event/Conference' },
  { value: 'other', label: 'Other' },
];

const founderBenefits = [
  'Free platform access (forever)',
  'Unlimited candidate profile views',
  'Unlimited messaging',
  'Exclusive "Founding Recruiter" badge',
  'Priority customer support',
  'Early access to new features',
  'Input on product roadmap',
  'Preferential rates on future premium features',
  'Recognition on our "Founding Partners" page',
];

export default function RecruiterSignup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [founderNumber, setFounderNumber] = useState(34);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [wantsUpdates, setWantsUpdates] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [form, setForm] = useState(() => {
    // Check if we have saved form data from before login
    const savedForm = sessionStorage.getItem('recruiterSignupForm');
    if (savedForm) {
      sessionStorage.removeItem('recruiterSignupForm');
      return JSON.parse(savedForm);
    }
    return {
      recruiter_name: '',
      email: '',
      company_name: '',
      company_website: '',
      phone_number: '',
      positions_hiring: [],
      company_size: '',
      referral_source: '',
    };
  });
  
  // Check auth and auto-submit if returning from login with saved form
  React.useEffect(() => {
    const checkAuthAndSubmit = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          const user = await base44.auth.me();
          
          // Pre-fill name and email from user if available
          if (user.full_name && !form.recruiter_name) {
            setForm(prev => ({ ...prev, recruiter_name: user.full_name }));
          }
          if (user.email && !form.email) {
            setForm(prev => ({ ...prev, email: user.email }));
          }
          
          // Check if already a recruiter with profile
          if (user.role_selected && user.user_type === 'recruiter') {
            const profiles = await base44.entities.RecruiterProfile.filter({ user_id: user.id });
            if (profiles.length > 0) {
              window.location.href = createPageUrl('Community');
              return;
            }
          }
          
          // If returning from login with form data
          if (form.company_name && form.positions_hiring.length > 0) {
            setStep(2);
            setAgreedToTerms(true);
          }
        }
      } catch (e) {
        // Continue showing signup form
      }
    };
    checkAuthAndSubmit();
  }, []);

  const updateForm = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const isStep1Valid = form.recruiter_name && form.email && form.company_name && form.company_website;
  const isStep2Valid = form.positions_hiring.length > 0 && form.company_size && agreedToTerms;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Check if user is logged in, if not redirect to login
      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) {
        // Store form data in sessionStorage and redirect to login
        sessionStorage.setItem('recruiterSignupForm', JSON.stringify(form));
        base44.auth.redirectToLogin(createPageUrl('RecruiterSignup'));
        return;
      }
      
      const user = await base44.auth.me();
      
      // Get current founder count to assign number
      const existingRecruiters = await base44.entities.RecruiterProfile.filter({ subscription_plan: 'founder' });
      const assignedFounderNumber = existingRecruiters.length + 1;
      setFounderNumber(assignedFounderNumber);
      
      await base44.entities.RecruiterProfile.create({
        user_id: user.id,
        recruiter_name: form.recruiter_name,
        company_name: form.company_name,
        company_website: form.company_website,
        phone_number: form.phone_number,
        positions_hiring: form.positions_hiring,
        company_size: form.company_size,
        referral_source: form.referral_source,
        is_approved: true,
        credits_remaining: 999999,
        subscription_plan: 'founder',
      });
      
      await base44.auth.updateMe({ user_type: 'recruiter', role_selected: true });
      
      // Send professional welcome email
      try {
        const firstName = form.recruiter_name.split(' ')[0];
        await base44.integrations.Core.SendEmail({
          to: form.email,
          subject: `Welcome to Cheetah, Founding Recruiter #${assignedFounderNumber}`,
          body: `Hi ${firstName},

Congratulations! You're officially Founding Recruiter #${assignedFounderNumber} of 100.

As one of our first members, you've locked in lifetime access to Cheetah - completely free, forever.

---

YOUR LIFETIME BENEFITS

Here's what you've unlocked as a founding member:

  • Free platform access (no credit card required, ever)
  • Unlimited candidate profile views
  • Unlimited messaging with candidates
  • All premium features included
  • Founding Recruiter badge on your profile
  • Priority support
  • Early access to new features

---

GETTING STARTED

Ready to find your next great hire? Here's how:

  1. Complete your company profile
     Add your logo and company details to stand out to candidates.

  2. Browse our talent pool
     Discover professionals who are actively searching for new opportunities.

  3. Watch video introductions
     Get to know candidates before you even message them.

  4. Send your first message
     Connect directly with talent that fits your needs.

---

FOUNDER SUPPORT

As a founding member, you get priority access to our team.

Just reply to this email with any questions - we typically respond within 4 hours.

---

Thank you for believing in us early. We're building this platform with your feedback in mind.

Now let's change some lives together!


Sincerely,

Anthony Byrd
Founder, Cheetah`
        });
      } catch (emailError) {
        console.log('Email sending skipped');
      }

      setShowCelebration(true);
    } catch (error) {
      console.error('Error creating recruiter profile:', error);
      alert('There was an error creating your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowCelebration(false);
    // Small delay to ensure modal closes smoothly before navigation
    setTimeout(() => {
      navigate(createPageUrl('Community'));
    }, 100);
  };

  return (
    <>
      {/* Terms of Service Modal */}
      <Dialog open={showTerms} onOpenChange={setShowTerms}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Terms of Service</DialogTitle>
          </DialogHeader>
          <div className="prose prose-sm text-gray-600 space-y-4">
            <p className="text-sm text-gray-500">Last updated: December 4, 2025</p>
            
            <h3 className="text-lg font-semibold text-gray-900 mt-6">1. Acceptance of Terms</h3>
            <p>By accessing and using Cheetah ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">2. Description of Service</h3>
            <p>Cheetah is a talent discovery platform that connects recruiters with job seekers. We provide tools for recruiters to browse candidate profiles, view video introductions, and communicate with potential hires.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">3. User Accounts</h3>
            <p>You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to provide accurate, current, and complete information during registration.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">4. Acceptable Use</h3>
            <p>You agree not to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Use the platform for any unlawful purpose</li>
              <li>Harass, abuse, or discriminate against any candidates</li>
              <li>Share candidate information with unauthorized third parties</li>
              <li>Attempt to circumvent any security features</li>
              <li>Use automated systems to scrape or collect data</li>
            </ul>
            
            <h3 className="text-lg font-semibold text-gray-900">5. Founding Recruiter Program</h3>
            <p>As a Founding Recruiter, you receive lifetime access to premium features at no cost. This benefit is non-transferable and applies only to the original account holder. We reserve the right to modify program benefits with 30 days notice.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">6. Intellectual Property</h3>
            <p>All content, features, and functionality of the Platform are owned by Cheetah and protected by copyright, trademark, and other intellectual property laws.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">7. Limitation of Liability</h3>
            <p>Cheetah is provided "as is" without warranties of any kind. We are not liable for any indirect, incidental, or consequential damages arising from your use of the platform.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">8. Termination</h3>
            <p>We reserve the right to suspend or terminate your account at any time for violations of these terms or for any other reason at our discretion.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">9. Changes to Terms</h3>
            <p>We may update these terms from time to time. Continued use of the platform after changes constitutes acceptance of the new terms.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">10. Contact</h3>
            <p>For questions about these Terms of Service, please contact us at legal@cheetah.com</p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Privacy Policy Modal */}
      <Dialog open={showPrivacy} onOpenChange={setShowPrivacy}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Privacy Policy</DialogTitle>
          </DialogHeader>
          <div className="prose prose-sm text-gray-600 space-y-4">
            <p className="text-sm text-gray-500">Last updated: December 4, 2025</p>
            
            <h3 className="text-lg font-semibold text-gray-900 mt-6">1. Information We Collect</h3>
            <p>We collect information you provide directly to us, including:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Name, email address, and contact information</li>
              <li>Company name and website</li>
              <li>Hiring preferences and recruiting needs</li>
              <li>Communications with candidates through our platform</li>
            </ul>
            
            <h3 className="text-lg font-semibold text-gray-900">2. How We Use Your Information</h3>
            <p>We use the information we collect to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Provide, maintain, and improve our services</li>
              <li>Match you with relevant candidates</li>
              <li>Send you updates about platform features and new candidates</li>
              <li>Respond to your inquiries and provide support</li>
              <li>Detect and prevent fraudulent or unauthorized activity</li>
            </ul>
            
            <h3 className="text-lg font-semibold text-gray-900">3. Information Sharing</h3>
            <p>We do not sell your personal information. We may share information with:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Candidates you choose to contact through the platform</li>
              <li>Service providers who assist in operating our platform</li>
              <li>Law enforcement when required by law</li>
            </ul>
            
            <h3 className="text-lg font-semibold text-gray-900">4. Candidate Data</h3>
            <p>You agree to handle candidate information responsibly and in compliance with applicable employment and privacy laws. Candidate profiles and videos are provided for recruiting purposes only and may not be shared externally without consent.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">5. Data Security</h3>
            <p>We implement appropriate technical and organizational measures to protect your information against unauthorized access, alteration, disclosure, or destruction.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">6. Data Retention</h3>
            <p>We retain your information for as long as your account is active or as needed to provide services. You may request deletion of your account and associated data at any time.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">7. Your Rights</h3>
            <p>You have the right to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Access and receive a copy of your data</li>
              <li>Correct inaccurate information</li>
              <li>Request deletion of your data</li>
              <li>Opt out of marketing communications</li>
            </ul>
            
            <h3 className="text-lg font-semibold text-gray-900">8. Cookies</h3>
            <p>We use cookies and similar technologies to improve your experience, analyze usage, and personalize content. You can control cookie preferences through your browser settings.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">9. Changes to This Policy</h3>
            <p>We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page.</p>
            
            <h3 className="text-lg font-semibold text-gray-900">10. Contact Us</h3>
            <p>If you have questions about this Privacy Policy, please contact us at privacy@cheetah.com</p>
          </div>
        </DialogContent>
      </Dialog>

      <FoundingRecruiterModal 
        isOpen={showCelebration} 
        onClose={handleCloseModal}
        founderNumber={founderNumber}
        recruiterName={form.recruiter_name}
      />
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link to={createPageUrl('RecruitersLanding')} className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <Link to={createPageUrl('Welcome')} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">Cheetah</span>
          </Link>
        </div>

        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8 mb-6 text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-semibold mb-4">
            <Rocket className="w-4 h-4" />
            Founding Recruiter Program
          </div>
          
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
            Join During Our Initial Launch - Get Free Access
          </h1>
          
          <p className="text-gray-600 mb-6 max-w-lg mx-auto">
            Be one of the first 100 recruiters. Lock in lifetime benefits and free access to our platform.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <Check className="w-4 h-4 text-green-600" /> Free Access Forever
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <Check className="w-4 h-4 text-green-600" /> Founding Member Badge
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <Check className="w-4 h-4 text-green-600" /> Priority Support
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-orange-600 text-sm font-medium">
            <Clock className="w-4 h-4" />
            Only 67 spots remaining | Join 33 founding recruiters already on board
          </div>
        </motion.div>

        {/* Signup Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-8 shadow-xl"
        >
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Create Your Founder Recruiter Account</h2>
            <p className="text-sm text-gray-500">Get exclusive lifetime benefits as an early member</p>
          </div>

          {/* Progress Bar */}
          <div className="flex gap-2 mb-8">
            <div className={`h-1 flex-1 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-gray-200'}`} />
            <div className={`h-1 flex-1 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`} />
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 mb-4">Your Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-700">Your Name *</Label>
                  <Input
                    value={form.recruiter_name}
                    onChange={(e) => updateForm('recruiter_name', e.target.value)}
                    placeholder="John Smith"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-700">Work Email *</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateForm('email', e.target.value)}
                    placeholder="john@company.com"
                    className="mt-1"
                  />
                </div>
              </div>
              
              <h3 className="font-semibold text-gray-900 mt-6 mb-4">Company Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-700">Company Name *</Label>
                  <Input
                    value={form.company_name}
                    onChange={(e) => updateForm('company_name', e.target.value)}
                    placeholder="Acme Corp"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-700">Company Website *</Label>
                  <Input
                    value={form.company_website}
                    onChange={(e) => updateForm('company_website', e.target.value)}
                    placeholder="https://acme.com"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">Phone Number (Optional)</Label>
                <Input
                  value={form.phone_number}
                  onChange={(e) => updateForm('phone_number', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="mt-1"
                />
              </div>
              <Button
                onClick={() => setStep(2)}
                disabled={!isStep1Valid}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 mt-6 text-base"
              >
                Continue
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 mb-4">Hiring Needs</h3>
              <div>
                <Label className="text-sm font-medium text-gray-700">What are you hiring for? *</Label>
                <Select
                  value={form.positions_hiring[0] || ''}
                  onValueChange={(value) => updateForm('positions_hiring', [value])}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {hiringFor.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">Company Size *</Label>
                <Select
                  value={form.company_size}
                  onValueChange={(value) => updateForm('company_size', value)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select company size" />
                  </SelectTrigger>
                  <SelectContent>
                    {companySizes.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">How did you hear about us?</Label>
                <Select
                  value={form.referral_source}
                  onValueChange={(value) => updateForm('referral_source', value)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select an option" />
                  </SelectTrigger>
                  <SelectContent>
                    {referralSources.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Founding Member Benefits Box */}
              <div className="bg-blue-50 border-2 border-blue-500 rounded-xl p-6 mt-6">
                <div className="flex items-center gap-2 mb-4">
                  <Gift className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-gray-900">Your Founding Member Benefits</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-2">
                  {founderBenefits.map((benefit, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      {benefit}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 italic mt-4">
                  Valued at $199/month - yours free as a founding member
                </p>
              </div>

              {/* Terms */}
              <div className="space-y-3 mt-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <Checkbox
                    checked={agreedToTerms}
                    onCheckedChange={setAgreedToTerms}
                    className="mt-0.5"
                  />
                  <span className="text-sm text-gray-600">
                    I agree to the <button type="button" onClick={() => setShowTerms(true)} className="text-blue-600 underline">Terms of Service</button> and <button type="button" onClick={() => setShowPrivacy(true)} className="text-blue-600 underline">Privacy Policy</button> *
                  </span>
                </label>
                <label className="flex items-start gap-3 cursor-pointer">
                  <Checkbox
                    checked={wantsUpdates}
                    onCheckedChange={setWantsUpdates}
                    className="mt-0.5"
                  />
                  <span className="text-sm text-gray-600">
                    Send me updates about new candidates, platform features, and founding member perks
                  </span>
                </label>
              </div>

              <div className="flex gap-3 mt-6">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 h-12">
                  Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!isStep2Valid || loading}
                  className="flex-1 h-14 bg-blue-600 hover:bg-blue-700 text-base font-semibold hover:scale-[1.02] transition-transform"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Claim My Founder Access
                    </>
                  )}
                </Button>
              </div>

              <p className="text-xs text-gray-500 text-center mt-4 flex items-center justify-center gap-1">
                <Zap className="w-3 h-3" />
                Instant approval - start browsing candidates today
              </p>
            </div>
          )}

          <p className="text-xs text-gray-500 text-center mt-6">
            Already have an account?{' '}
            <button 
              onClick={() => base44.auth.redirectToLogin(createPageUrl('RecruiterDashboard'))}
              className="text-blue-600 underline"
            >
              Log in here
            </button>
          </p>
        </motion.div>
      </div>
    </div>
    </>
  );
}