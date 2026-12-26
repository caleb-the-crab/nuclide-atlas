import test from 'node:test'
import assert from 'node:assert/strict'
import {Spherical,Vector3} from 'three'
import {viewAt} from '../src/layout.js'
import {createCameraDirection} from '../src/scene.js'

const up=new Vector3(0,1,0)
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

test('orbit changes during playback persist through a full revolution and wrap',()=>{
  const direction=createCameraDirection()
  let dir=direction(viewAt('cycle',350))
  for(let i=350;i<=720;i++){
    if(i===355)dir=orbit(dir,.6,-.3)
    dir=direction(viewAt('cycle',i%360),dir)
    const base=diagonal.clone().applyAxisAngle(up,i*Math.PI/180)
    close(dir,i<355?base:orbit(base,.6,-.3))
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
