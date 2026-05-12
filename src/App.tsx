import { useEffect, useState, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, getDocs, collection, updateDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase';
import Login from './components/Login';
import Register from './components/Register';
import ForgotPassword from './components/ForgotPassword';
import ValueSelection from './components/ValueSelection';
import ValueRanking from './components/ValueRanking';
import AdminDashboard from './components/AdminDashboard';
import ThemeLayout from './components/ThemeLayout';
import { Loader2, Sparkles, Trophy, ArrowRight, RefreshCcw, Download, Share2, Heart, Shield, GraduationCap, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { toPng } from 'html-to-image';

// Images
// @ts-expect-error
import classroomHero from './assets/images/classroom_values_cards_1778569675141.png';
// @ts-expect-error
import classroomPattern from './assets/images/classroom_abstract_pattern_1778569697091.png';

function Landing({ user, isAdmin, progress }: { user: User | null; isAdmin: boolean; progress: any }) {
  const getButtonText = () => {
    if (!user) return "Create Account";
    if (progress?.currentStep === 2) return "Resume Ranking";
    if (progress?.currentStep === 3) return "View My Results";
    return "Begin My Journey";
  };

  const getButtonLink = () => {
    if (!user) return "/register";
    if (progress?.currentStep === 2) return "/ranking";
    if (progress?.currentStep === 3) return "/dashboard";
    return "/selection";
  };

  return (
    <div className="min-h-screen flex flex-col classroom-bg">
      {/* Top Hero Section */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative h-[450px] md:h-[600px] overflow-hidden rounded-b-[4rem] shadow-2xl"
      >
        <img 
          src={classroomHero} 
          alt="Classroom" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-black/60 flex items-center justify-center p-8">
          <div className="text-center space-y-8 max-w-4xl">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="bg-white/20 backdrop-blur-md p-2 rounded-full w-fit mx-auto border border-white/30"
            >
              <div className="bg-white p-3 rounded-full shadow-lg">
                <GraduationCap className="w-8 h-8 text-zen-green" />
              </div>
            </motion.div>
            
            <motion.h1 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="font-thai font-bold text-white leading-tight drop-shadow-2xl text-center"
              style={{ fontSize: '40pt' }}
            >
              อยากรู้ไหม...<br className="md:hidden" />
              ค่านิยมของฉันคืออะไร?
            </motion.h1>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-white/80 font-thai text-xl md:text-2xl font-medium max-w-2xl mx-auto drop-shadow-md"
            >
              ร่วมเดินทางไปกับการค้นพบตัวตน ผ่านเครื่องมือที่ออกแบบมาเพื่อคุณโดยเฉพาะ
            </motion.p>
          </div>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto -mt-20 px-6 relative z-10 w-full">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="zen-card !p-12 text-center shadow-2xl border-none ring-1 ring-black/5"
        >
          <div className="space-y-10">
            <div className="space-y-4">
              <div className="flex justify-center gap-4">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="bg-zen-cream p-4 rounded-3xl"
                >
                  <Sparkles className="w-8 h-8 text-zen-earth" />
                </motion.div>
              </div>
              <h2 className="text-2xl font-black text-zen-slate tracking-tight uppercase">Values Discovery</h2>
              <div className="w-16 h-1 bg-zen-earth/20 mx-auto rounded-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link 
                to={getButtonLink()} 
                className="zen-button zen-button-primary py-6 text-xl flex items-center justify-center gap-3 transition-all hover:scale-105 active:scale-95 group"
              >
                {getButtonText()}
                <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
              </Link>
              {!user ? (
                <Link 
                  to="/login" 
                  className="zen-button bg-slate-100 text-slate-600 hover:bg-slate-200 py-6 text-xl flex items-center justify-center gap-3 transition-all"
                >
                  Sign In
                </Link>
              ) : (
                <Link 
                  to="/dashboard" 
                  className="zen-button bg-zen-cream text-zen-earth hover:bg-zen-cream/80 py-6 text-xl flex items-center justify-center gap-3 transition-all"
                >
                  Dashboard
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Shared Movement Decoration Section */}
      <div className="py-24 space-y-20 relative overflow-hidden">
        <motion.div
           animate={{ 
             x: [0, 100, 0],
             y: [0, -50, 0],
             rotate: [0, 5, 0]
           }}
           transition={{ duration: 20, repeat: Infinity }}
           className="absolute top-0 left-0 w-64 h-64 bg-zen-green/5 blur-3xl rounded-full"
        />
        
        <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-3 gap-8">
          {[
            { icon: Heart, label: "Empathy", text: "เข้าใจตนเองและผู้อื่น" },
            { icon: Trophy, label: "Excellence", text: "มุ่งมั่นสู่ความเป็นเลิศ" },
            { icon: Shield, label: "Integrity", text: "ยึดมั่นในความถูกต้อง" }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
              className="bg-white/50 backdrop-blur-sm p-8 rounded-[2.5rem] text-center border border-white/50 shadow-lg"
            >
              <div className="bg-zen-cream w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                <item.icon className="w-8 h-8 text-zen-earth" />
              </div>
              <h3 className="font-black text-zen-slate text-lg uppercase tracking-widest mb-2">{item.label}</h3>
              <p className="text-slate-500 font-thai">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Hero / Decoration */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="mt-auto relative h-[400px] overflow-hidden rounded-t-[4rem] group"
      >
        <img 
          src={classroomHero} 
          alt="Classroom Footer" 
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-[2px] opacity-40 grayscale group-hover:grayscale-0 group-hover:scale-100 transition-all duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-transparent flex flex-col items-center justify-center p-12 text-center">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="space-y-6"
          >
            <p className="text-zen-slate font-thai text-2xl font-bold max-w-xl">
              "เพราะค่านิยมคือเข็มทิศ ที่จะนำทางพาคุณไปสู่ความสำเร็จที่แท้จริง"
            </p>
            <div className="flex items-center justify-center gap-3 text-slate-400">
               <Sparkles className="w-5 h-5 text-zen-earth" />
               <span className="font-black uppercase tracking-[0.3em] text-xs">The Values by Anny</span>
               <Sparkles className="w-5 h-5 text-zen-earth" />
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

function Dashboard({ user, isAdmin, progress }: { user: User; isAdmin: boolean; progress: any }) {
  const [userValues, setUserValues] = useState<string[] | null>(null);
  const [isFinalized, setIsFinalized] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const captureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        if (userSnap.exists()) {
          const data = userSnap.data();
          if (data.rankedValues && data.rankedValues.length === 5) {
            setUserValues(data.rankedValues);
            setIsFinalized(!!data.isFinalized);
            
            // Trigger celebration if just arrived
            confetti({
              particleCount: 150,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#2F5233', '#94C973', '#FFD700']
            });
          }
        }

        // Fetch all users for summary stats
        const usersSnap = await getDocs(collection(db, 'users'));
        setAllUsers(usersSnap.docs.map(d => d.data()));

      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [user.uid]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        isFinalized: true,
        updatedAt: serverTimestamp()
      });
      setIsFinalized(true);
      
      // Refresh global stats after saving
      const usersSnap = await getDocs(collection(db, 'users'));
      setAllUsers(usersSnap.docs.map(d => d.data()));

      confetti({
        particleCount: 100,
        spread: 50,
        origin: { y: 0.8 }
      });
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const getStats = () => {
    const stats: Record<number, Record<string, number>> = {
      0: {}, 1: {}, 2: {}, 3: {}, 4: {}
    };

    allUsers.forEach(u => {
      if (u.rankedValues && u.rankedValues.length === 5) {
        u.rankedValues.forEach((val: string, index: number) => {
          stats[index][val] = (stats[index][val] || 0) + 1;
        });
      }
    });

    return Object.entries(stats).map(([index, counts]) => {
      const sorted = Object.entries(counts).sort((a, b) => (b[1] as number) - (a[1] as number));
      return {
        rank: parseInt(index) + 1,
        topValue: sorted[0]?.[0] || 'N/A',
        count: sorted[0]?.[1] || 0,
      };
    });
  };

  const rankStats = getStats();

  const handleDownload = async () => {
    if (!captureRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(captureRef.current, { cacheBust: true, backgroundColor: '#FFFFFF' });
      const link = document.createElement('a');
      link.download = 'my-core-values.png';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('oops, something went wrong!', err);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20 min-h-screen">
        <Loader2 className="w-8 h-8 text-zen-green animate-spin" />
      </div>
    );
  }

  if (!userValues) {
    return (
      <div className="max-w-xl mx-auto p-12 text-center space-y-8 classroom-bg min-h-screen flex flex-col items-center justify-center">
        <div className="bg-white p-12 rounded-[3rem] shadow-xl space-y-6">
          <div className="bg-zen-cream w-20 h-20 rounded-full flex items-center justify-center mx-auto">
            <Trophy className="w-10 h-10 text-slate-300" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-zen-slate uppercase tracking-tight">Journey Incomplete</h2>
            <p className="text-slate-500 italic">You haven't finished your values discovery yet.</p>
          </div>
          <Link 
            to={progress?.currentStep === 2 ? "/ranking" : "/selection"} 
            className="zen-button zen-button-primary w-full py-4 flex items-center justify-center gap-2"
          >
            {progress?.currentStep === 2 ? "Continue to Ranking" : "Start Selection"}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-12 mb-20 overflow-hidden classroom-bg min-h-screen">
      <div className="space-y-12">
        {/* Progress Bar */}
        <div className="max-w-md mx-auto mb-8 relative z-10">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
            <span>Step 3 of 3</span>
            <span>Finalized</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: '66%' }}
              animate={{ width: '100%' }}
              className="h-full bg-zen-green"
            />
          </div>
        </div>

        {isAdmin && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex justify-end"
          >
            <Link to="/admin" className="inline-flex items-center gap-2 bg-zen-slate text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-black transition-colors shadow-lg">
              <Shield className="w-3 h-3" />
              Admin Dashboard
            </Link>
          </motion.div>
        )}
        <div ref={captureRef} className="bg-white p-8 md:p-16 rounded-[3rem] shadow-xl border border-slate-50 relative overflow-hidden">
          {/* Artistic Background Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-zen-green/5 rounded-full -mr-20 -mt-20 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-zen-earth/5 rounded-full -ml-20 -mb-20 blur-3xl" />
          
          {/* Animated North Stars Decor */}
          <motion.div 
            animate={{ 
              opacity: [0.2, 0.5, 0.2],
              scale: [0.8, 1.2, 0.8]
            }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute top-20 left-10 text-zen-green opacity-20 pointer-events-none"
          >
            <Star className="w-8 h-8 fill-current" />
          </motion.div>
          
          <motion.div 
            animate={{ 
              opacity: [0.2, 0.4, 0.2],
              scale: [1.2, 0.8, 1.2]
            }}
            transition={{ duration: 4, repeat: Infinity, delay: 1 }}
            className="absolute bottom-40 right-10 text-zen-earth opacity-20 pointer-events-none"
          >
            <Star className="w-12 h-12 fill-current" />
          </motion.div>

          <motion.div 
            animate={{ 
              opacity: [0.1, 0.3, 0.1],
              scale: [0.5, 1.5, 0.5]
            }}
            transition={{ duration: 5, repeat: Infinity, delay: 2 }}
            className="absolute top-1/2 right-1/4 text-zen-green opacity-10 pointer-events-none"
          >
            <Star className="w-4 h-4 fill-current" />
          </motion.div>

          <motion.div 
            animate={{ 
              opacity: [0.1, 0.2, 0.1],
              y: [0, -20, 0]
            }}
            transition={{ duration: 6, repeat: Infinity }}
            className="absolute top-1/3 left-1/4 text-zen-earth opacity-10 pointer-events-none"
          >
            <Star className="w-6 h-6 fill-current" />
          </motion.div>

          <motion.div 
            animate={{ 
              rotate: 360
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-10 -left-10 text-zen-green/5 pointer-events-none"
          >
            <Sparkles className="w-40 h-40" />
          </motion.div>

          <div className="relative space-y-12 text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-zen-earth/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-inner relative overflow-hidden group">
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 90, 0],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 bg-radial from-zen-earth/20 to-transparent"
                />
                <Star className="w-12 h-12 text-zen-earth fill-zen-earth" />
              </div>
              <div className="space-y-4">
                <span className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-zen-green-dark bg-zen-green/10 px-6 py-2 rounded-full inline-block">
                  Congratulations....You already discovered your 'North Star' for your life journey
                </span>
                <h1 className="text-4xl md:text-6xl font-black text-zen-slate tracking-tight uppercase">My Core Values</h1>
                <div className="w-24 h-1 bg-zen-earth/20 mx-auto rounded-full" />
              </div>
            </motion.div>

            <div className="grid gap-4 max-w-md mx-auto text-left">
              {userValues.map((val, i) => (
                <motion.div 
                  key={val}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6 group hover:border-zen-green/30 transition-all hover:scale-[1.05] hover:shadow-lg"
                >
                  <div className="relative">
                    <span className="w-12 h-12 rounded-2xl bg-zen-green text-white flex items-center justify-center font-black text-lg shrink-0 shadow-lg shadow-zen-green/20">
                      {i + 1}
                    </span>
                  </div>
                  <span className="text-3xl font-black text-zen-slate tracking-tight">{val}</span>
                </motion.div>
              ))}
            </div>

            <div className="pt-12 text-center space-y-4 border-t border-slate-100">
              <div className="flex items-center justify-center gap-2 text-slate-300">
                <Heart className="w-4 h-4 fill-current" />
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Branded Experience</span>
              </div>
              <h3 className="text-xl md:text-2xl font-black text-zen-slate italic">
                "Approved by Anny, The Values"
              </h3>
            </div>
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          {isFinalized ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
              <button 
                onClick={handleDownload}
                disabled={downloading}
                className="zen-button zen-button-primary px-8 py-4 flex items-center gap-3 w-full sm:w-auto justify-center"
              >
                {downloading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                Save Picture
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4 w-full">
              <button 
                onClick={handleSave}
                disabled={saving}
                className="zen-button zen-button-primary px-12 py-5 text-xl font-black w-full shadow-2xl shadow-zen-green/30 flex items-center justify-center gap-3"
              >
                {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                  <>
                    Save & View Summary
                    <Sparkles className="w-6 h-6" />
                  </>
                )}
              </button>
            </div>
          )}
        </motion.div>

        {/* Social / Summary Stats Section */}
        <AnimatePresence>
          {isFinalized && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12 pt-12"
            >
              <div className="text-center space-y-4">
                <h2 className="text-3xl font-black text-zen-slate tracking-tight uppercase">Community Insights</h2>
                <p className="text-slate-500 italic">How your values compare with others</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {rankStats.map((stat) => (
                  <div key={stat.rank} className="zen-card !p-6 space-y-4 text-center border-t-4 border-zen-green">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global #1 for Rank {stat.rank}</span>
                    <div className="text-lg font-black text-zen-slate truncate">{stat.topValue}</div>
                    <div className="text-xs font-bold text-zen-green bg-zen-green/5 py-1 rounded-full">{stat.count} Mentions</div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<any>(null);

  useEffect(() => {
    let unsubscribeDoc: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      
      if (unsubscribeDoc) {
        unsubscribeDoc();
        unsubscribeDoc = null;
      }

      if (authUser) {
        const isBootstrapAdmin = authUser.email === 'peeraya.k@bu.ac.th';
        
        // Listen for real-time changes to the user document
        unsubscribeDoc = onSnapshot(doc(db, 'users', authUser.uid), (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            setIsAdmin(isBootstrapAdmin || data.role === 'admin');
            setProgress(data.progress || null);
          } else {
            setIsAdmin(isBootstrapAdmin);
            setProgress(null);
          }
          setLoading(false);
        }, (err) => {
          console.error("Error listening to user doc:", err);
          setIsAdmin(isBootstrapAdmin);
          setLoading(false);
        });
      } else {
        setIsAdmin(false);
        setProgress(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zen-cream">
        <Loader2 className="w-12 h-12 text-zen-green animate-spin" />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={user ? <Navigate to="/dashboard" /> : <Login />} 
        />
        <Route 
          path="/register" 
          element={user ? <Navigate to="/dashboard" /> : <Register />} 
        />
        <Route 
          path="/forgot-password" 
          element={user ? <Navigate to="/dashboard" /> : <ForgotPassword />} 
        />
        <Route 
          path="/selection" 
          element={
            user ? (
              <ThemeLayout userEmail={user.email} isAdmin={isAdmin}>
                <ValueSelection />
              </ThemeLayout>
            ) : (
              <Navigate to="/login" />
            )
          } 
        />
        <Route 
          path="/ranking" 
          element={
            user ? (
              <ThemeLayout userEmail={user.email} isAdmin={isAdmin}>
                <ValueRanking />
              </ThemeLayout>
            ) : (
              <Navigate to="/login" />
            )
          } 
        />
        <Route 
          path="/admin" 
          element={
            user && isAdmin ? (
              <ThemeLayout userEmail={user.email} isAdmin={isAdmin}>
                <AdminDashboard />
              </ThemeLayout>
            ) : (
              <Navigate to="/" />
            )
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            user ? (
              <ThemeLayout userEmail={user.email} isAdmin={isAdmin}>
                <Dashboard user={user} isAdmin={isAdmin} progress={progress} />
              </ThemeLayout>
            ) : (
              <Navigate to="/login" />
            )
          } 
        />
        <Route 
          path="/" 
          element={<Landing user={user} isAdmin={isAdmin} progress={progress} />} 
        />
      </Routes>
    </Router>
  );
}
