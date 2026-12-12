import { useCallback, useEffect, useState } from 'react';
import { Maximize2, Pause, Play, Rotate3D, Sparkles } from 'lucide-react';
import { useExperience } from '../engine/useExperience';
import type { SceneControls, SceneFactory, SceneId } from '../shared/types/experience';

interface Props {
  sceneId: SceneId;
  factory: SceneFactory;
  controls: SceneControls;
}

const labels: Record<SceneId, { index: string; source: string; mode: string }> = {
  tiger: { index: '01', source: 'IMAGE-DRIVEN / CONTOUR FIELD', mode: 'PARTICLE ENGRAVING' },
  flower: { index: '02', source: 'PROCEDURAL / PARAMETRIC GEOMETRY', mode: 'BOTANICAL LIGHT STUDY' },
  tree: { index: '03', source: 'PROCEDURAL / RECURSIVE BRANCHING', mode: 'LUMINOUS ORGANISM' },
};

export function SceneViewport({ sceneId, factory, controls }: Props) {
  const [fps, setFps] = useState(60);
  const [paused, setPaused] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const onStats = useCallback((value: number) => setFps(value), []);
  const runtime = useExperience(sceneId, factory, controls, onStats);
  const labelsForScene = labels[sceneId];

  useEffect(() => {
    if (runtime.ready) runtime.setPaused(paused);
  }, [paused, runtime.ready]);

  useEffect(() => {
    if (runtime.ready) runtime.setAutoRotate(autoRotate);
  }, [autoRotate, runtime.ready]);

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    runtime.setPaused(next);
  };
  const toggleRotate = () => {
    const next = !autoRotate;
    setAutoRotate(next);
    runtime.setAutoRotate(next);
  };

  return (
    <section className={`viewport viewport--${sceneId}`}>
      <div className="viewport-canvas" ref={runtime.hostRef} />
      <div className="viewport-vignette" />
      <div className="viewport-topline">
        <div className="scene-index"><span>{labelsForScene.index}</span><i />{labelsForScene.source}</div>
        <div className="runtime-pill"><span className="runtime-dot" /> REALTIME / WEBGL <span className="runtime-separator">·</span> {fps} FPS</div>
      </div>

      <div className="viewport-center-mark"><span className="mark-crosshair" /><span className="mark-caption">{labelsForScene.mode}</span></div>

      <div className="viewport-bottomline">
        <div className="viewport-hint"><Rotate3D size={13} strokeWidth={1.7} /> DRAG TO ORBIT <span>·</span> SCROLL TO FOCUS</div>
        <div className="viewport-tools">
          <button className={`icon-button ${paused ? 'is-active' : ''}`} type="button" onClick={togglePause} aria-label={paused ? 'Resume animation' : 'Pause animation'} title={paused ? 'Resume' : 'Pause'}>
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button className={`icon-button ${autoRotate ? 'is-active' : ''}`} type="button" onClick={toggleRotate} aria-label="Toggle auto rotate" title="Auto rotate">
            <Rotate3D size={15} />
          </button>
          <div className="resolution-mark"><Maximize2 size={12} /> LIVE RENDER</div>
        </div>
      </div>

      {!runtime.ready && !runtime.error && (
        <div className="viewport-loading"><div className="loader-ring" /><span>COMPOSING LIGHT FIELD</span></div>
      )}
      {runtime.error && <div className="viewport-error">WebGL scene failed: {runtime.error}</div>}
      <div className="viewport-caption"><Sparkles size={12} /> LIGHT IS THE MATERIAL</div>
    </section>
  );
}
