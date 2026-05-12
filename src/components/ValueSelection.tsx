import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ArrowRight, Info, Sparkles, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

const VALUE_POOL = [
  'Authenticity', 'Balance', 'Compassion', 'Courage', 'Creativity',
  'Curiosity', 'Empathy', 'Freedom', 'Gratitude', 'Growth',
  'Harmony', 'Honesty', 'Humility', 'Independence', 'Integrity',
  'Joy', 'Justice', 'Kindness', 'Knowledge', 'Leadership',
  'Loyalty', 'Openness', 'Patience', 'Peace', 'Persistence',
  'Respect', 'Responsibility', 'Security', 'Self-discipline', 'Service',
  'Simplicity', 'Trust', 'Wisdom', 'Health', 'Family'
];

export default function ValueSelection() {
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadProgress() {
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          const data = snap.data();
          if (data.progress?.selectedValues) {
            setSelected(data.progress.selectedValues);
          } else if (data.selectedValues) {
            setSelected(data.selectedValues);
          }
        }
      } catch (e) {
        console.error("Error loading progress:", e);
      } finally {
        setLoading(false);
      }
    }
    loadProgress();
  }, []);

  const toggleValue = (value: string) => {
    setSelected(prev => 
      prev.includes(value) 
        ? prev.filter(v => v !== value) 
        : prev.length < 5 ? [...prev, value] : prev
    );
  };

  const handleProceed = async () => {
    if (selected.length !== 5) return;
    
    setSaving(true);
    try {
      const user = auth.currentUser;
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {
          selectedValues: selected,
          progress: {
            currentStep: 2,
            selectedValues: selected,
            updatedAt: new Date().toISOString()
          },
          rankedValues: [], // Clear old ranking when starting fresh
          isFinalized: false,
          updatedAt: serverTimestamp()
        }, { merge: true });
        
        // Small delay to ensure Firestore sync
        setTimeout(() => {
          navigate('/ranking');
        }, 100);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${auth.currentUser?.uid}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-12 space-y-12 relative classroom-bg min-h-screen">
      {/* Progress Bar */}
      <div className="max-w-md mx-auto mb-8 relative z-10">
        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
          <span>Step 1 of 3</span>
          <span>Selection</span>
        </div>
        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '33%' }}
            className="h-full bg-zen-green"
          />
        </div>
      </div>

      {/* Decorative top element */}
      <div className="absolute top-0 left-0 w-full h-1 overflow-hidden">
        <div className="flex">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-1 flex-1 bg-zen-green" style={{ opacity: (10 - i) / 10 }} />
          ))}
        </div>
      </div>

      <div className="text-center space-y-4 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 bg-zen-green/10 text-zen-green-dark px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest"
        >
          <Sparkles className="w-3 h-3" />
          Round 1: Selection
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-black text-zen-slate tracking-tight">Select your Top 5</h1>
        <p className="text-slate-500 font-medium max-w-xl mx-auto italic leading-relaxed">
          Which 5 values define you most? These will be your foundation for the next round.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {VALUE_POOL.map((value) => {
          const isSelected = selected.includes(value);
          return (
            <button
              key={value}
              disabled={loading || saving}
              onClick={() => toggleValue(value)}
              className={`p-4 rounded-2xl border-2 transition-all duration-300 text-sm font-bold text-center flex items-center justify-center gap-2 group relative overflow-hidden ${
                isSelected 
                  ? 'bg-zen-green border-zen-green text-white shadow-xl shadow-zen-green/20 scale-[1.05]' 
                  : 'bg-white border-slate-100 text-slate-400 hover:border-zen-green/30 hover:text-zen-slate hover:scale-[1.05] hover:shadow-lg active:scale-95'
              }`}
            >
              <div className={`absolute inset-0 bg-zen-green opacity-0 group-hover:opacity-10 transition-opacity ${isSelected ? 'hidden' : 'block'}`} />
              {isSelected && <Check className="w-4 h-4" />}
              {value}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {selected.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-12 left-1/2 -translate-x-1/2 w-full max-w-lg px-6 z-50"
          >
            <div className="bg-zen-slate text-white p-6 rounded-[2rem] shadow-2xl flex items-center justify-between gap-6 border-b-4 border-slate-900">
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Chosen</span>
                <span className="text-xl font-black tracking-tight">{selected.length} / 5</span>
              </div>
              <div className="flex-1 flex gap-2 overflow-hidden px-2">
                {[...Array(5)].map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-3 h-3 rounded-full transition-colors ${i < selected.length ? 'bg-zen-green' : 'bg-slate-700'}`} 
                  />
                ))}
              </div>
              <button 
                onClick={handleProceed}
                disabled={selected.length !== 5 || saving}
                className="bg-zen-green hover:bg-zen-green-dark disabled:bg-slate-700 text-white p-4 rounded-2xl shadow-lg transition-all active:scale-90 flex items-center justify-center min-w-[3.5rem]"
              >
                {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : <ArrowRight className="w-6 h-6" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white/50 border border-slate-100 p-6 rounded-3xl flex items-start gap-4 max-w-2xl mx-auto">
        <div className="bg-zen-cream p-2 rounded-xl">
          <Info className="w-5 h-5 text-zen-earth" />
        </div>
        <p className="text-xs text-slate-400 leading-relaxed font-medium transition-all">
          Once you select exactly 5 values, click the arrow to move to Round 2: Ranking.
        </p>
      </div>
    </div>
  );
}
