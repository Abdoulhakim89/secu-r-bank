import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="font-sans text-slate-800">
      {/* Nav */}
      <header className="border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-lg font-bold tracking-tight text-slate-900">Secura Bank</span>
          <nav className="flex items-center gap-6 text-sm">
            <Link to="/team" className="text-slate-600 hover:text-slate-900">Team</Link>
            <Link to="/login" className="text-slate-600 hover:text-slate-900">Login</Link>
            <Link to="/signup" className="bg-slate-900 text-white rounded px-4 py-2 hover:bg-slate-700">
              Open an account
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500 mb-3">
          Secura Bank
        </p>
        <h1 className="text-4xl font-bold text-slate-900 max-w-2xl mb-4">
          Banking built on trust, wherever you are.
        </h1>
        <p className="text-lg text-slate-600 max-w-xl mb-8">
          Secura Bank offers simple, reliable accounts for everyday life — open an
          account in minutes and manage your money with confidence.
        </p>
        <div className="flex gap-3">
          <Link to="/signup" className="bg-slate-900 text-white rounded px-5 py-3 hover:bg-slate-700">
            Open an account
          </Link>
          <Link to="/login" className="border border-slate-300 rounded px-5 py-3 hover:bg-slate-50">
            Log in
          </Link>
        </div>
      </section>

      {/* Location & Team */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Who we are</h2>
            <p className="text-slate-600 mb-4">
              Secura Bank was founded to make everyday banking straightforward —
              clear accounts, fast transfers, and a team that actually answers
              the phone.
            </p>
            <p className="text-slate-600 mb-6">
              Our team combines decades of experience in retail banking and
              financial technology to keep your accounts secure and easy to use.
            </p>
            <Link to="/team" className="text-slate-900 font-medium underline">
              Meet the team
            </Link>
          </div>
          <div className="bg-slate-200 rounded-lg h-64 flex items-center justify-center text-slate-400 text-sm">
            (branch photo placeholder)
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-2xl font-bold text-slate-900 mb-8">Our services</h2>
        <div className="grid sm:grid-cols-3 gap-8">
          {[
            { title: 'Everyday accounts', desc: 'No-fee checking accounts with instant transfers between members.' },
            { title: 'Savings', desc: 'Set money aside and track your balance anytime, anywhere.' },
            { title: 'Transfers', desc: 'Send funds to any Secura Bank account using just their account number.' },
          ].map((s) => (
            <div key={s.title}>
              <h3 className="font-semibold text-slate-900 mb-2">{s.title}</h3>
              <p className="text-slate-600 text-sm">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <footer className="bg-slate-900 text-slate-300 py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between gap-6">
          <div>
            <p className="text-white font-semibold mb-1">Secura Bank</p>
            <p className="text-sm">Please contact us for any inquiries.</p>
          </div>
          <div className="text-sm">
            <p className="text-white font-medium mb-1">General inquiries</p>
            <p>info@secu-r-bank.se</p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-6 mt-8 pt-6 border-t border-slate-700 text-xs text-slate-500">
          © 2026 Secura Bank. A fictional institution for demonstration purposes only.
        </div>
      </footer>
    </div>
  );
}