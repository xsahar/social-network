import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AuthPage from '../components/AuthPage';

export default function Login() {
  const [formData, setFormData] = useState({ userOremail: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  function handleChange({ target }) {
    setFormData(current => ({ ...current, [target.name]: target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        credentials: 'include',
      });
      const data = await response.json();

      if (response.ok && data.message === 'Login successful.') {
        window.location.replace('/');
        return;
      }
      setError(data.message || data.error || 'Invalid credentials');
    } catch {
      setError('Could not sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthPage title="Sign in" footer={<>New to SocialNet? <Link href="/signUp">Create an account</Link></>}>
      {router.query.message === 'Registration successful' && (
        <p className="auth-message auth-success" role="status">Account created. You can sign in now.</p>
      )}
      {error && <p className="auth-message auth-error" role="alert">{error}</p>}
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          Username or email
          <input name="userOremail" autoComplete="username" value={formData.userOremail} onChange={handleChange} required />
        </label>
        <label className="auth-field">
          Password
          <input name="password" type="password" autoComplete="current-password" value={formData.password} onChange={handleChange} required />
        </label>
        <button className="social-button auth-submit" type="submit" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthPage>
  );
}
