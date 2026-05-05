import Plotly from 'plotly.js-dist-min';
import { useEffect, useRef, useMemo } from 'react';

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
};

export default function PCA3D({ points, selectedIndex }) {
  const plotRef = useRef(null);

  const traces = useMemo(() => {
    const byGenre = {};

    points.forEach((p, i) => {
      if (i === selectedIndex) return;

      if (!byGenre[p.genre]) {
        byGenre[p.genre] = {
          x: [],
          y: [],
          z: [],
          text: [],
          color: GENRE_COLORS[p.genre] || '#6366f1',
          genre: p.genre,
        };
      }

      byGenre[p.genre].x.push(p.x);
      byGenre[p.genre].y.push(p.y);
      byGenre[p.genre].z.push(p.z || 0);
      byGenre[p.genre].text.push(
        `${p.label}<br>${p.artist}<br>${p.genre}`
      );
    });

    const tracesArr = Object.values(byGenre).map((g) => ({
      type: 'scatter3d',
      mode: 'markers',
      name: g.genre,
      x: g.x,
      y: g.y,
      z: g.z,
      text: g.text,
      hoverinfo: 'text',
      marker: {
        size: 4,
        color: g.color,
        opacity: 0.65,
      },
    }));

    const sel = points[selectedIndex];
    if (sel) {
      tracesArr.push({
        type: 'scatter3d',
        mode: 'markers',
        name: '⭐ Selected',
        x: [sel.x],
        y: [sel.y],
        z: [sel.z || 0],
        text: [`${sel.label}<br>${sel.artist}<br>${sel.genre}`],
        hoverinfo: 'text',
        marker: {
          size: 10,
          color: '#ef4444',
          opacity: 1,
          line: { color: '#fff', width: 2 },
        },
      });
    }

    return tracesArr;
  }, [points, selectedIndex]);

  useEffect(() => {
    if (!plotRef.current) return;

    Plotly.purge(plotRef.current); // clean previous plot

    Plotly.newPlot(
      plotRef.current,
      traces,
      {
        autosize: true,
        paper_bgcolor: 'transparent',
        plot_bgcolor: 'transparent',
        scene: {
          xaxis: {
            title: 'PC1',
            range: [-5, 5]
          },
          yaxis: {
            title: 'PC2',
            range: [-5, 5]
          },
          zaxis: {
            title: 'PC3',
            range: [-5, 5]
          },
        },
        margin: { l: 0, r: 0, b: 0, t: 0 },
        font: { color: '#e2e8f0' },
      },
      {
        responsive: true,
        displayModeBar: true,
      }
    );
  }, [traces]);

  return (
    <div className="w-full h-full flex flex-col">
      <h2 className="text-sm font-semibold text-indigo-200 mb-2 px-1">
        3D PCA Scatter Plot — Drag to rotate
      </h2>

      <div className="flex-1 min-h-0">
        <div
          ref={plotRef}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </div>
  );
}