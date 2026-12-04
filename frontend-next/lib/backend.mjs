export function backendUrl(path) {
  const origin = process.env.BACKEND_URL
    || process.env.NEXT_PUBLIC_BACKEND_URL
    || 'http://localhost:8080';
  return origin.replace(/\/+$/, '') + path;
}
