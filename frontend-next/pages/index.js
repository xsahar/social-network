import Head from 'next/head';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { useSession } from '../hooks/useSession';
import { useWebSocketContext } from '../contexts/WebSocketContext';

export default function MainPage() {
  const router = useRouter();
  const { user, loading } = useSession();
  const { onlineUsers } = useWebSocketContext();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading) return <Layout />;
  if (!user) return null;

  const online = onlineUsers.filter(member => member.id !== user.userID);

  return (
    <Layout>
      <Head><title>Dashboard | SocialNet</title></Head>
      <div className="social-dashboard">
        <header className="dashboard-heading">
          <h1>{user.username ? `Welcome back, ${user.username}` : 'Welcome back'}</h1>
          <Link className="social-button" href="/createPost">Create post</Link>
        </header>

        <div className="dashboard-columns">
          <section className="dashboard-shortcuts" aria-label="Explore SocialNet">
            <Link className="dashboard-shortcut" href="/posts">
              <h2>Posts</h2>
              <p>Read and reply to posts from your network.</p>
              <span className="dashboard-card-link" aria-hidden="true">View posts →</span>
            </Link>
            <Link className="dashboard-shortcut" href="/groups">
              <h2>Groups</h2>
              <p>Browse communities, discussions, and events.</p>
              <span className="dashboard-card-link" aria-hidden="true">Explore groups →</span>
            </Link>
          </section>

          <aside className="dashboard-online" aria-labelledby="dashboard-online-title">
            <h2 id="dashboard-online-title">Online now <span>({online.length})</span></h2>
            {online.length > 0 ? (
              <ul className="dashboard-online-list">
                {online.map(member => (
                  <li key={member.id}>
                    <span className="dashboard-online-dot" aria-hidden="true" />
                    <span>{member.username}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No other members are online right now.</p>
            )}
            <Link className="dashboard-card-link" href="/users">Find people →</Link>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
