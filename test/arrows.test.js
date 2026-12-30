import test from 'node:test'
import assert from 'node:assert/strict'
import {makeArrows} from '../src/arrows.js'

const point=(x,y)=>({pos:{x,y,z:0},screen:{x,y,z:0,w:1},visible:true,size:1,m:0,out:[]})
function connect(node,child,mode){
  const edge={node,child,mode,visible:true,color:'#ffffff',q:100,p:100}
  node.out.push(edge)
  return edge
}
const state={cubes:true,width:1,opacity:1}

test('hover follows trimmed, offset arrows even when one branch is filtered',()=>{
  const a=point(0,50),b=point(100,50)
  const ec=connect(a,b,'EC'),positron=connect(a,b,'e+')
  const arrows=makeArrows(2)
  arrows.update(a.out,state,100,100)
  assert.equal(arrows.pick(50,42,100),ec)
  assert.equal(arrows.pick(50,58,100),positron)
  assert.equal(arrows.pick(5,42,100),null)
  ec.visible=false
  arrows.update(a.out,state,100,100)
  assert.equal(arrows.pick(50,42,100),null)
  assert.equal(arrows.pick(50,58,100),positron)
})

test('arrows-only picks include the ends and favour the highlighted path at crossings',()=>{
  const horizontal=connect(point(0,50),point(100,50),'B-')
  const vertical=connect(point(50,0),point(50,100),'A')
  const chain={edges:new Set([vertical])}
  const arrows=makeArrows(2)
  arrows.update([horizontal,vertical],{...state,cubes:false,chain},100,100)
  assert.equal(arrows.pick(1,50,100),horizontal)
  assert.equal(arrows.pick(52,50,100),vertical)
  assert.equal(arrows.pick(75,75,100),null)
})
