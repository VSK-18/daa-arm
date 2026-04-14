import React from 'react';
import { Timer, Zap, Map, Info } from 'lucide-react';

const DAAPanel = ({ results, kinematics, isLoading, activeTab }) => {
  if (activeTab === 'kinematics') {
    return (
      <aside className="analysis-panel">
        <header>
          <div className="badge">KINEMATICS DAA</div>
          <h2>IK SOLVER</h2>
        </header>

        {kinematics ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* D&C Result */}
            <div className="card" style={{ borderLeft: '3px solid var(--accent-secondary)' }}>
                <h3>Divide & Conquer</h3>
                <div className="metric-row">
                    <span><Timer size={14} /> Time</span>
                    <span className="metric-value">{kinematics.dc.execution_time.toFixed(4)}ms</span>
                </div>
                <div className="metric-row">
                    <span><Zap size={14} /> Steps</span>
                    <span className="metric-value">{kinematics.dc.steps}</span>
                </div>
                <div style={{ marginTop: '0.5rem' }}>
                    <span className="complexity">{kinematics.dc.complexity}</span>
                </div>
            </div>

            {/* Brute Force Result */}
            <div className="card" style={{ borderLeft: '3px solid #f87171' }}>
                <h3>Brute Force Search</h3>
                <div className="metric-row">
                    <span><Timer size={14} /> Time</span>
                    <span className="metric-value">{kinematics.brute_force.execution_time.toFixed(2)}ms</span>
                </div>
                <div className="metric-row">
                    <span><Zap size={14} /> Iterations</span>
                    <span className="metric-value">{kinematics.brute_force.steps.toLocaleString()}</span>
                </div>
                <div style={{ marginTop: '0.5rem' }}>
                    <span className="complexity" style={{ background: 'rgba(248, 113, 113, 0.1)', color: '#f87171' }}>
                        {kinematics.brute_force.complexity}
                    </span>
                </div>
            </div>
          </div>
        ) : (
          <div className="card">
             <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Input target and click SOLVE to benchmark algorithms.</p>
          </div>
        )}

        <div className="card" style={{ background: 'rgba(217, 70, 239, 0.05)', border: '1px solid rgba(217, 70, 239, 0.2)' }}>
          <h3 style={{ color: 'var(--accent-secondary)' }}>DAA Verdict</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
            Traditional numerical IK solvers use Jacobian Iteration $O(n^3 \times iterations)$. 
            The **Divide and Conquer** (Analytical Decoupling) approach reduces this to $O(1)$ constant time by solving geometric sub-problems.
          </p>
        </div>
      </aside>
    );
  }

  if (!results && !isLoading) {
    return (
      <aside className="analysis-panel">
        <div className="card">
          <h3><Info size={16} /> Analysis Ready</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Configure your start and target points, then click "COMPARE PATHS" to see DAA metrics.
          </p>
        </div>
      </aside>
    );
  }

  const { dijkstra, bellman_ford } = results || {};

  return (
    <aside className="analysis-panel">
      <header>
        <div className="badge">DAA ANALYSIS</div>
        <h2>COMPARISON</h2>
      </header>

      {/* Dijkstra Analysis */}
      <div className="card" style={{ borderLeft: '3px solid var(--dijkstra-color)' }}>
        <h3>Dijkstra's Algorithm</h3>
        <div className="metric-row">
          <span><Timer size={14} /> Execution Time</span>
          <span className="metric-value">{isLoading ? '...' : `${dijkstra?.execution_time.toFixed(2)}ms`}</span>
        </div>
        <div className="metric-row">
          <span><Zap size={14} /> Nodes Visited</span>
          <span className="metric-value">{isLoading ? '...' : dijkstra?.visited.length}</span>
        </div>
        <div className="metric-row">
          <span><Map size={14} /> Path Cost</span>
          <span className="metric-value">{isLoading ? '...' : dijkstra?.cost}</span>
        </div>
        <div style={{ marginTop: '0.75rem', fontSize: '0.7rem' }}>
          <span className="complexity">O((V + E) log V)</span>
          <p style={{ marginTop: '0.4rem', color: 'var(--text-secondary)' }}>
            Efficient for non-negative weights using a priority queue.
          </p>
        </div>
      </div>

      {/* Bellman-Ford Analysis */}
      <div className="card" style={{ borderLeft: '3px solid var(--bellman-color)' }}>
        <h3>Bellman-Ford</h3>
        <div className="metric-row">
          <span><Timer size={14} /> Execution Time</span>
          <span className="metric-value">{isLoading ? '...' : `${bellman_ford?.execution_time.toFixed(2)}ms`}</span>
        </div>
        <div className="metric-row">
          <span><Zap size={14} /> Nodes Relaxed</span>
          <span className="metric-value">{isLoading ? '...' : bellman_ford?.visited.length}</span>
        </div>
        <div className="metric-row">
          <span><Map size={14} /> Path Cost</span>
          <span className="metric-value">{isLoading ? '...' : bellman_ford?.cost}</span>
        </div>
        <div style={{ marginTop: '0.75rem', fontSize: '0.7rem' }}>
          <span className="complexity">O(V * E)</span>
          <p style={{ marginTop: '0.4rem', color: 'var(--text-secondary)' }}>
            Slower but handles negative weights and detects cycles.
          </p>
        </div>
      </div>

      <div className="card" style={{ background: 'rgba(34, 211, 238, 0.05)', border: '1px solid rgba(34, 211, 238, 0.2)' }}>
        <h3 style={{ color: 'var(--accent)' }}>DAA Verdict</h3>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
          {results && dijkstra.execution_time < bellman_ford.execution_time 
            ? "Dijkstra is significantly faster in this sparse 3D grid due to its greedy approach and priority queue."
            : "Performance delta is visible. Bellman-Ford iterates over all edges |V|-1 times, making it less efficient for real-time robotic grids."}
        </p>
      </div>
    </aside>
  );
};

export default DAAPanel;
