import { pose } from './character-controller.js';
export function updateScene(scene, progress, isStatic) {
  const {image}=pose(progress,isStatic);
  scene.style.setProperty('--scene-shift',image.toFixed(2)+'px');
}
