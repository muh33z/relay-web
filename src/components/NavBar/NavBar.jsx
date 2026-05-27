import Link from 'next/link';
import './NavBar.css';

export default function NavBar() {
  return (
    <nav id="navbar">
      <div className="navbar_left">
        <Link href="/">
          <img src="/relay.png" alt="Relay logo" className="navbar_logo" />
          <span className="navbar_brand">Relay</span>
        </Link>
      </div>
      <div className="navbar_right">
        <Link href="/login" className="get-started-btn">Get Started</Link>
      </div>
    </nav>
  );
}