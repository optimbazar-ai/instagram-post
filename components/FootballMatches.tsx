import React, { useState } from 'react';
import { IconComponents } from './IconComponents';

interface FootballMatch {
  league: string;
  homeTeam: string;
  awayTeam: string;
  time: string;
  venue: string;
  status?: string;
}

interface FootballMatchesProps {
  onSelectMatch: (match: FootballMatch) => void;
}

export const FootballMatches: React.FC<FootballMatchesProps> = ({ onSelectMatch }) => {
  const [matches, setMatches] = useState<FootballMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMatches, setShowMatches] = useState(false);

  const fetchMatches = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
      const response = await fetch(`${backendUrl}/api/football-today`);
      
      if (!response.ok) {
        throw new Error('Futbol o\'yinlarini yuklab bo\'lmadi');
      }
      
      const data = await response.json();
      setMatches(data.matches || []);
      setShowMatches(true);
    } catch (err) {
      console.error('Futbol o\'yinlari xatosi:', err);
      setError('Futbol o\'yinlarini yuklashda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-green-900/20 to-blue-900/20 p-6 rounded-lg border border-green-700/50 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl">⚽</div>
          <div>
            <h3 className="text-xl font-bold text-white">Bugungi Futbol O'yinlari</h3>
            <p className="text-sm text-slate-400">Real vaqt futbol ma'lumotlari</p>
          </div>
        </div>
        
        <button
          onClick={fetchMatches}
          disabled={loading}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? (
            <>
              <IconComponents.LoadingIcon className="w-5 h-5 animate-spin" />
              Yuklanmoqda...
            </>
          ) : (
            <>
              <IconComponents.RefreshIcon className="w-5 h-5" />
              O'yinlarni Ko'rish
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-4">
          <p className="text-sm">{error}</p>
        </div>
      )}

      {showMatches && matches.length > 0 && (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {matches.map((match, index) => (
            <button
              key={index}
              onClick={() => onSelectMatch(match)}
              className="w-full bg-slate-800/50 hover:bg-slate-700/50 p-4 rounded-lg border border-slate-600 transition text-left group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold text-green-400 bg-green-900/30 px-2 py-1 rounded">
                      {match.league}
                    </span>
                    <span className="text-xs text-slate-400">{match.time}</span>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white group-hover:text-green-400 transition">
                        {match.homeTeam}
                      </span>
                      <span className="text-slate-500">vs</span>
                      <span className="text-sm font-semibold text-white group-hover:text-green-400 transition">
                        {match.awayTeam}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <IconComponents.LocationIcon className="w-3 h-3" />
                      <span>{match.venue}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex-shrink-0">
                  <IconComponents.ArrowRightIcon className="w-5 h-5 text-slate-400 group-hover:text-green-400 group-hover:translate-x-1 transition" />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {showMatches && matches.length === 0 && (
        <div className="text-center py-8 text-slate-400">
          <p>Bugun o'yinlar topilmadi</p>
        </div>
      )}

      <div className="mt-4 p-3 bg-blue-900/20 border border-blue-700/30 rounded-lg">
        <p className="text-xs text-blue-300">
          💡 <strong>Maslahat:</strong> O'yinni tanlab, u haqida avtomatik reel yarating!
          Real jamoalar, vaqt va stadion ma'lumotlari bilan.
        </p>
      </div>
    </div>
  );
};
