import { Link } from 'react-router-dom';
import logo_2 from "../assets/logo_2.png"
import branch_pic from "../assets/branch.jpg"

export default function Home() {
  return (
    <div className="font-sans text-slate-800">
      <header className="border-b border-brand-ink/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className='flex items-center'>
            <img src={logo_2} alt="logo" className='w-55'/>
          </div>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link to="/team" className="text-brand-gray hover:text-brand-ink">Team</Link>
            <Link to="/login" className="text-brand-gray hover:text-brand-ink">Login</Link>
            <Link to="/signup" className="bg-brand-ink text-white rounded-lg px-4 py-2 hover:bg-slate-800">
              Open an account
            </Link>
          </nav>
        </div>
      </header>

      <section className="bg-gradient-to-br from-brand-mint to-brand-sky">
        <div className="max-w-6xl mx-auto px-6 py-24">
          <p className="text-sm font-bold uppercase tracking-wide text-brand-green-dark mb-3 animate-fade-up">
             Secu-r Bank
          </p>
          <h1
            className="text-5xl font-semibold text-brand-ink max-w-2xl mb-4 animate-fade-up"
            style={{ animationDelay: '0.1s' }}
          >
            Banking built on trust, wherever you are.
          </h1>
          <p
            className="text-lg text-slate-700 max-w-xl mb-8 animate-fade-up"
            style={{ animationDelay: '0.2s' }}
          >
            Secu-r Bank offers simple, reliable accounts for everyday life. Open an
            account in minutes and manage your money with confidence.
          </p>
          <div className="flex gap-3 animate-fade-up" style={{ animationDelay: '0.3s' }}>
            <Link
              to="/signup"
              className="bg-brand-ink text-white font-semibold rounded-lg px-6 py-3 hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200"
            >
              Open an account
            </Link>
            <Link
              to="/login"
              className="border border-brand-ink/20 text-brand-ink font-semibold rounded-lg px-6 py-3 hover:bg-white/50 hover:-translate-y-0.5 transition-all duration-200"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-20">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl font-bold text-brand-ink mb-4">Who we are</h2>
            <p className="text-slate-600 mb-4">
              Secu-r Bank was founded to make everyday banking straightforward,
              clear accounts, fast transfers, and a team that actually answers
              the phone.
            </p>
            <p className="text-slate-600 mb-6">
              Our team combines decades of experience in retail banking and
              financial technology to keep your accounts secure and easy to use.
            </p>
            <Link to="/team" className="text-brand-green-dark font-semibold underline">
              Meet the team
            </Link>
          </div>
          <div className="bg-gradient-to-br from-brand-mint to-brand-sky rounded-xl h-64 flex items-center justify-center text-brand-ink/50 text-sm">
            <img src={branch_pic} alt="branch pic" className='rounded-2xl'/>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-2xl font-bold text-brand-ink mb-8">Our services</h2>
        <div className="grid sm:grid-cols-3 gap-8">
          {[
            { title: 'Everyday accounts', desc: 'No-fee checking accounts with instant transfers between members.' },
            { title: 'Savings', desc: 'Set money aside and track your balance anytime, anywhere.' },
            { title: 'Transfers', desc: 'Send funds to any Secu-r Bank account using just their account number.' },
          ].map((s) => (
            <div
              key={s.title}
              className="flex items-start gap-2 p-2 rounded-lg hover:-translate-y-1 transition-transform duration-200"
            >
              <span className="text-brand-green-dark font-bold text-lg leading-none mt-0.5">›</span>
              <div>
                <h3 className="font-semibold text-brand-ink mb-1">{s.title}</h3>
                <p className="text-slate-600 text-sm">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-brand-ink text-slate-300 py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between gap-6">
          <div>
            <p className="text-white font-semibold mb-1">Secu-r Bank</p>
            <p className="text-sm">Please contact us for any inquiries.</p>
          </div>
          <div className="text-sm">
            <p className="text-white font-medium mb-1">General inquiries</p>
            <p>info@securbank.se</p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-6 mt-8 pt-6 border-t border-slate-700 text-xs text-slate-500">
          © 2026 Secu-r Bank. A fictional institution for demonstration purposes only.
        </div>
      </footer>
    </div>
  );
}