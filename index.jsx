import Layout from "./Layout.jsx";

import Welcome from "./Welcome";

import SearchMentors from "./SearchMentors";

import MentorDetail from "./MentorDetail";

import RequestSession from "./RequestSession";

import Messages from "./Messages";

import ChatThread from "./ChatThread";

import NewMessage from "./NewMessage";

import MenteeDashboard from "./MenteeDashboard";

import MenteeProfile from "./MenteeProfile";

import Settings from "./Settings";

import MentorDashboard from "./MentorDashboard";

import MyCalendar from "./MyCalendar";

import MentorProfile from "./MentorProfile";

import Home from "./Home";

import GetStarted from "./GetStarted";

import MentorStatus from "./MentorStatus";

import BrowseMentors from "./BrowseMentors";

import RecruitersLanding from "./RecruitersLanding";

import BrowseCandidates from "./BrowseCandidates";

import CandidateProfile from "./CandidateProfile";

import RecruiterMessages from "./RecruiterMessages";

import RecruiterSettings from "./RecruiterSettings";

import RecruiterSearch from "./RecruiterSearch";

import RecruiterCandidateProfile from "./RecruiterCandidateProfile";

import RecruiterSaved from "./RecruiterSaved";

import RecruiterDashboard from "./RecruiterDashboard";

import RecruiterVideos from "./RecruiterVideos";

import RecruiterSignup from "./RecruiterSignup";

import MenteeProfileSetup from "./MenteeProfileSetup";

import MentorProfileSetup from "./MentorProfileSetup";

import ChooseRole from "./ChooseRole";

import About from "./About";

import Community from "./Community";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Welcome: Welcome,
    
    SearchMentors: SearchMentors,
    
    MentorDetail: MentorDetail,
    
    RequestSession: RequestSession,
    
    Messages: Messages,
    
    ChatThread: ChatThread,
    
    NewMessage: NewMessage,
    
    MenteeDashboard: MenteeDashboard,
    
    MenteeProfile: MenteeProfile,
    
    Settings: Settings,
    
    MentorDashboard: MentorDashboard,
    
    MyCalendar: MyCalendar,
    
    MentorProfile: MentorProfile,
    
    Home: Home,
    
    GetStarted: GetStarted,
    
    MentorStatus: MentorStatus,
    
    BrowseMentors: BrowseMentors,
    
    RecruitersLanding: RecruitersLanding,
    
    BrowseCandidates: BrowseCandidates,
    
    CandidateProfile: CandidateProfile,
    
    RecruiterMessages: RecruiterMessages,
    
    RecruiterSettings: RecruiterSettings,
    
    RecruiterSearch: RecruiterSearch,
    
    RecruiterCandidateProfile: RecruiterCandidateProfile,
    
    RecruiterSaved: RecruiterSaved,
    
    RecruiterDashboard: RecruiterDashboard,
    
    RecruiterVideos: RecruiterVideos,
    
    RecruiterSignup: RecruiterSignup,
    
    MenteeProfileSetup: MenteeProfileSetup,
    
    MentorProfileSetup: MentorProfileSetup,
    
    ChooseRole: ChooseRole,
    
    About: About,
    
    Community: Community,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Welcome />} />
                
                
                <Route path="/Welcome" element={<Welcome />} />
                
                <Route path="/SearchMentors" element={<SearchMentors />} />
                
                <Route path="/MentorDetail" element={<MentorDetail />} />
                
                <Route path="/RequestSession" element={<RequestSession />} />
                
                <Route path="/Messages" element={<Messages />} />
                
                <Route path="/ChatThread" element={<ChatThread />} />
                
                <Route path="/NewMessage" element={<NewMessage />} />
                
                <Route path="/MenteeDashboard" element={<MenteeDashboard />} />
                
                <Route path="/MenteeProfile" element={<MenteeProfile />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/MentorDashboard" element={<MentorDashboard />} />
                
                <Route path="/MyCalendar" element={<MyCalendar />} />
                
                <Route path="/MentorProfile" element={<MentorProfile />} />
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/GetStarted" element={<GetStarted />} />
                
                <Route path="/MentorStatus" element={<MentorStatus />} />
                
                <Route path="/BrowseMentors" element={<BrowseMentors />} />
                
                <Route path="/RecruitersLanding" element={<RecruitersLanding />} />
                
                <Route path="/BrowseCandidates" element={<BrowseCandidates />} />
                
                <Route path="/CandidateProfile" element={<CandidateProfile />} />
                
                <Route path="/RecruiterMessages" element={<RecruiterMessages />} />
                
                <Route path="/RecruiterSettings" element={<RecruiterSettings />} />
                
                <Route path="/RecruiterSearch" element={<RecruiterSearch />} />
                
                <Route path="/RecruiterCandidateProfile" element={<RecruiterCandidateProfile />} />
                
                <Route path="/RecruiterSaved" element={<RecruiterSaved />} />
                
                <Route path="/RecruiterDashboard" element={<RecruiterDashboard />} />
                
                <Route path="/RecruiterVideos" element={<RecruiterVideos />} />
                
                <Route path="/RecruiterSignup" element={<RecruiterSignup />} />
                
                <Route path="/MenteeProfileSetup" element={<MenteeProfileSetup />} />
                
                <Route path="/MentorProfileSetup" element={<MentorProfileSetup />} />
                
                <Route path="/ChooseRole" element={<ChooseRole />} />
                
                <Route path="/About" element={<About />} />
                
                <Route path="/Community" element={<Community />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}