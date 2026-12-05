import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import FormField from '../../components/FormField.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sign in form. On success the token is stored (AuthContext) and the user goes to
// the page they asked for, or to the admin dashboard.
function SignIn() {
  const { signIn, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/admin';
  const notice = location.state?.notice || '';

  const [values, setValues] = useState({
    email: location.state?.email || '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const found = {};
    if (!emailPattern.test(values.email.trim()))
      found.email = 'Please enter a valid email address.';
    if (!values.password) found.password = 'Please enter your password.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setServerError('');
    try {
      await signIn(values.email.trim(), values.password);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  if (isAuthenticated && !saving) {
    return (
      <div className="page">
        <section className="section">
          <p className="eyebrow">Account</p>
          <h1>You are signed in</h1>
          <div className="status-note success" role="status">
            <p>Signed in as {user?.email}.</p>
            <Link className="button primary" to="/admin">
              Open the admin dashboard
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <section className="section">
        <p className="eyebrow">Account</p>
        <h1>Sign in</h1>
        <p className="lead">Sign in to add, edit and delete the content of this site.</p>

        {notice && (
          <p className="status-note success" role="status">
            {notice}
          </p>
        )}

        <div className="card admin-form-card auth-card">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <FormField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
              error={errors.email}
            />
            <FormField
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
              error={errors.password}
            />

            {serverError && (
              <p className="status-note error" role="alert">
                Could not sign in: {serverError}
              </p>
            )}

            <div className="buttons">
              <button type="submit" className="button primary" disabled={saving}>
                {saving ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
            <p className="form-footer">
              No account yet? <Link to="/signup">Create one</Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}

export default SignIn;
