import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';
import FormField from '../../components/FormField.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const empty = { firstname: '', lastname: '', email: '', password: '', confirm: '' };

// Returns an object of error messages by field name. Empty object means valid.
function validate(values) {
  const errors = {};
  if (!values.firstname.trim()) errors.firstname = 'Please enter your first name.';
  if (!values.lastname.trim()) errors.lastname = 'Please enter your last name.';
  if (!emailPattern.test(values.email.trim())) errors.email = 'Please enter a valid email address.';
  if (values.password.length < 6) errors.password = 'The password needs at least 6 characters.';
  if (values.confirm !== values.password) errors.confirm = 'The two passwords do not match.';
  return errors;
}

// Sign up form: creates a user through the backend (POST /api/users), then sends
// the user to the sign in page.
function SignUp() {
  const navigate = useNavigate();
  const [values, setValues] = useState(empty);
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

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setServerError('');
    try {
      const email = values.email.trim();
      await api.signUp({
        firstname: values.firstname.trim(),
        lastname: values.lastname.trim(),
        email,
        password: values.password
      });
      navigate('/signin', {
        state: { notice: 'Your account was created. Please sign in.', email }
      });
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  const field = (id, label, type, autoComplete, hint) => (
    <FormField
      id={id}
      label={label}
      type={type}
      autoComplete={autoComplete}
      hint={hint}
      value={values[id]}
      onChange={handleChange}
      error={errors[id]}
    />
  );

  return (
    <div className="page">
      <section className="section">
        <p className="eyebrow">Account</p>
        <h1>Sign up</h1>
        <p className="lead">Create an account to manage the content of this site.</p>

        <div className="card admin-form-card auth-card">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="field-row">
              {field('firstname', 'First name', 'text', 'given-name')}
              {field('lastname', 'Last name', 'text', 'family-name')}
            </div>
            {field('email', 'Email', 'email', 'email')}
            {field('password', 'Password', 'password', 'new-password', 'At least 6 characters.')}
            {field('confirm', 'Confirm password', 'password', 'new-password')}

            {serverError && (
              <p className="status-note error" role="alert">
                Could not create the account: {serverError}
              </p>
            )}

            <div className="buttons">
              <button type="submit" className="button primary" disabled={saving}>
                {saving ? 'Creating account...' : 'Sign up'}
              </button>
            </div>
            <p className="form-footer">
              Already have an account? <Link to="/signin">Sign in</Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}

export default SignUp;
