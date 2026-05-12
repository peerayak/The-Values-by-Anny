import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, ArrowRight, ListOrdered, Loader2, GripVertical } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';

export default function ValueRanking() {
  const [ranked, setRanked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchValues() {
      const user = auth.currentUser;
      if (!user) {
        navigate('/login');
        return;
      }

      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data.selectedValues && data.selectedValues.length === 5) {
            // IF we have rankedValues, it might be from an old session if we just came from selection
            // But ValueSelection now clears rankedValues, so this check is safer.
            if (data.rankedValues && data.rankedValues.length === 5) {
              setRanked(data.rankedValues);
            } else {
              setRanked(data.selectedValues);
            }
          } else {
            navigate('/selection');
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      } finally {
        setLoading(false);
      }
    }
    fetchValues();
  }, [navigate]);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    
    const items = Array.from(ranked);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    setRanked(items);
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      const user = auth.currentUser;
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {
          rankedValues: ranked,
          progress: {
            currentStep: 3,
            rankedValues: ranked,
            updatedAt: new Date().toISOString()
          },
          updatedAt: serverTimestamp()
        }, { merge: true });
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 100);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${auth.currentUser?.uid}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-zen-green animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 md:p-12 space-y-12 classroom-bg min-h-screen">
      {/* Progress Bar */}
      <div className="max-w-md mx-auto mb-8 relative z-10">
        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
          <span>Step 2 of 3</span>
          <span>Ranking</span>
        </div>
        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: '33%' }}
            animate={{ width: '66%' }}
            className="h-full bg-zen-earth"
          />
        </div>
      </div>

      <div className="text-center space-y-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 bg-zen-earth/10 text-zen-earth px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest"
        >
          <ListOrdered className="w-3 h-3" />
          Round 2: Ranking
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-black text-zen-slate tracking-tight">Order of Importance</h1>
        <p className="text-slate-500 font-medium max-w-xl mx-auto leading-relaxed italic">
          Drag and drop your values to rank them from 1 (Most Important) to 5.
        </p>
      </div>

      <div className="space-y-8">
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="values">
            {(provided) => (
              <div 
                {...provided.droppableProps} 
                ref={provided.innerRef}
                className="space-y-4"
              >
                {ranked.map((value, index) => (
                  // @ts-ignore - Special handling for library types
                  <Draggable key={value} draggableId={value} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`flex items-center gap-6 p-6 rounded-[2rem] border-2 transition-all duration-300 group ${
                          snapshot.isDragging 
                            ? 'bg-white border-zen-green shadow-2xl scale-[1.05] z-50' 
                            : 'bg-white border-slate-100 shadow-sm hover:border-zen-green/20 hover:scale-[1.02] hover:shadow-md'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black shrink-0 ${
                          index === 0 ? 'bg-zen-earth text-white' : 'bg-zen-cream text-slate-400'
                        }`}>
                          {index + 1}
                        </div>
                        
                        <div className="flex-1">
                          <span className="text-xl font-black text-zen-slate tracking-tight">{value}</span>
                        </div>

                        <div className="text-slate-200 group-hover:text-slate-400 transition-colors">
                          <GripVertical className="w-6 h-6" />
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

          <div className="flex flex-col gap-4">
            <button
              onClick={handleFinish}
              disabled={saving}
              className="w-full zen-button zen-button-primary flex items-center justify-center gap-3 py-6 text-xl font-black shadow-xl shadow-zen-green/20"
            >
              {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                <>
                  Finalize My Values
                  <Trophy className="w-6 h-6" />
                </>
              )}
            </button>
            <Link 
              to="/selection" 
              className="w-full py-4 text-slate-400 font-bold text-sm hover:text-zen-earth transition-colors flex items-center justify-center gap-2"
            >
              Wait, I want to change my top 5 values
            </Link>
          </div>
          
          <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-6">
            Click and hold the hand grip to move items
          </p>
        </div>
      </div>
    );
}
