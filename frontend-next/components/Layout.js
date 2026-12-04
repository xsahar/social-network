import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSession } from '../hooks/useSession';
import Notifications from './Notifications';

const navigation = [
  { label: 'Posts', href: '/posts' },
  { label: 'Groups', href: '/groups' },
  { label: 'Find people', href: '/users' },
  { label: 'Profile', href: '/myProfile' },
];

export default function Layout({ children }) {
  const { user, loading, logout } = useSession();
  const router = useRouter();

  async function handleLogout() {
    if (await logout()) router.push('/login');
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-text" role="status">Loading…</div>
      </div>
    );
  }

  return (
    <div className="layout-container">
      <header className="social-nav">
        <div className="social-nav-inner">
          <Link className="social-brand" href="/">
            <span className="social-brand-mark" aria-hidden="true">S</span>
            SocialNet
          </Link>

          {user && (
            <nav className="social-nav-links" aria-label="Main">
              {navigation.map(({ href, label }) => (
                <Link key={href} href={href} aria-current={router.pathname === href ? 'page' : undefined}>
                  {label}
                </Link>
              ))}
            </nav>
          )}

          <div className="social-nav-account">
            {user ? (
              <>
                <Notifications />
                {user.username && <span className="social-nav-name">{user.username}</span>}
                <button className="social-nav-signout" type="button" onClick={handleLogout}>Sign out</button>
              </>
            ) : (
              <>
                <Link className="social-nav-signin" href="/login">Sign in</Link>
                <Link className="social-button" href="/signUp">Sign up</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">{children}</main>
    </div>
  );
}
