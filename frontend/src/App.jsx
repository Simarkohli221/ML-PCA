import { useState, useCallback } from 'react'
import SearchBar from './components/SearchBar'
import PCA2D from './components/PCA2D'
import PCA3D from './components/PCA3D'
import SimilarSongs from './components/SimilarSongs'
import axios from 'axios'

const API = 'http://localhost:5000'

export default function App() {
  const [selectedSong, setSelectedSong] = useState('')
  const [mode, setMode] = useState('2d')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const runAnalysis = useCallback(async () => {
    if (!selectedSong) return
    setLoading(true)
    setError('')
    try {
      const { data } = await axios.post(`${API}/pca`, {
        song: selectedSong,
        components: mode === '3d' ? 3 : 2
      })
      setResult(data)
    } catch (e) {
      setError(e.response?.data?.error || 'Analysis failed. Check backend.')
    } finally {
      setLoading(false)
    }
  }, [selectedSong, mode])

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)' }}>
      {/* Header */}
      <header className="px-8 py-5 border-b border-indigo-900/40 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-lg">🎵</div>
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Music PCA Visualizer</h1>
          <p className="text-xs text-indigo-300">Explore song similarity through dimensionality reduction</p>
        </div>
      </header>

      <div className="flex flex-1 gap-0 overflow-hidden">
        {/* Left Panel */}
        <aside className="w-80 flex-shrink-0 border-r border-indigo-900/40 p-6 flex flex-col gap-6 overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-indigo-300 uppercase tracking-widest mb-2">Search Song</label>
            <SearchBar api={API} onSelect={setSelectedSong} />
            {selectedSong && (
              <div className="mt-2 px-3 py-2 bg-indigo-950/60 rounded-lg border border-indigo-700/40 text-sm text-indigo-200">
                ✓ <span className="font-medium">{selectedSong}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-indigo-300 uppercase tracking-widest mb-2">PCA Mode</label>
            <div className="flex rounded-lg overflow-hidden border border-indigo-700/50">
              {['2d', '3d'].map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-2.5 text-sm font-semibold transition-all ${
                    mode === m
                      ? 'bg-indigo-600 text-white'
                      : 'bg-indigo-950/40 text-indigo-400 hover:bg-indigo-900/40'
                  }`}
                >
                  {m.toUpperCase()} Plot
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={runAnalysis}
            disabled={!selectedSong || loading}
            className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
              !selectedSong || loading
                ? 'bg-indigo-900/40 text-indigo-600 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/50 active:scale-95'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
                Running PCA...
              </span>
            ) : '⚡ Run Analysis'}
          </button>

          {error && (
            <div className="px-4 py-3 bg-red-950/60 border border-red-700/40 rounded-lg text-sm text-red-300">
              {error}
            </div>
          )}

          {result && (
            <div>
              <label className="block text-xs font-semibold text-indigo-300 uppercase tracking-widest mb-2">Explained Variance</label>
              <div className="space-y-2">
                {result.explained_variance.map((v, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs text-indigo-400 mb-1">
                      <span>PC{i + 1}</span>
                      <span className="font-semibold text-indigo-200">{(v * 100).toFixed(1)}%</span>
                    </div>
                    <div className="h-1.5 bg-indigo-950 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                        style={{ width: `${v * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
                <div className="text-xs text-indigo-400 mt-1 text-right">
                  Total: <span className="text-indigo-200 font-semibold">
                    {(result.explained_variance.reduce((a, b) => a + b, 0) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {result?.similar_songs && <SimilarSongs songs={result.similar_songs} />}
        </aside>

        {/* Right Panel - Chart */}
        <main className="flex-1 flex items-center justify-center p-6 overflow-hidden">
          {!result && !loading && (
            <div className="text-center text-indigo-700">
              <div className="text-6xl mb-4">🎵</div>
              <p className="text-lg font-medium text-indigo-500">Search for a song and run analysis</p>
              <p className="text-sm text-indigo-700 mt-1">Visualize music similarity with PCA</p>
            </div>
          )}
          {loading && (
            <div className="text-center text-indigo-400">
              <div className="text-5xl mb-4 animate-bounce">🔬</div>
              <p className="text-lg">Computing PCA...</p>
            </div>
          )}
          {result && !loading && (
            <div className="w-full h-full">
              {mode === '2d'
                ? <PCA2D points={result.points} selectedIndex={result.selected_index} />
                : <PCA3D points={result.points} selectedIndex={result.selected_index} />
              }
            </div>
          )}
        </main>
      </div>
    </div>
  )
}