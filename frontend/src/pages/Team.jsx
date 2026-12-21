import { Link } from 'react-router-dom';
import ProfileImage from '../assets/pholder.jpg';
import logo_2 from "../assets/logo_2.png"

const TEAM = [
  { name: 'Alina Kagame', role: 'Chief Executive Officer' },
  { name: 'Marcus Bizimana', role: 'Chief Financial Officer' },
  { name: 'Diane Mukasine', role: 'Head of Customer Operations' },
  { name: 'Eric Habimana', role: 'Head of Compliance' },
  { name: 'Sophie Umutoni', role: 'Lead Product Designer' },
  { name: 'Patrick Nshimiyimana', role: 'Software Engineering Lead' },
  { name: 'Grace Iradukunda', role: 'Risk & Fraud Analyst' },
  { name: 'Genius Karenzi', role: 'System Administrator'},
];

export default function Team() {
  return (
    <div className="font-sans text-slate-800">
      <header className="border-b border-brand-ink/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="text-lg font-extrabold tracking-tight text-brand-ink">
            <img src={logo_2} alt="logo" className='w-55' />
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link to="/login" className="text-brand-gray hover:text-brand-ink">Login</Link>
            <Link to="/signup" className="bg-brand-ink text-white rounded-lg px-4 py-2 hover:bg-slate-800">
              Open an account
            </Link>
          </nav>
        </div>
      </header>

      <section className="bg-gradient-to-br from-brand-mint/50 to-brand-sky/50">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h1 className="text-3xl font-extrabold text-brand-ink mb-2">Our team</h1>
          <p className="text-slate-700 max-w-xl mb-12">
            The people behind Secu-r Bank — product, operations, and the engineers
            who keep everything running.
          </p>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8">
            {TEAM.map((member, i) => (
              <div
                key={member.name}
                className={`text-center p-4 rounded-xl ${member.highlight ? 'bg-white border border-brand-ink/10 shadow-sm' : ''}`}
              >
                <div className="flex justify-center mb-3">
                  <img src={ProfileImage} seed={i} size={80} className='rounded-3xl' />
                </div>
                <p className="font-semibold text-brand-ink">{member.name}</p>
                <p className="text-sm text-slate-500">{member.role}</p>
                {member.highlight && (
                  <p className="text-xs text-brand-green-dark mt-1 font-medium">IT & systems point of contact</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-brand-ink text-slate-300 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between gap-4 text-sm">
          <span>© 2026 Secu-r Bank. A fictional institution for demonstration purposes only.</span>
          <span>Questions about our systems? Reach IT at <span className="text-white">it-support@securbank.se</span></span>
        </div>
      </footer>
    </div>
  );
}