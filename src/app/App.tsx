import { useMemo, useState, type CSSProperties } from 'react';
import { Aperture, AudioWaveform, ChevronRight, CircleDot, Flower2, Gauge, Leaf, Settings2, SlidersHorizontal, Waves } from 'lucide-react';
import { SceneViewport } from './SceneViewport';
import { sceneFactories } from './router/routes';
import type { SceneControls, SceneId } from '../shared/types/experience';

interface SceneInfo {
  id: SceneId;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  method: string;
  description: string;
  direction: string;
  palette: string;
  accent: string;
  keywords: string[];
}

const scenes: SceneInfo[] = [
  {
    id: 'tiger', index: '01', title: 'The Awakening', subtitle: '光之觉醒', category: 'IMAGE-DRIVEN STUDY', method: 'Contour sampling',
    description: 'A quiet guardian assembled from engraved light. The face is not a flat photograph: its contour, markings and gaze become a field of luminous points, while fine energy filaments hold the silhouette in darkness.',
    direction: 'Tension · Focus · Presence', palette: 'Ice cyan / antique gold / midnight', accent: '#8ce6df', keywords: ['IMAGE SAMPLING', 'PARTICLE FIELD', 'ENERGY FILAMENTS'],
  },
  {
    id: 'flower', index: '02', title: 'Vesper Bloom', subtitle: '暮光绽放', category: 'PROCEDURAL STUDY', method: 'Parametric petals',
    description: 'A nocturnal flower opening in slow concentric layers. Translucent petals carry fine vascular filaments; pollen glimmers at the center like a small, patient constellation.',
    direction: 'Tenderness · Renewal · Stillness', palette: 'Deep teal / mineral violet / warm pollen', accent: '#a99bfa', keywords: ['PARAMETRIC GEOMETRY', 'PETAL VEINS', 'POLLEN MOTION'],
  },
  {
    id: 'tree', index: '03', title: 'Roots of Memory', subtitle: '记忆之树', category: 'PROCEDURAL STUDY', method: 'Recursive branching',
    description: 'An ancient organism drawn as a luminous vascular network. Branches reach into the dark, roots spread below the surface, and tiny packets of light travel through the structure like memories returning home.',
    direction: 'Continuity · Resilience · Belonging', palette: 'Petrol green / pale jade / ember gold', accent: '#8bd9c6', keywords: ['RECURSIVE BRANCHES', 'ROOT NETWORK', 'FLOWING LIGHT'],
  },
];

function SceneIcon({ id }: { id: SceneId }) {
  if (id === 'tiger') return <Aperture size={17} strokeWidth={1.5} />;
  if (id === 'flower') return <Flower2 size={17} strokeWidth={1.5} />;
  return <Leaf size={17} strokeWidth={1.5} />;
}

