import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail, MapPin, User, Shield, Monitor } from 'lucide-react';
import { AGENCY } from '@/constants/officials';

export function Navbar() {
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-xl font-bold text-secondary tracking-tight">ANG</div>
              <div className="text-xs uppercase tracking-widest text-primary font-semibold">Digital Business Cards</div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/cards"
              className={`text-sm font-medium transition-colors ${
                location.pathname === '/cards' ? 'text-primary' : 'text-secondary hover:text-primary'
              }`}
            >
              Official Cards
            </Link>
            <Link
              to="/admin"
              className={`text-sm font-medium transition-colors ${
                location.pathname.startsWith('/admin') ? 'text-primary' : 'text-secondary hover:text-primary'
              }`}
            >
              Admin Panel
            </Link>
          </div>

          <div className="md:hidden">
            <button className="text-secondary hover:text-primary">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
          <div className="text-secondary">
            {AGENCY.fullName} &copy; {new Date().getFullYear()}. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="text-secondary hover:text-primary transition-colors">
              <span className="sr-only">Website</span>
              <Monitor className="w-5 h-5" />
            </a>
            <a href="#" className="text-secondary hover:text-primary transition-colors">
              <span className="sr-only">Contact</span>
              <Shield className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
