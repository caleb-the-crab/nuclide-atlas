import test from 'node:test'
import assert from 'node:assert/strict'
import {Spherical,Vector3} from 'three'
import {blendViews,viewAt} from '../src/layout.js'
import {createCameraDirection} from '../src/scene.js'

const chart=viewAt('electron',0),table=viewAt('electron',100)
const front=new Vector3(0,0,1),diagonal=new Vector3(-.87,.43,1).normalize()
function orbit(dir,yaw,tilt){
  const angles=new Spherical().setFromVector3(dir)
  angles.theta+=yaw
  angles.phi-=tilt
  return new Vector3().setFromSpherical(angles)
}
function close(actual,expected){
  assert.ok(actual.distanceTo(expected)<1e-9)
}

test('folds retain the user orbit in both directions until reset',()=>{
  const direction=createCameraDirection()
  close(direction(table,front),diagonal)
  const rotated=orbit(diagonal,-.8,.2)
  let dir=direction(viewAt('electron',50),rotated)
  close(dir,orbit(new Vector3(-.435,.215,1).normalize(),-.8,.2))
  dir=direction(chart,dir)
  close(dir,orbit(front,-.8,.2))
  close(direction(table,dir),rotated)
  close(direction(table),diagonal)
  close(direction(chart,diagonal),front)
})

test('scrubbing the cycle and switching tables preserve the camera direction',()=>{
  const direction=createCameraDirection()
  const rotated=orbit(direction(table),-.8,.2)
  let dir=rotated
  for(const angle of [120,240,360,300,15,0]){
    const view=viewAt('cycle',angle)
    dir=direction(view,dir)
    close(dir,rotated)
    dir=direction(blendViews(view,table,.5),dir)
    close(dir,rotated)
  }
  close(direction(viewAt('cycle',240)),diagonal)
})

test('only user orbits change the camera during playback, including at wrap',()=>{
  const direction=createCameraDirection()
  let dir=direction(viewAt('cycle',350))
  const rotated=orbit(diagonal,.6,-.3)
  for(let i=350;i<=720;i++){
    if(i===355)dir=orbit(dir,.6,-.3)
    dir=direction(viewAt('cycle',i%360),dir)
    close(dir,i<355?diagonal:rotated)
  }
})

test('reversing a fold near the pole recovers the original tilt',()=>{
  const direction=createCameraDirection()
  direction(chart)
  const high=orbit(front,.4,1.45)
  const limited=direction(table,high)
  assert.ok(limited.y>.99999&&limited.y<1)
  close(direction(chart,limited),high)
})