export function App() {
  const [activeId, setActiveId] = useState<SceneId>('tiger');
  const [motion, setMotion] = useState(0.62);
  const [energy, setEnergy] = useState(0.78);
  const activeScene = scenes.find((scene) => scene.id === activeId) ?? scenes[0];
  const controls = useMemo<SceneControls>(() => ({ motion, energy }), [motion, energy]);
  const activeFactory = sceneFactories[activeId];

  return (
    <main className="studio-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-symbol"><Aperture size={19} strokeWidth={1.45} /></div>
          <div className="brand-copy"><strong>FORM / FIELD</strong><span>WEB CGI EXPERIMENTS</span></div>
        </div>
        <div className="topbar-center"><span className="topbar-kicker">DIGITAL ART / REALTIME RENDERING</span><span className="topbar-divider" /><span className="topbar-build">STUDY COLLECTION 001</span></div>
        <div className="topbar-right"><span className="system-status"><i /> SYSTEM READY</span><span className="topbar-version">R.01</span></div>
      </header>

      <div className="studio-layout">
        <aside className="sidebar">
          <div className="sidebar-section-label">COLLECTION <span>03</span></div>
          <nav className="scene-nav" aria-label="Scene collection">
            {scenes.map((scene) => (
              <button key={scene.id} type="button" className={`scene-nav-item ${activeId === scene.id ? 'is-selected' : ''}`} onClick={() => setActiveId(scene.id)}>
                <span className="nav-number">{scene.index}</span>
                <span className="nav-icon"><SceneIcon id={scene.id} /></span>
                <span className="nav-label"><strong>{scene.title}</strong><small>{scene.subtitle}</small></span>
                <ChevronRight className="nav-arrow" size={14} />
              </button>
            ))}
          </nav>

          <div className="sidebar-separator" />
          <div className="sidebar-section-label">RENDER PIPELINE</div>
          <div className="pipeline-list">
            <div><span className="pipeline-node is-done" /><span>SHAPE SOURCE</span><small>01</small></div>
            <div><span className="pipeline-node is-done" /><span>LIGHT BEHAVIOR</span><small>02</small></div>
            <div><span className="pipeline-node is-done" /><span>PARTICLE / CURVE</span><small>03</small></div>
            <div><span className="pipeline-node is-live" /><span>REALTIME COMPOSITE</span><small>04</small></div>
          </div>

          <div className="sidebar-bottom">
            <div className="sidebar-bottom-icon"><AudioWaveform size={16} /></div>
            <div><strong>CREATIVE RUNTIME</strong><span>THREE.JS / WEBGL</span></div>
            <span className="runtime-live-dot" />
          </div>
        </aside>

        <section className="workspace">
          <div className="workspace-heading">
            <div><div className="eyebrow"><span>{activeScene.category}</span><i /> <span>STUDY {activeScene.index}</span></div><h1>{activeScene.title}<span> / {activeScene.subtitle}</span></h1></div>
            <div className="heading-meta"><span className="meta-label">FORM SOURCE</span><strong>{activeScene.method}</strong></div>
          </div>

          <div className="workbench-grid">
            <div className="visual-column">
              <SceneViewport key={activeId} sceneId={activeId} factory={activeFactory} controls={controls} />
              <div className="scene-footer">
                <div className="footer-note"><span className="footer-index">FIELD NOTE / {activeScene.index}</span><p>{activeScene.direction}</p></div>
                <div className="footer-palette"><span className="meta-label">COLOR LANGUAGE</span><p>{activeScene.palette}</p></div>
              </div>
            </div>

            <aside className="inspector">
              <div className="inspector-header"><div><span className="eyebrow">COMPOSITION NOTES</span><h2>Visual intent</h2></div><Settings2 size={16} /></div>
              <p className="scene-description">{activeScene.description}</p>
              <div className="inspector-tags">{activeScene.keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}</div>

              <div className="inspector-rule" />
              <div className="control-title"><div><SlidersHorizontal size={15} /><strong>LIVE PARAMETERS</strong></div><span>01 — 02</span></div>
              <div className="parameter-control">
                <div className="parameter-label"><span>Motion amplitude</span><output>{Math.round(motion * 100)}%</output></div>
                <input type="range" min="0" max="1" step="0.01" value={motion} onChange={(event) => setMotion(Number(event.target.value))} style={{ '--range-progress': `${motion * 100}%` } as CSSProperties} />
                <div className="range-ends"><span>STILL</span><span>FLOWING</span></div>
              </div>
              <div className="parameter-control">
                <div className="parameter-label"><span>Light intensity</span><output>{Math.round(energy * 100)}%</output></div>
                <input type="range" min="0.15" max="1.35" step="0.01" value={energy} onChange={(event) => setEnergy(Number(event.target.value))} style={{ '--range-progress': `${(energy - 0.15) / 1.2 * 100}%` } as CSSProperties} />
                <div className="range-ends"><span>SUBTLE</span><span>RADIANT</span></div>
              </div>

              <div className="inspector-rule" />
              <div className="quality-row"><div><Gauge size={15} /><span>RENDER QUALITY</span></div><strong>HIGH / DPR 1.65 CAP</strong></div>
              <div className="quality-row"><div><Waves size={15} /><span>POST PROCESS</span></div><strong>UNREAL BLOOM</strong></div>
              <div className="inspector-bottom"><CircleDot size={13} /><span>INTERACTIVE SCENE</span><i /> <span>GPU ACCELERATED</span></div>
            </aside>
          </div>
          <footer className="workspace-bottom"><span>FORM / FIELD — A SMALL STUDY IN LIGHT, SHAPE AND MOTION.</span><span>DESIGNED FOR THE BROWSER <b>↗</b></span></footer>
        </section>
      </div>
    </main>
  );
}
