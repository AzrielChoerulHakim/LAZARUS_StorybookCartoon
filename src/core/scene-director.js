import { pose } from './character-controller.js';
export function updateScene(scene, progress, isStatic) {
  const {image,x,y,rotation}=pose(progress,isStatic);
  scene.style.setProperty('--scene-shift',image.toFixed(2)+'px');
  scene.style.setProperty('--bird-x',x.toFixed(2)+'px');
  scene.style.setProperty('--bird-y',y.toFixed(2)+'px');
  scene.style.setProperty('--bird-rotate',rotation.toFixed(2)+'deg');
}
