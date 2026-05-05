const GENRE_COLORS = {
    pop: '#f472b6', rock: '#f87171', 'hip-hop': '#fb923c', jazz: '#facc15',
    classical: '#a78bfa', electronic: '#22d3ee', country: '#86efac',
    'r&b': '#f9a8d4', indie: '#6ee7b7', metal: '#94a3b8',
  }
  
  export default function SimilarSongs({ songs }) {
    return (
      <div>
        <label className="block text-xs font-semibold text-indigo-300 uppercase tracking-widest mb-2">
          Top 5 Similar Songs
        </label>
        <ul className="space-y-2">
          {songs.map((s, i) => (
            <li key={i} className="px-3 py-2.5 bg-indigo-950/50 rounded-lg border border-indigo-800/40 hover:border-indigo-600/50 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-indigo-500 w-4">#{i + 1}</span>
                    <p className="text-sm font-medium text-white truncate">{s.track_name}</p>
                  </div>
                  <p className="text-xs text-indigo-400 truncate ml-5">{s.artists}</p>
                  <div className="flex items-center gap-2 mt-1 ml-5">
                    <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: `${GENRE_COLORS[s.genre] || '#6366f1'}25`, color: GENRE_COLORS[s.genre] || '#6366f1' }}>
                      {s.genre}
                    </span>
                    <span className="text-xs text-indigo-600">dist: {s.distance.toFixed(3)}</span>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    )
  }