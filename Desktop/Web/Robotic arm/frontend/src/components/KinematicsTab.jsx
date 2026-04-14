import React from 'react';
import { Target, Move, RefreshCw } from 'lucide-react';

const KinematicsTab = ({ target, setTarget, solve, isLoading, currentPos }) => {
    const updatePos = (idx, val) => {
        const newPos = [...target.pos];
        newPos[idx] = parseFloat(val) || 0;
        setTarget({ ...target, pos: newPos });
    };

    const updateOri = (idx, val) => {
        const newOri = [...target.ori];
        newOri[idx] = parseFloat(val) || 0;
        setTarget({ ...target, ori: newOri });
    };

    return (
        <div className="kinematics-tab">
            <div className="card" style={{ background: 'rgba(34, 211, 238, 0.05)', marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.7rem', color: 'var(--accent)', marginBottom: '0.5rem' }}>CURRENT END-EFFECTOR</h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 'bold' }}>
                    <span>X: {currentPos[0].toFixed(2)}</span>
                    <span>Y: {currentPos[1].toFixed(2)}</span>
                    <span>Z: {currentPos[2].toFixed(2)}</span>
                </div>
            </div>

            <div className="input-group">
                <label><Move size={14} style={{ marginRight: 4 }} /> Target Position (X, Y, Z)</label>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <input type="number" step="0.1" value={target.pos[0]} onChange={e => updatePos(0, e.target.value)} />
                    <input type="number" step="0.1" value={target.pos[1]} onChange={e => updatePos(1, e.target.value)} />
                    <input type="number" step="0.1" value={target.pos[2]} onChange={e => updatePos(2, e.target.value)} />
                </div>
            </div>

            <div className="input-group">
                <label><RefreshCw size={14} style={{ marginRight: 4 }} /> Orientation (R, P, Y)</label>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <input type="number" value={target.ori[0]} onChange={e => updateOri(0, e.target.value)} placeholder="Roll" />
                    <input type="number" value={target.ori[1]} onChange={e => updateOri(1, e.target.value)} placeholder="Pitch" />
                    <input type="number" value={target.ori[2]} onChange={e => updateOri(2, e.target.value)} placeholder="Yaw" />
                </div>
            </div>

            <button onClick={solve} disabled={isLoading} style={{ marginTop: '1rem', background: 'var(--accent-secondary)', color: 'white' }}>
                {isLoading ? <Target className="animate-spin" /> : <Target size={18} />} SOLVE KINEMATICS
            </button>

            <div className="card" style={{ marginTop: '1.5rem', fontSize: '0.75rem', opacity: 0.8 }}>
                <p><strong>Note:</strong> Inverse Kinematics uses <strong>Divide & Conquer</strong> to decouple position and orientation sub-problems.</p>
            </div>
        </div>
    );
};

export default KinematicsTab;
