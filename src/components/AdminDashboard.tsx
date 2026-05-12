import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Loader2, Users, ShieldCheck, Search } from 'lucide-react';
import { motion } from 'motion/react';

interface UserProfile {
  id: string;
  email: string;
  role: string;
  rankedValues?: string[];
  selectedValues?: string[];
  createdAt: any;
}

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function fetchUsers() {
      try {
        const q = collection(db, 'users');
        const snap = await getDocs(q);
        const fetchedUsers = snap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as UserProfile[];
        
        // Manual sort to handle missing createdAt fields safely
        const sortedUsers = fetchedUsers.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() || 0;
          const timeB = b.createdAt?.toMillis?.() || 0;
          return timeB - timeA;
        });

        setUsers(sortedUsers);
      } catch (error: any) {
        console.error("Error fetching users:", error);
        // Specifically check for permission issues
        if (error.code === 'permission-denied') {
          console.error("PERMISSION DENIED: You might not be recognized as an admin.");
        }
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate Statistics
  const getStats = () => {
    const stats: Record<number, Record<string, number>> = {
      0: {}, 1: {}, 2: {}, 3: {}, 4: {}
    };

    users.forEach(user => {
      if (user.rankedValues && user.rankedValues.length === 5) {
        user.rankedValues.forEach((val, index) => {
          stats[index][val] = (stats[index][val] || 0) + 1;
        });
      }
    });

    return Object.entries(stats).map(([index, counts]) => {
      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      return {
        rank: parseInt(index) + 1,
        topValue: sorted[0]?.[0] || 'N/A',
        count: sorted[0]?.[1] || 0,
        all: sorted
      };
    });
  };

  const rankStats = getStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-zen-green animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-12 space-y-12 relative classroom-bg min-h-screen">
      {/* Decorative side element */}
      <div className="absolute top-40 -left-4 w-2 h-32 bg-zen-earth rounded-full opacity-20 blur-sm" />
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
        <div className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 bg-zen-earth/10 text-zen-earth px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest"
          >
            <ShieldCheck className="w-3 h-3" />
            Admin Console
          </motion.div>
          <h1 className="text-4xl font-black text-zen-slate tracking-tight">User Discovery Insights</h1>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input 
            type="text" 
            placeholder="Search by email..."
            className="zen-input pl-10 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-6">
        <div className="flex items-center gap-4 text-xs font-black text-slate-400 uppercase tracking-widest px-6">
          <Users className="w-4 h-4" />
          <span>Total Discovery Sessions: {users.length}</span>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">User</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Values Hierarchy (1st → 5th)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-8 py-8">
                    <div className="flex flex-col">
                      <span className="font-bold text-zen-slate">{user.email}</span>
                      <span className="text-[10px] text-slate-400 font-medium lowercase">UID: {user.id.slice(0, 8)}</span>
                    </div>
                  </td>
                  <td className="px-8 py-8">
                    {user.rankedValues ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zen-green/10 text-zen-green-dark text-[10px] font-black uppercase tracking-wider">
                        Ranked
                      </span>
                    ) : user.selectedValues ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-[10px] font-black uppercase tracking-wider">
                        Selected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-400 text-[10px] font-black uppercase tracking-wider">
                        Joined
                      </span>
                    )}
                  </td>
                  <td className="px-8 py-8">
                    <div className="flex flex-wrap gap-2">
                      {(user.rankedValues || user.selectedValues || []).map((val, i) => (
                        <div key={i} className="flex items-center gap-1">
                          <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                            user.rankedValues 
                              ? i === 0 ? 'bg-zen-earth text-white border-zen-earth' : 'bg-zen-cream text-zen-earth border-zen-earth/10'
                              : 'bg-slate-50 text-slate-400 border-slate-100 italic'
                          }`}>
                            {val}
                          </span>
                          {i < 4 && (user.rankedValues || user.selectedValues || []).length > i + 1 && (
                            <span className="text-slate-200 text-[10px]">→</span>
                          )}
                        </div>
                      ))}
                      {(!user.rankedValues && !user.selectedValues) && <span className="text-slate-300 italic text-xs">No data yet</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredUsers.length === 0 && (
            <div className="p-20 text-center space-y-4">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <Search className="w-8 h-8 text-slate-200" />
              </div>
              <p className="text-slate-400 font-medium italic">No users found</p>
            </div>
          )}
        </div>

        {/* Aggregate Statistics Section */}
        <div className="space-y-8 pt-12">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-100" />
            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-slate-400">Aggregate Value Ranking Summary</h2>
            <div className="h-px flex-1 bg-slate-100" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {rankStats.map((stat) => (
              <motion.div 
                key={stat.rank}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: stat.rank * 0.1 }}
                className="zen-card !p-6 space-y-4 relative overflow-hidden group hover:border-zen-green/30"
              >
                <div className="absolute top-0 right-0 p-2 opacity-5">
                  <ShieldCheck className="w-12 h-12" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rank {stat.rank}</span>
                  <div className="text-2xl font-black text-zen-slate tracking-tight truncate" title={stat.topValue}>
                    {stat.topValue}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="px-2 py-0.5 rounded-md bg-zen-green/10 text-zen-green text-[10px] font-black uppercase">
                    {stat.count} Mentions
                  </div>
                  <div className="text-[10px] font-bold text-slate-300">
                    {Math.round((stat.count / Math.max(1, users.length)) * 100)}% of users
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
