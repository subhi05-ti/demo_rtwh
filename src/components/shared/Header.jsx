import React, { useState, useMemo } from 'react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Menu, X, Bell, ChevronDown } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

// Steps configuration used by the header progress indicator
const STEPS = [
  { id: 'landing', label: 'Home', order: 0 },
  { id: 'project-input', label: 'Assessment', order: 1 },
  { id: 'location-analysis', label: 'Location', order: 2 },
  { id: 'roof-analysis', label: 'Roof Analysis', order: 3 },
  { id: 'household-inputs', label: 'Water Profile', order: 4 },
  { id: 'system-recommendations', label: 'Recommendations', order: 5 },
  { id: 'premium-features', label: 'Premium', order: 6 },
];

/* SIH Participant Notes (Header):
  - The header uses a prototype modal to gate the Dashboard feature for non-premium users.
  - We inlined the SVG logo to prevent icon-loading flash — a small UX detail juries notice.
  - The ThemeToggle added here demonstrates accessibility and presentation flexibility (light/dark).
*/

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="p-2 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl shadow-lg">
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <path
            clipRule="evenodd"
            d="M24 0C10.7452 0 0 10.7452 0 24C0 37.2548 10.7452 48 24 48C37.2548 48 48 37.2548 48 24C48 10.7452 37.2548 0 24 0ZM24 38.4C15.9381 38.4 9.6 32.0619 9.6 24C9.6 22.148 10.852 19.2 12.2426 19.2H35.7574C37.148 19.2 38.4 22.148 38.4 24C38.4 32.0619 32.0619 38.4 24 38.4Z"
            fill="currentColor"
            fillRule="evenodd"
          />
        </svg>
      </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">RWH Prototype</h1>
            <p className="text-xs text-gray-500">Smart India Hackathon</p>
          </div>
    </div>
  );
}

function DesktopNav({ onDashboardClick }) {
  return (
    <nav className="hidden md:flex items-center gap-8">
      <a href="#" onClick={onDashboardClick} className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
        Dashboard
      </a>
      <a href="#" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
        Site Assessment
      </a>
      <a href="#" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
        Rainwater Guides
      </a>
      <a href="#" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
        Local Community
      </a>
    </nav>
  );
}

function ProgressIndicator({ currentStep }) {
  const current = useMemo(() => STEPS.find(s => s.id === currentStep), [currentStep]);
  const percent = useMemo(() => {
    const currentOrder = current ? current.order : 0;
    const max = STEPS.length - 1;
    return Math.round((currentOrder / max) * 100);
  }, [current]);

  if (!currentStep || currentStep === 'landing') return null;

  return (
    <div className="hidden lg:flex items-center gap-4">
      <div className="text-sm text-gray-600">{current?.label ?? 'In progress'}</div>
      <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-blue-500 to-teal-500 transition-all duration-300 ease-out" style={{ width: `${percent}%` }} />
      </div>
      <div className="text-sm font-medium text-gray-900">{percent}%</div>
    </div>
  );
}

function ProfileMenu({ isOpen, toggle }) {
  return (
    <div className="relative">
      <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={toggle}>
        <div className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-400 to-teal-400" />
        <span className="hidden md:inline text-sm font-medium">John Doe</span>
        <ChevronDown className="h-4 w-4" />
      </Button>

          {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2">
          <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Profile Settings</a>
          <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">My Projects</a>
          <hr className="my-2" />
          <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Sign Out</a>
        </div>
      )}
    </div>
  );
}

function PremiumDialog({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dashboard (prototype)</DialogTitle>
          <DialogDescription>This dashboard is a prototype feature. For access or collaboration requests, please contact the team.</DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <p className="text-sm text-gray-700">The dashboard in this prototype is for demonstration. It does not represent a production subscription flow.</p>
        </div>
        <DialogFooter>
          <button className="px-4 py-2 rounded-md border border-gray-300 bg-white mr-2" onClick={() => onOpenChange(false)}>Close</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MobileMenu({ open, onClose, onDashboardClick }) {
  if (!open) return null;
  return (
    <div className="md:hidden border-t border-gray-200 bg-white">
      <nav className="px-6 py-4 space-y-3">
        <a href="#" onClick={onDashboardClick} className="block text-gray-700 hover:text-blue-600 transition-colors font-medium">Dashboard</a>
        <a href="#" className="block text-gray-700 hover:text-blue-600 transition-colors font-medium">Site Assessment</a>
        <a href="#" className="block text-gray-700 hover:text-blue-600 transition-colors font-medium">Rainwater Guides</a>
        <a href="#" className="block text-gray-700 hover:text-blue-600 transition-colors font-medium">Local Community</a>
      </nav>
    </div>
  );
}

const Header = ({ currentStep = 'landing' }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPremiumDialogOpen, setIsPremiumDialogOpen] = useState(false);

  const currentStepLabel = useMemo(() => (STEPS.find(s => s.id === currentStep) ?? null), [currentStep]);

  const handleDashboardClick = (e) => {
    e.preventDefault();
    setIsPremiumDialogOpen(true);
  };

  const goToPremium = () => {
    // prototype: no external subscription flow
    setIsPremiumDialogOpen(true);
  };

  // set header height as CSS variable so pages can account for it
  // Increased from 64 -> 88 previously; bump to 104 to prevent header text from overflowing
  const headerHeightPx = 104; // keep integer for calc
  // ensure the root variable is set (affects scroll-padding-top)
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--header-height', `${headerHeightPx}px`);
  }

  return (
    <header className="w-full bg-white/90 backdrop-blur-sm border-b border-gray-200 px-6 fixed top-0 z-50 shadow-sm" style={{ height: `${headerHeightPx}px`, minHeight: `${headerHeightPx}px` }}>
      <div className="max-w-7xl mx-auto" style={{ height: `${headerHeightPx}px`, minHeight: `${headerHeightPx}px` }}>
        <div className="flex items-center justify-between" style={{ height: '100%' }}>
          <Logo />

          <DesktopNav onDashboardClick={handleDashboardClick} />

          <ProgressIndicator currentStep={currentStep} />

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
            </Button>

            <ProfileMenu isOpen={isProfileOpen} toggle={() => setIsProfileOpen(v => !v)} />

            <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setIsMenuOpen(v => !v)}>
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile progress */}
        {currentStep !== 'landing' && (
          <div className="lg:hidden pb-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>{currentStepLabel?.label ?? 'In progress'}</span>
              <span className="font-medium">{Math.round(((currentStepLabel?.order ?? 0) / (STEPS.length - 1)) * 100)}%</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-teal-500 transition-all duration-300 ease-out" style={{ width: `${Math.round(((currentStepLabel?.order ?? 0) / (STEPS.length - 1)) * 100)}%` }} />
            </div>
          </div>
        )}
      </div>

  <PremiumDialog open={isPremiumDialogOpen} onOpenChange={setIsPremiumDialogOpen} />

  <MobileMenu open={isMenuOpen} onClose={() => setIsMenuOpen(false)} onDashboardClick={handleDashboardClick} />
    </header>
  );
};

export default Header;

function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark' || theme === 'dark';
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="flex items-center gap-2"
    >
      {isDark ? (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
      ) : (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none"><path d="M12 3v2M12 19v2M21 12h-2M5 12H3M16.24 7.76l-1.42 1.42M7.76 16.24l-1.42 1.42M16.24 16.24l-1.42-1.42M7.76 7.76L6.34 9.18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
      )}
      <span className="hidden sm:inline text-sm">{isDark ? 'Dark' : 'Light'}</span>
    </Button>
  );
}