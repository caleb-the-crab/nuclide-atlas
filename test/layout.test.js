import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {createLayouts,positionAt,shells,viewAt} from '../src/layout.js'
import {createTransform} from '../src/transform.js'
import {createNetwork} from '../src/nuclides.js'

const {rows,elements}=JSON.parse(readFileSync(new URL('../public/data.json',import.meta.url)))
const {nodes}=createNetwork({rows,elements})
const {tables,configure}=createLayouts(nodes)

test('nuclear rows align the established closures and leave the last row open',()=>{
  for(const kind of ['proton','neutron']){
    const {cells,width,rows}=tables[kind]
    const ends=[2,8,20,28,50,82]
    if(kind==='neutron')ends.push(126)
    for(const [i,count] of ends.entries()){
      assert.deepEqual(cells[count],{period:i+1,col:width})
      assert.equal(cells[count+1].period,i+2)
    }
    assert.equal(rows.at(-1),kind==='proton'?'83+':'127+')
    assert.ok(cells.at(-1).col<width)
    for(let i=1;i<cells.length;i++){
      if(cells[i].period===cells[i-1].period)assert.equal(cells[i].col,cells[i-1].col+1)
    }
  }
  assert.equal(tables.neutron.cells[0].period,1)
  assert.equal(tables.neutron.cells[0].col,tables.neutron.cells[1].col-1)
})

test('all chart folds share the original chart and reach distinct, correctly stacked nuclides',()=>{
  const p=new Vector3()
  for(const excess of [false,true]){
    const spacing=excess?1.5:1
    configure(spacing,excess)
    for(const kind of shells){
      const flat=viewAt(kind,0),half=viewAt(kind,50),full=viewAt(kind,100)
      const positions=new Set(), stacks=new Map()
      for(const {z,n,e,m,levels,points} of nodes){
        assert.deepEqual(positionAt(p,points,flat).toArray(),[n-90,z-59,m*2.6])
        positionAt(p,points,full)
        assert.ok(p.equals(levels[0].points[kind]))
        assert.ok(p.toArray().every(Number.isFinite))
        assert.equal(p.z,excess?(n-z-30)*1.33:kind==='neutron'?59-z:n-89)
        if(kind==='electron'){
          assert.equal(p.x,(e.col-16.5)*(2.85*spacing))
          assert.equal(p.y,(4-e.period)*(6.5*spacing))
        }
        const key=kind==='neutron'?n:z
        const xy=[p.x,p.y].join()
        if(stacks.has(key))assert.equal(stacks.get(key),xy)
        stacks.set(key,xy)
        positions.add(p.toArray().join())
        const midpoint=p.clone().add(points.chart).multiplyScalar(.5)
        assert.ok(positionAt(p,points,half).equals(midpoint))
      }
      assert.equal(positions.size,nodes.filter(x=>!x.m).length)
      assert.equal(new Set(stacks.values()).size,stacks.size)
    }
  }
})

test('one revolution goes through the three exact tables and returns to the same pose',()=>{
  configure(1,false)
  for(const [i,kind] of [...shells,'electron'].entries()){
    const stop=viewAt('cycle',i*120)
    for(const {points} of nodes){
      assert.ok(positionAt(new Vector3(),points,stop).equals(points[kind]))
    }
    const mid=viewAt('cycle',i*120+60)
    assert.ok(Math.abs(mid[kind]-.5)<1e-12)
    assert.ok(Math.abs(mid[shells[(i+1)%3]]-.5)<1e-12)
    assert.equal(mid.chart,0)
  }
  assert.deepEqual(viewAt('cycle',360),viewAt('cycle',0))
  for(let angle=0;angle<360;angle++){
    const a=viewAt('cycle',angle),b=viewAt('cycle',angle+1)
    for(const kind of shells)assert.ok(Math.abs(a[kind]-b[kind])<.014)
    assert.ok(Math.abs(a.electron+a.proton+a.neutron-1)<1e-12)
  }
})

test('scrubbing interrupts playback and the loop can pause and resume across 360°',t=>{
  let clock=0,id=0,state
  const frames=new Map()
  t.mock.method(performance,'now',()=>clock)
  globalThis.requestAnimationFrame=fn=>{frames.set(++id,fn);return id}
  globalThis.cancelAnimationFrame=id=>frames.delete(id)
  t.after(()=>{
    delete globalThis.requestAnimationFrame
    delete globalThis.cancelAnimationFrame
  })
  function advance(ms){
    clock+=ms
    for(const [key,fn] of [...frames]){
      frames.delete(key)
      fn(clock)
    }
    assert.ok(frames.size<=1)
  }
  const control=createTransform(next=>state=next)
  control.seek(40)
  control.choose('proton')
  advance(750)
  assert.equal(state.view.proton,.4)
  control.go(100)
  advance(1100)
  assert.equal(state.view.proton,1)
  control.choose('cycle')
  advance(750)
  assert.equal(state.value,120)
  control.toggle()
  advance(6000)
  assert.equal(state.view.neutron,1)
  control.toggle()
  advance(8000)
  assert.equal(state.value,240)
  control.toggle()
  advance(6000)
  assert.equal(state.value,0)
  assert.equal(state.view.electron,1)
  assert.equal(state.playing,true)
  advance(6000)
  assert.equal(state.value,120)
  control.seek(300)
  advance(1000)
  assert.equal(state.value,300)
  assert.equal(state.playing,false)
  control.choose('neutron')
  advance(750)
  assert.equal(state.view.neutron,1)
  control.toggle()
  advance(6000)
  assert.equal(state.view.chart,1)
  assert.equal(frames.size,0)
})
