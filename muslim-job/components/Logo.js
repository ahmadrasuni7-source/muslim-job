export default function Logo({ ukuran = 26 }) {
  return (
    <svg viewBox="0 0 32 32" width={ukuran} height={ukuran} fill="currentColor" aria-hidden="true">
      <path d="M22.5 20.5A10 10 0 1 1 12 6.2a8 8 0 0 0 10.5 14.3z" />
      <path d="M23 5l1.2 2.6 2.8.4-2 2 .5 2.8L23 11.4l-2.5 1.4.5-2.8-2-2 2.8-.4z" />
    </svg>);
}
