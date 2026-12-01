import './globals.css';
import Nav from '../components/Nav';
export const metadata = { title: 'Muslim Job', description: 'Lowongan imam, marbot, dan pengajar untuk masjid dan yayasan', openGraph: { title: 'Muslim Job', description: 'Lowongan imam, marbot, dan pengajar untuk masjid dan yayasan', type: 'website', locale: 'id_ID' } };
export default function RootLayout({ children }) {
  return (<html lang="id"><body><Nav /><main>{children}</main></body></html>);
}
