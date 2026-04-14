import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Scene3D from './components/Scene3D';
import DAAPanel from './components/DAAPanel';
import KinematicsTab from './components/KinematicsTab';
import { Play, RotateCcw, Target, MapPin, Cpu, Eye, EyeOff, Layers, Activity, Hexagon } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('pathfinder'); // 'pathfinder' | 'kinematics'
  const [gridSize, setGridSize] = useState({ width: 10, height: 10, depth: 5 });
  const [start, setStart] = useState([0, 0, 0]);
  const [target, setTarget] = useState([9, 9, 4]);
  const [obstacles, setObstacles] = useState([]);
  const [pathResults, setPathResults] = useState(null);
  
  // Kinematics State
  const [currentJoints, setCurrentJoints] = useState([0, 0, 0, 0, 0, 0]);
  const [currentEndEffectorPos, setCurrentEndEffectorPos] = useState([0, 0, 0]);
  const [kinematicsTarget, setKinematicsTarget] = useState({ pos: [0.5, 0.2, 0.5], ori: [0, 90, 0] });
  const [kinematicsRes, setKinematicsRes] = useState(null);

  const [showDijkstra, setShowDijkstra] = useState(true);
  const [showBellman, setShowBellman] = useState(false);
  
  const [currentPos, setCurrentPos] = useState([0, 0, 0]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initialize config
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await axios.get('http://localhost:8000/config');
        setGridSize({ width: res.data.width, height: res.data.height, depth: res.data.depth });
        setObstacles(res.data.obstacles);
        
        const fkRes = await axios.post('http://localhost:8000/forward-kinematics', currentJoints);
        setCurrentEndEffectorPos(fkRes.data.position);
      } catch (err) {
        console.error("Backend not reachable", err);
        setError("Backend API not reachable.");
      }
    };
    fetchConfig();
  }, []);

  const comparePaths = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axios.post('http://localhost:8000/compare-path', {
        start,
        target
      });
      setPathResults(res.data);
      if (res.data.dijkstra.path.length === 0 && res.data.bellman_ford.path.length === 0) {
        setError("No path found between coordinates.");
      }
    } catch (err) {
      setError("Failed to compute path. Check coordinates.");
    } finally {
      setIsLoading(false);
    }
  };

  const solveKinematics = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axios.post('http://localhost:8000/calculate-kinematics', {
        position: kinematicsTarget.pos,
        orientation: kinematicsTarget.ori
      });
      setKinematicsRes(res.data);
      if (res.data.dc) {
          setCurrentJoints(res.data.dc.joints);
          const fkRes = await axios.post('http://localhost:8000/forward-kinematics', res.data.dc.joints);
          setCurrentEndEffectorPos(fkRes.data.position);
      }
    } catch (err) {
      setError("Failed to solve IK. Target might be out of reach.");
    } finally {
      setIsLoading(false);
    }
  };

  const startSimulation = async (algo) => {
    if (!pathResults) return;
    const path = algo === 'dijkstra' ? pathResults.dijkstra.path : pathResults.bellman_ford.path;
    if (path.length === 0) return;
    
    setIsSimulating(true);
    setCurrentPos(start);
    
    for (let i = 0; i < path.length; i++) {
        setCurrentPos(path[i]);
        await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    setIsSimulating(false);
  };

  const reset = () => {
    setPathResults(null);
    setKinematicsRes(null);
    setCurrentPos(start);
    setIsSimulating(false);
    setError(null);
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <header>
          <div className="badge">ROBOTICS DAA V2.2</div>
          <h1>6-DOF AI ARM</h1>
          <div className="tab-switcher">
            <button 
                className={activeTab === 'pathfinder' ? 'active' : ''} 
                onClick={() => setActiveTab('pathfinder')}
            >
                PATHFINDER
            </button>
            <button 
                className={activeTab === 'kinematics' ? 'active' : ''} 
                onClick={() => setActiveTab('kinematics')}
            >
                KINEMATICS
            </button>
          </div>
        </header>

        {activeTab === 'pathfinder' ? (
          <>
            <div className="input-group">
              <label><MapPin size={14} style={{ marginRight: 4 }} /> Start (X, Y, Z)</label>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <input type="number" value={start[0]} onChange={e => setStart([parseInt(e.target.value)||0, start[1], start[2]])} />
                <input type="number" value={start[1]} onChange={e => setStart([start[0], parseInt(e.target.value)||0, start[2]])} />
                <input type="number" value={start[2]} onChange={e => setStart([start[0], start[1], parseInt(e.target.value)||0])} />
              </div>
            </div>

            <div className="input-group">
              <label><Target size={14} style={{ marginRight: 4 }} /> Target (X, Y, Z)</label>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <input type="number" value={target[0]} onChange={e => setTarget([parseInt(e.target.value)||0, target[1], target[2]])} />
                <input type="number" value={target[1]} onChange={e => setTarget([target[0], parseInt(e.target.value)||0, target[2]])} />
                <input type="number" value={target[2]} onChange={e => setTarget([target[0], target[1], parseInt(e.target.value)||0])} />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button onClick={comparePaths} disabled={isLoading}>
                {isLoading ? <Cpu className="animate-spin" /> : <Layers size={18} />} COMPARE PATHS
              </button>
              <button className="secondary" onClick={() => startSimulation('dijkstra')} disabled={!pathResults || isSimulating}>
                <Play size={18} /> FOLLOW DIJKSTRA
              </button>
              <button className="secondary" onClick={() => startSimulation('bellman_ford')} disabled={!pathResults || isSimulating}>
                <Play size={18} /> FOLLOW BELLMAN
              </button>
            </div>
          </>
        ) : (
          <KinematicsTab 
            target={kinematicsTarget} 
            setTarget={setKinematicsTarget} 
            solve={solveKinematics} 
            isLoading={isLoading} 
            currentPos={currentEndEffectorPos}
          />
        )}

        <button className="secondary" style={{ marginTop: '1rem', borderColor: '#475569', color: '#94a3b8' }} onClick={reset}>
           <RotateCcw size={18} /> RESET
        </button>

        {error && <div className="error-box">{error}</div>}

        <div className="status-bar">
          <div>MODE: {activeTab.toUpperCase()}</div>
          <div>PORT: 3005</div>
          <div>API: ALIVE</div>
        </div>
      </aside>

      <main className="main-content">
        <div className="view-controls">
           {activeTab === 'pathfinder' && (
             <>
                <button className="secondary btn-sm" onClick={() => setShowDijkstra(!showDijkstra)}>
                    {showDijkstra ? <Eye size={14} /> : <EyeOff size={14} />} DIJKSTRA
                </button>
                <button className="secondary btn-sm" onClick={() => setShowBellman(!showBellman)}>
                    {showBellman ? <Eye size={14} /> : <EyeOff size={14} />} BELLMAN
                </button>
             </>
           )}
        </div>

        <Scene3D 
          activeTab={activeTab}
          gridSize={gridSize}
          obstacles={obstacles}
          start={start}
          target={target}
          dijkstra={pathResults?.dijkstra}
          bellman={pathResults?.bellman_ford}
          showDijkstra={showDijkstra}
          showBellman={showBellman}
          currentPos={currentPos}
          isSimulating={isSimulating}
          kinematicsRes={kinematicsRes}
        />
      </main>

      <DAAPanel 
        results={pathResults} 
        kinematics={kinematicsRes} 
        isLoading={isLoading} 
        activeTab={activeTab} 
      />
    </div>
  );
}

export default App;
