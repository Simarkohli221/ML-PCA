import { useMemo, useState } from 'react'
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const GENRE_COLORS = {
  pop: '#f472b6',
  rock: '#f87171',
  'hip-hop': '#fb923c',
  jazz: '#facc15',
  classical: '#a78bfa',
  electronic: '#22d3ee',
  country: '#86efac',
  'r&b': '#f9a8d4',
  indie: '#6ee7b7',
  metal: '#94a3b8',
}

const getColor = (genre) => GENRE_COLORS[genre] || '#6366f1'

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    const d = payload[0]?.payload
    if (!d) return null
    return (
      <div className="bg-[#1a1a2e] border border-indigo-700/50 rounded-lg px-3 py-2 shadow-xl text-xs">
        <p className="font-semibold text-white truncate max-w-[180px]">{d.label}</p>
        <p className="text-indigo-300">{d.artist}</p>
        <p className="mt-0.5" style={{ color: getColor(d.genre) }}>● {d.genre}</p>
        <p className="text-indigo-500 mt-1">PC1: {d.x?.toFixed(3)} | PC2: {d.y?.toFixed(3)}</p>
      </div>
    )
  }
  return null
}

export default function PCA2D({ points, selectedIndex }) {
  const genres = useMemo(() => [...new Set(points.map(p => p.genre))].sort(), [points])

  const regularPoints = useMemo(() => points.filter((_, i) => i !== selectedIndex), [points, selectedIndex])
  const selectedPoint = points[selectedIndex]

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex items-center justify-between mb-3 px-1">
        
        {/* Title */}
        <h2 className="text-sm font-semibold text-indigo-200">
          2D PCA Scatter Plot
        </h2>
  
        {/* Only Selected Legend */}
        <div className="flex items-center gap-2 text-xs text-white font-semibold">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 ring-1 ring-white" />
          Selected
        </div>
  
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2a4a" />
            <XAxis
              type="number" dataKey="x" name="PC1"
              tick={{ fill: '#818cf8', fontSize: 11 }}
              tickLine={{ stroke: '#334155' }}
              axisLine={{ stroke: '#334155' }}
              label={{ value: 'PC1', fill: '#818cf8', fontSize: 12, position: 'insideBottom', offset: -10 }}
            />
            <YAxis
              type="number" dataKey="y" name="PC2"
              tick={{ fill: '#818cf8', fontSize: 11 }}
              tickLine={{ stroke: '#334155' }}
              axisLine={{ stroke: '#334155' }}
              label={{ value: 'PC2', fill: '#818cf8', fontSize: 12, angle: -90, position: 'insideLeft', offset: 15 }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: '#4f46e5' }} />
            <Scatter data={regularPoints} isAnimationActive={false}>
              {regularPoints.map((p, i) => (
                <Cell key={i} fill={getColor(p.genre)} fillOpacity={0.25} />
              ))}
            </Scatter>
            {selectedPoint && (
              <Scatter
                data={[selectedPoint]}
                fill="#ef4444"
                isAnimationActive={false}
                shape={(props) => {
                  const { cx, cy } = props
                  return (
                    <g>
                      <circle cx={cx} cy={cy} r={10} fill="#ef4444" stroke="#fff" strokeWidth={2} />
                      <circle cx={cx} cy={cy} r={16} fill="none" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="4 2" />
                    </g>
                  )
                }}
              />
            )}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}