import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="max-w-md mx-auto mt-12 px-4 font-sans">
      <h1 className="text-2xl font-bold mb-2">Lab Bank</h1>
      <p className="text-gray-600 mb-6">Simple interface for testing the backend endpoints.</p>
      <nav className="flex flex-col gap-2">
        <Link to="/login" className="border rounded px-4 py-2 hover:bg-gray-100 text-center">Login</Link>
        <Link to="/signup" className="border rounded px-4 py-2 hover:bg-gray-100 text-center">Create account</Link>
        <Link to="/team" className="border rounded px-4 py-2 hover:bg-gray-100 text-center">Team</Link>
        <Link to="/admin" className="border rounded px-4 py-2 hover:bg-gray-100 text-center">Admin</Link>
      </nav>
    </div>
  );
}