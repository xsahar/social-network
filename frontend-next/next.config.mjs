import { backendUrl } from './lib/backend.mjs';

const browserEndpoints = [
  '/get-chat-history',
  '/create-event',
  '/groups/create-post',
  '/groups/likes',
  '/groups/dislikes',
  '/groups/events/vote',
  '/groups/comments',
  '/groups/:groupId/events',
  '/groups/:groupId/posts/:postId/comments',
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  async rewrites() {
    return {
      afterFiles: [
        ...browserEndpoints.map((path) => ({
          source: '/backend' + path,
          destination: backendUrl(path),
        })),
        { source: '/ws', destination: backendUrl('/ws') },
      ],
      // Serve existing public images from Next first, then try uploads in Go.
      fallback: [
        { source: '/img/:path*', destination: backendUrl('/img/:path*') },
      ],
    };
  },
};

export default nextConfig;
