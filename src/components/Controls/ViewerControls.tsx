import React from 'react';

interface ViewerControlsProps {
    bgColor: [number, number, number];
    setBgColor: (color: [number, number, number]) => void;
    actorColor: [number, number, number];
    setActorColor: (color: [number, number, number]) => void;
    representation: 0 | 1 | 2;
    setRepresentation: (mode: 0 | 1 | 2) => void;
    isMeasuring: boolean;
    setIsMeasuring: (measuring: boolean) => void;
    onResetCamera: () => void;
}

const ViewerControls: React.FC<ViewerControlsProps> = ({
    bgColor, setBgColor,
    actorColor, setActorColor,
    representation, setRepresentation,
    isMeasuring, setIsMeasuring,
    onResetCamera
}) => {
    // Helper to convert [0..1] array to hex string
    const rgbToHex = (rgb: [number, number, number]) => {
        return '#' + rgb.map(c => {
            const hex = Math.floor(c * 255).toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        }).join('');
    };

    // Helper to convert hex string to [0..1] array
    const hexToRgb = (hex: string): [number, number, number] => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? [
            parseInt(result[1], 16) / 255,
            parseInt(result[2], 16) / 255,
            parseInt(result[3], 16) / 255
        ] : [0, 0, 0];
    };

    return (
        <div style={{
            display: 'flex', flexDirection: 'column', gap: '1rem',
            padding: '1rem', background: '#2c2c2c', color: '#eee',
            width: '250px', height: '100%', boxSizing: 'border-box'
        }}>
            <h3>Controls</h3>

            <div className="control-group">
                <label>Mode</label>
                <select
                    value={representation}
                    onChange={(e) => setRepresentation(Number(e.target.value) as 0 | 1 | 2)}
                    style={{ width: '100%', padding: '0.5rem', marginTop: '0.5rem' }}
                >
                    <option value={2}>Surface</option>
                    <option value={1}>Wireframe</option>
                    <option value={0}>Points</option>
                </select>
            </div>

            <div className="control-group">
                <label>Model Color</label>
                <input
                    type="color"
                    value={rgbToHex(actorColor)}
                    onChange={(e) => setActorColor(hexToRgb(e.target.value))}
                    style={{ width: '100%', height: '40px', marginTop: '0.5rem' }}
                />
            </div>

            <div className="control-group">
                <label>Background</label>
                <input
                    type="color"
                    value={rgbToHex(bgColor)}
                    onChange={(e) => setBgColor(hexToRgb(e.target.value))}
                    style={{ width: '100%', height: '40px', marginTop: '0.5rem' }}
                />
            </div>

            <div className="control-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                    type="checkbox"
                    id="measure-toggle"
                    checked={isMeasuring}
                    onChange={(e) => setIsMeasuring(e.target.checked)}
                />
                <label htmlFor="measure-toggle" style={{ cursor: 'pointer' }}>Measurement Mode</label>
            </div>

            <button
                onClick={onResetCamera}
                style={{
                    padding: '0.75rem', marginTop: 'auto',
                    background: '#4a90e2', color: 'white', border: 'none',
                    borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold'
                }}
            >
                Reset Camera
            </button>
        </div>
    );
};

export default ViewerControls;
