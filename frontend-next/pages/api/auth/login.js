import { backendUrl } from '@/lib/backend.mjs';

// pages/api/auth/login.js
export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      // Determine backend URL and forward the login request to it
      // Forward the login request to the Go backend
      const response = await fetch(backendUrl('/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-Proto': req.headers['x-forwarded-proto'] || 'http',
        },
        body: JSON.stringify(req.body),
      });
      
      const data = await response.json();
      
      // Forward any set-cookie headers from the backend
      const setCookieHeader = response.headers.get('set-cookie');
      if (setCookieHeader) {
        res.setHeader('Set-Cookie', setCookieHeader);
      }
      
      res.status(response.status).json(data);
    } catch (error) {
      console.error('Login failed:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}