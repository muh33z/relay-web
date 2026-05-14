// src/app/page.jsx
export default function LandingPage() {
  return (
    <div>
      <h1>Relay Landing Page</h1>
      {/* Add a link to login so you can actually get to the app */}
      <a href="/login">Login to Relay</a>
      <a href="/dashboard">My Dashboard</a>
    </div>
  );
}