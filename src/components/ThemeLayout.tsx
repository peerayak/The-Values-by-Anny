import { ReactNode } from 'react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { LogOut, Leaf, Shield, Sparkles } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';

interface Props {
  children: ReactNode;
  userEmail?: string | null;
  isAdmin?: boolean;
}

export default function ThemeLayout({ children, userEmail, isAdmin }: Props) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Dynamic Background Elements for "Movement" */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div 
          animate={{ 
            y: [0, -15, 0],
            rotate: [0, 5, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-40 -left-10 opacity-[0.03]"
        >
          <Leaf className="w-64 h-64 text-zen-green" />
        </motion.div>
        
        <motion.div 
          animate={{ 
            y: [0, 20, 0],
            rotate: [0, -10, 0]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-40 -right-20 opacity-[0.03]"
        >
          <Sparkles className="w-96 h-96 text-zen-earth" />
        </motion.div>
      </div>

      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="bg-zen-green p-2 rounded-xl">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-black text-zen-slate tracking-tight">THE VALUES</span>
          </Link>

          {userEmail && (
            <div className="flex items-center gap-6">
              <Link to="/dashboard" className="text-sm font-black text-zen-slate hover:text-zen-green transition-colors uppercase tracking-widest hidden sm:block">
                Dashboard
              </Link>
              {isAdmin && (
                <Link to="/admin" className="p-2 bg-zen-slate text-white rounded-xl hover:bg-black transition-colors">
                  <Shield className="w-4 h-4" />
                </Link>
              )}
              <span className="hidden md:block text-sm font-medium text-slate-400">{userEmail}</span>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 text-slate-500 hover:text-red-500 font-bold text-sm transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>
      <main className="flex-1 classroom-bg relative z-10">
        {children}
      </main>
    </div>
  );
}
