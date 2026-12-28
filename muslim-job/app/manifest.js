export default function manifest() {
  return {
    name: 'Muslim Job',
    short_name: 'Muslim Job',
    description: 'Lowongan imam, marbot, dan pengajar untuk masjid dan yayasan',
    start_url: '/',
    display: 'standalone',
    background_color: '#f7f5f0',
    theme_color: '#0f6b4a',
    icons: [
      { src: '/logo-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/logo.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
