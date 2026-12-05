import { Suspense, lazy, useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Projects from './pages/Projects.jsx';
import Services from './pages/Services.jsx';
import References from './pages/References.jsx';
import Contact from './pages/Contact.jsx';
import NotFound from './pages/NotFound.jsx';
import RequireAuth from './auth/RequireAuth.jsx';
import { resourceKeys } from './admin/resources.js';

// The admin and account pages are loaded only when they are opened, so visitors
// of the public pages download less JavaScript.
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const ResourceList = lazy(() => import('./pages/admin/ResourceList.jsx'));
const ResourceForm = lazy(() => import('./pages/admin/ResourceForm.jsx'));
const SignIn = lazy(() => import('./pages/auth/SignIn.jsx'));
const SignUp = lazy(() => import('./pages/auth/SignUp.jsx'));

const pageLoading = (
  <div className="page">
    <p className="status-note" role="status">
      Loading the page...
    </p>
  </div>
);

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [message, setMessage] = useState(null);

  // The contact form sends the user back here with their details in the route
  // state. Pick them up, then clear the state so a refresh does not repeat it.
  useEffect(() => {
    if (location.state?.message) {
      setMessage(location.state.message);
      navigate(location.pathname, { replace: true, state: null });
    } else if (location.pathname !== '/') {
      // Drop it when the user leaves the home page, otherwise the panel shows
      // up again the next time they come back.
      setMessage(null);
    }
  }, [location.state, location.pathname, navigate]);

  return (
    <Layout>
      <ErrorBoundary key={location.pathname}>
        <Suspense fallback={pageLoading}>
          <Routes>
            <Route path="/" element={<Home message={message} onClose={() => setMessage(null)} />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/services" element={<Services />} />
            <Route path="/references" element={<References />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />

            {/* Every admin page needs a signed in user (RequireAuth). */}
            <Route element={<RequireAuth />}>
              <Route path="/admin" element={<Dashboard />} />
              {/* For each of projects, services, references and users:
                  /admin/projects           list and delete
                  /admin/projects/new       add form
                  /admin/projects/:id/edit  edit form */}
              {resourceKeys.map((resource) => (
                <Route key={resource} path={`/admin/${resource}`}>
                  <Route index element={<ResourceList resource={resource} />} />
                  <Route path="new" element={<ResourceForm key="new" resource={resource} />} />
                  <Route
                    path=":id/edit"
                    element={<ResourceForm key="edit" resource={resource} />}
                  />
                </Route>
              ))}
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}

export default App;
