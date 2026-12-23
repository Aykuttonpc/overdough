import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Camera, Object3D, Scene } from 'three';
import { drew, due, newPace, shouldWait } from './pace';

export type Stage = { root: Object3D; camera: Camera; attach: (scene: Scene) => void };
function Loop({ stage, onFrame }: { stage: Stage; onFrame: (dt: number) => void }) {
  const pace = useRef(newPace()), attached = useRef(false);
  useFrame(({ gl, scene }, dt) => {
    onFrame(Math.min(dt, 0.1));
    const began = performance.now(), p = pace.current;
    if (!attached.current) { attached.current = true; stage.attach(scene); }
    if (!due(p, began)) return;
    const wait = shouldWait(p);
    gl.render(scene, stage.camera);
    // Without this the phone queues pictures faster than it draws them, and the finger feels late.
    if (wait) { const context = gl.getContext(); context.finish(); context.getError(); }
    const now = performance.now();
    drew(p, now, wait ? now - began : null);
  }, 1);
  return <primitive object={stage.root} />;
}
export const StageView = ({ stage, onFrame }: { stage: Stage; onFrame: (dt: number) => void }) => (
  <View style={StyleSheet.absoluteFill}><Canvas flat camera={stage.camera as never}><Loop stage={stage} onFrame={onFrame} /></Canvas></View>
);
