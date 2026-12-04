import Head from 'next/head';
import Link from 'next/link';

export default function AuthPage({ title, children, footer, wide = false }) {
  return (
    <main className="auth-page">
      <Head><title>{title} | SocialNet</title></Head>
      <div className={wide ? 'auth-shell auth-shell-wide' : 'auth-shell'}>
        <Link className="social-brand" href="/">
          <span className="social-brand-mark" aria-hidden="true">S</span>
          SocialNet
        </Link>
        <section className="auth-card" aria-labelledby="auth-title">
          <h1 id="auth-title">{title}</h1>
          {children}
          <p className="auth-footer">{footer}</p>
        </section>
      </div>
    </main>
  );
}
