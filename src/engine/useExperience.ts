import { useEffect, useRef, useState } from 'react';
import type { RuntimeHandle } from './lifecycle/createRuntime';
import { createRuntime } from './lifecycle/createRuntime';
import type { SceneControls, SceneFactory, SceneId } from '../shared/types/experience';

export function useExperience(
  sceneId: SceneId,
  factory: SceneFactory,
  controls: SceneControls,
  onStats: (fps: number) => void,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const runtimeRef = useRef<RuntimeHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let active = true;
    setReady(false);
    setError(null);
    void createRuntime(host, sceneId, factory, onStats)
      .then((runtime) => {
        if (!active) {
          runtime.dispose();
          return;
        }
        runtimeRef.current = runtime;
        runtime.setControls(controls);
        setReady(true);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to initialize WebGL scene.');
      });

    return () => {
      active = false;
      runtimeRef.current?.dispose();
      runtimeRef.current = null;
    };
    // Scene factory changes only when the selected composition changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneId, factory]);

  useEffect(() => {
    runtimeRef.current?.setControls(controls);
  }, [controls]);

  return {
    hostRef,
    ready,
    error,
    setPaused: (paused: boolean) => runtimeRef.current?.setPaused(paused),
    setAutoRotate: (enabled: boolean) => runtimeRef.current?.setAutoRotate(enabled),
  };
}
