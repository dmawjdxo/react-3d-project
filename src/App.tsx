import { useState, useRef } from 'react';
import VtkViewer, { type VtkViewerHandle } from './components/VtkViewer/VtkViewer';
import ViewerControls from './components/Controls/ViewerControls';
import './App.css';

function App() {
  const viewerRef = useRef<VtkViewerHandle>(null);

  // State
  const [bgColor, setBgColor] = useState<[number, number, number]>([0.1, 0.1, 0.1]);
  const [actorColor, setActorColor] = useState<[number, number, number]>([0.8, 0.5, 0.5]);
  const [representation, setRepresentation] = useState<0 | 1 | 2>(2);
  const [isMeasuring, setIsMeasuring] = useState(false);

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <h1>3D Model Viewer</h1>
      </header>

      {/* Main Content */}
      <div className="main-content">
        <ViewerControls
          bgColor={bgColor} setBgColor={setBgColor}
          actorColor={actorColor} setActorColor={setActorColor}
          representation={representation} setRepresentation={setRepresentation}
          isMeasuring={isMeasuring} setIsMeasuring={setIsMeasuring}
          onResetCamera={() => viewerRef.current?.resetCamera()}
        />

        <div className="viewer-wrapper">
          <VtkViewer
            ref={viewerRef}
            url="/models/cube.ply"
            bgColor={bgColor}
            actorColor={actorColor}
            representation={representation}
            isMeasuring={isMeasuring}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
