import { useState, useRef, useEffect } from 'react'
import axios from 'axios'

export default function SearchBar({ api, onSelect }) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const timer = useRef(null)
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleChange = (e) => {
    const val = e.target.value
    setQuery(val)
    clearTimeout(timer.current)
    if (!val.trim()) { setSuggestions([]); setOpen(false); return }
    timer.current = setTimeout(async () => {
      setLoading(true)
      try {
        const { data } = await axios.get(`${api}/search?q=${encodeURIComponent(val)}`)
        setSuggestions(data)
        setOpen(data.length > 0)
      } catch (_) {}
      setLoading(false)
    }, 300)
  }

  const handleSelect = (song) => {
    setQuery(song.track_name)
    onSelect(song.track_name)
    setOpen(false)
    setSuggestions([])
  }

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Search by song or artist..."
          className="w-full px-4 py-2.5 pr-10 bg-indigo-950/60 border border-indigo-700/50 rounded-xl text-sm text-white placeholder-indigo-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-500">
          {loading
            ? <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>
            : <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          }
        </div>
      </div>

      {open && suggestions.length > 0 && (
        <ul className="absolute top-full left-0 right-0 mt-1 bg-[#1a1a2e] border border-indigo-700/50 rounded-xl shadow-2xl shadow-black/50 z-50 max-h-64 overflow-y-auto">
          {suggestions.map((s, i) => (
            <li
              key={i}
              onMouseDown={() => handleSelect(s)}
              className="px-4 py-2.5 cursor-pointer hover:bg-indigo-900/50 transition-colors border-b border-indigo-900/30 last:border-0"
            >
              <p className="text-sm font-medium text-white truncate">{s.track_name}</p>
              <p className="text-xs text-indigo-400 truncate">{s.artists}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}