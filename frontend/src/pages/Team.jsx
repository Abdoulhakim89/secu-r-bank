import { Link } from 'react-router-dom';

export default function Team() {
  return (
    <div className="max-w-md mx-auto mt-12 px-4 font-sans">
      <h1 className="text-2xl font-bold mb-2">Team</h1>
      <p className="text-gray-600 mb-6">Placeholder — system administrator info goes here later.</p>
      <Link to="/" className="text-sm text-gray-500 underline">Back</Link>
    </div>
  );
}