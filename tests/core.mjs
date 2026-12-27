import test from 'node:test';
import assert from 'node:assert/strict';
import {clamp,pose,chooseChapter} from '../src/core/character-controller.js';
import {updateScene} from '../src/core/scene-director.js';

test('scroll pose is bounded, deterministic and reversible',()=>{
  assert.equal(clamp(-5,0,1),0);
  assert.equal(clamp(5,0,1),1);
  const first=pose(.27), end=pose(.85);
  assert.notDeepEqual(first,end);
  assert.deepEqual(pose(.27),first);
  for(let i=-10;i<=110;i++){
    const p=pose(i/100);
    assert(Math.abs(p.image)<=15);
    assert(Math.abs(p.x)<=24);
    assert(Math.abs(p.y)<=8);
    assert(Math.abs(p.rotation)<=4);
  }
});
test('static preference and mobile have exactly zero motion',()=>{
  for(const p of [0,.5,1])assert.deepEqual(pose(p,true),{image:0,x:0,y:0,rotation:0});
});
test('same chapter is selected on reverse, end and direct section positions',()=>{
  const ch=[{id:'home',top:-400,bottom:250},{id:'about',top:250,bottom:1100},{id:'work',top:1100,bottom:2100}];
  assert.equal(chooseChapter(ch,200,900),'home');
  assert.equal(chooseChapter(ch,350,900),'about');
  assert.equal(chooseChapter(ch,200,900),'home');
  assert.equal(chooseChapter(ch,350,900,true),'work');
  assert.equal(chooseChapter([],200,900),'');
});
test('scene update writes finite transform-only offsets',()=>{
  const props=new Map(),scene={style:{setProperty:(k,v)=>props.set(k,v)}};
  updateScene(scene,.8,false);
  assert.equal(props.get('--scene-shift'),'9.00px');
  assert.equal(props.get('--bird-x'),'14.40px');
  updateScene(scene,1,true);
  assert.equal(props.get('--scene-shift'),'0.00px');
  assert.equal(props.get('--bird-rotate'),'0.00deg');
});
