import { Link } from 'react-router-dom';
import RobotAvatar from '../assets/pholder.jpg';

const TEAM = [
  { name: 'Alina Kagame', role: 'Chief Executive Officer' },
  { name: 'Marcus Bizimana', role: 'Chief Financial Officer' },
  { name: 'Diane Mukasine', role: 'Head of Customer Operations' },
  { name: 'Eric Habimana', role: 'Head of Compliance' },
  { name: 'Sophie Umutoni', role: 'Lead Product Designer' },
  { name: 'Patrick Nshimiyimana', role: 'Software Engineering Lead' },
  { name: 'Grace Iradukunda', role: 'Risk & Fraud Analyst' },
  { name: 'Genius Karenzi', role: 'System Administrator', highlight: true },
];

export default function Team() {
  return (
    <div className="font-sans text-slate-800">
      <header className="border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="text-lg font-bold tracking-tight text-slate-900">Secura Bank</Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link to="/login" className="text-slate-600 hover:text-slate-900">Login</Link>
            <Link to="/signup" className="bg-slate-900 text-white rounded px-4 py-2 hover:bg-slate-700">
              Open an account
            </Link>
          </nav>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Our team</h1>
        <p className="text-slate-600 max-w-xl mb-12">
          The people behind Secura Bank — product, operations, and the engineers
          who keep everything running.
        </p>

        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8">
          {TEAM.map((member, i) => (
            <div
              key={member.name}
              className={`text-center p-4 rounded-xl ${
                member.highlight ? 'bg-slate-50 border border-slate-200' : ''
              }`}
            >
              <div className="flex justify-center mb-3">
                <img src={RobotAvatar} size={80} className='rounded-3xl'/>
              </div>
              <p className="font-semibold text-slate-900">{member.name}</p>
              <p className="text-sm text-slate-500">{member.role}</p>
              {member.highlight && (
                <p className="text-xs text-slate-400 mt-1">IT & systems point of contact</p>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-slate-900 text-slate-300 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between gap-4 text-sm">
          <span>© 2026 Secura Bank. A fictional institution for demonstration purposes only.</span>
          <span>Questions about our systems? Reach IT at <span className="text-white">it-support@tsbank.se</span></span>
        </div>
      </footer>
    </div>
  );
}