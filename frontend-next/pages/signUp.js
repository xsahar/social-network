import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AuthPage from '../components/AuthPage';

export default function SignUp() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    fname: '',
    lname: '',
    age: '',
    gender: '',
    dateOfBirth: '',
    nickname: '',
    bio: '',
    avatarInput: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dobWarning, setDobWarning] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const avatarInputRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (!formData.avatarInput) {
      setAvatarPreview('');
      return;
    }
    const url = URL.createObjectURL(formData.avatarInput);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [formData.avatarInput]);

  function removeAvatar() {
    setFormData(current => ({ ...current, avatarInput: null }));
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  }

  const handleChange = (e) => {
    if (e.target.type === 'file') {
      setFormData({
        ...formData,
        [e.target.name]: e.target.files[0] ?? null
      });
    } else {
      const name = e.target.name;
      const value = e.target.value;
      // If the user picked a date of birth, derive the age automatically
      if (name === 'dateOfBirth') {
        let ageVal = '';
        if (value) {
          const d = new Date(value);
          if (!isNaN(d.getTime())) {
            const now = new Date();
            let years = now.getFullYear() - d.getFullYear();
            if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) {
              years--
            }
            // Accept computed age even if it's negative or unusually large; the
            // backend will accept any parseable DOB. We still normalize and send
            // the computed value so the server has a consistent age value.
            ageVal = String(years);
          }
        }
        // Validate the computed age for warning purposes (but still accept it)
        let parsed = null;
        if (ageVal !== '') {
          parsed = parseInt(ageVal, 10);
        }
        if (parsed !== null && (parsed < 0 || parsed > 120)) {
          setDobWarning('The year looks incorrect — please check your Date of Birth.');
        } else {
          setDobWarning('');
        }
        setFormData({ ...formData, dateOfBirth: value, age: ageVal });
      } else {
        setFormData({ ...formData, [name]: value });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Prevent submission when DOB warning exists
    if (dobWarning) {
      setError(dobWarning);
      setLoading(false);
      return;
    }

    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== '') {
          formDataToSend.append(key, formData[key]);
        }
      });

      const response = await fetch('/api/signup', {
        method: 'POST',
        body: formDataToSend,
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok) {
        router.push({ pathname: '/login', query: { message: 'Registration successful' } });
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  const accountFields = [
    { name: 'username', label: 'Username', autoComplete: 'username' },
    { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email' },
    { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
  ];
  const nameFields = [
    { name: 'fname', label: 'First name', autoComplete: 'given-name' },
    { name: 'lname', label: 'Last name', autoComplete: 'family-name' },
  ];

  return (
    <AuthPage title="Create an account" wide footer={<>Already have an account? <Link href="/login">Sign in</Link></>}>
      {error && <p className="auth-message auth-error" role="alert">{error}</p>}
      <form className="auth-form" onSubmit={handleSubmit}>
        <fieldset className="auth-fields">
          <legend>Account details</legend>
          <div className="auth-grid">
            {accountFields.map(({ name, label, ...inputProps }) => (
              <label className={name === 'password' ? 'auth-field auth-full' : 'auth-field'} key={name}>
                {label}
                <input name={name} value={formData[name]} onChange={handleChange} required {...inputProps} />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="auth-fields">
          <legend>Profile details</legend>
          <div className="auth-grid">
            {nameFields.map(({ name, label, autoComplete }) => (
              <label className="auth-field" key={name}>
                {label}
                <input name={name} value={formData[name]} onChange={handleChange} autoComplete={autoComplete} required />
              </label>
            ))}
            <label className="auth-field">
              Date of birth
              <input
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleChange}
                aria-invalid={Boolean(dobWarning)}
                aria-describedby={dobWarning ? 'dob-warning' : undefined}
                required
              />
              {dobWarning && <span className="auth-field-error" id="dob-warning">{dobWarning}</span>}
            </label>
            <label className="auth-field">
              Age
              <input name="age" type="number" value={formData.age} readOnly placeholder="From date of birth" />
            </label>
            <label className="auth-field">
              Gender
              <select name="gender" value={formData.gender} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
            <label className="auth-field">
              <span>Nickname <span className="auth-hint">(optional)</span></span>
              <input name="nickname" value={formData.nickname} onChange={handleChange} autoComplete="nickname" />
            </label>
            <label className="auth-field auth-full">
              <span>About me <span className="auth-hint">(optional)</span></span>
              <textarea name="bio" rows={3} value={formData.bio} onChange={handleChange} />
            </label>

            <div className="auth-avatar auth-full">
              {avatarPreview && <img src={avatarPreview} alt="" className="auth-avatar-preview" />}
              <div className="auth-avatar-field">
                <label htmlFor="avatarInput">
                  Profile photo <span className="auth-hint">(optional)</span>
                </label>
                <input
                  ref={avatarInputRef}
                  id="avatarInput"
                  name="avatarInput"
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={handleChange}
                  aria-describedby="avatar-hint"
                />
                <p className="auth-hint" id="avatar-hint">JPEG or PNG, up to 10 MB.</p>
              </div>
              {formData.avatarInput && (
                <button className="auth-remove" type="button" onClick={removeAvatar}>Remove photo</button>
              )}
            </div>
          </div>
        </fieldset>

        <button className="social-button auth-submit" type="submit" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthPage>
  );
}
