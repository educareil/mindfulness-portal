import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import '@fontsource/assistant/hebrew-400.css';
import '@fontsource/assistant/hebrew-700.css';
import '@fontsource/assistant/latin-400.css';
import '@fontsource/assistant/latin-700.css';
import '@fontsource/secular-one/hebrew-400.css';
import '@fontsource/secular-one/latin-400.css';
import './styles/tokens.css';
import './styles/base.css';

import Layout from './app/Layout';
import { sitePages } from './app/siteMap';
import Home from './pages/Home';
import ComingSoon from './pages/ComingSoon';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Account from './pages/Account';
import Admin from './pages/Admin';
import Library from './pages/practices/Library';
import Knowledge from './pages/knowledge/Knowledge';
import Events from './pages/events/Events';
import { Accessibility, Contact, Privacy, Purchase, Terms } from './pages/legal/Legal';
import Courses from './pages/courses/Courses';
import CoursePage from './pages/courses/CoursePage';
import LessonPage from './pages/courses/LessonPage';
import Directory from './pages/directory/Directory';
import InstructorPage from './pages/directory/InstructorPage';
import JoinDirectory from './pages/directory/JoinDirectory';
import Venues from './pages/directory/Venues';
import VenuePage from './pages/directory/VenuePage';
import SubmitVenue from './pages/directory/SubmitVenue';
import EventPage from './pages/events/EventPage';
import SubmitEvent from './pages/events/SubmitEvent';
import ArticlePage from './pages/knowledge/ArticlePage';
import PracticePage from './pages/practices/PracticePage';
import EntityList from './pages/admin/EntityList';
import EntityForm from './pages/admin/EntityForm';
import { AuthProvider, RequireAdmin, RequireAuth } from './lib/auth';

const custom = new Set(['/', '/login', '/account', '/admin', '/practices', '/knowledge', '/events', '/events/submit', '/courses', '/directory', '/directory/join', '/directory/venues', '/directory/venues/submit', '/contact', '/legal/accessibility', '/legal/privacy', '/legal/terms', '/legal/purchase']);

// basename תואם ל-base של Vite (שורש הדומיין או תת-תיקייה ב-GitHub Pages)
const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
    <BrowserRouter basename={basename}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/practices" element={<Library />} />
          <Route path="/practices/:id" element={<PracticePage />} />
          <Route path="/knowledge" element={<Knowledge />} />
          <Route path="/knowledge/:id" element={<ArticlePage />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CoursePage />} />
          <Route path="/courses/:id/:lessonId" element={<LessonPage />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/legal/accessibility" element={<Accessibility />} />
          <Route path="/legal/privacy" element={<Privacy />} />
          <Route path="/legal/terms" element={<Terms />} />
          <Route path="/legal/purchase" element={<Purchase />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/submit" element={<SubmitEvent />} />
          <Route path="/events/:id" element={<EventPage />} />
          <Route path="/directory" element={<Directory />} />
          <Route path="/directory/join" element={<JoinDirectory />} />
          <Route path="/directory/venues" element={<Venues />} />
          <Route path="/directory/venues/submit" element={<SubmitVenue />} />
          <Route path="/directory/venues/:id" element={<VenuePage />} />
          <Route path="/directory/:id" element={<InstructorPage />} />
          <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
          <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
          <Route path="/admin/:entity" element={<RequireAdmin><EntityList /></RequireAdmin>} />
          <Route path="/admin/:entity/:id" element={<RequireAdmin><EntityForm /></RequireAdmin>} />
          {sitePages
            .filter((p) => !custom.has(p.path))
            .map((p) => (
              <Route key={p.path} path={p.path} element={<ComingSoon />} />
            ))}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);
