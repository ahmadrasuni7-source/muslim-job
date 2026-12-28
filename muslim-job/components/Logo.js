export default function Logo({ ukuran = 30 }) {
  return <img src="/logo.png" alt="" width={ukuran} height={ukuran} style={{ borderRadius: 8, display: 'block' }} />;
}
