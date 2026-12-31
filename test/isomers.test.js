import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createNetwork,expanded,findStates,matchesState} from '../src/nuclides.js'
import {traceDecay} from '../src/decay.js'
import {shells,stackGeometry,viewAt} from '../src/layout.js'
import {makeArrows} from '../src/arrows.js'
import {Vector3} from 'three'

const data=JSON.parse(readFileSync(new URL('../public/data.json',import.meta.url)))
const {nodes,edges}=createNetwork(data)
const byLabel=new Map(nodes.map(n=>[n.label,n]))
const get=label=>byLabel.get(label)
const grounds=nodes.filter(n=>!n.m)

test('indices are unique and preserve gaps, without resonances or withdrawn states',()=>{
  assert.equal(nodes.length,5498)
  assert.equal(byLabel.size,nodes.length)
  assert.equal(grounds.length,3443)
  assert.equal(grounds.filter(n=>n.levels.length>1).length,1396)
  for(const n of nodes){
    assert.equal(n.levels[0].m,0)
    assert.ok(n.levels.every(x=>x.z===n.z&&x.n===n.n))
    if(n.m)assert.ok(n.m<=6&&n.t>=1e-7)
  }
  assert.deepEqual(get('Sb-125').levels.map(x=>x.m),[0,1,2,4])
  assert.ok(!get('W-174m')&&!get('Li-10m')&&!get('Be-13m3'))
  assert.equal(get('Ru-91m').excitation,430)
  assert.equal(get('Sc-56m').excitation,null)
  assert.ok(get('Sc-56m').flags.includes('*'))
  assert.ok(get('Sc-56m').out.every(edge=>edge.q==null))
})

test('search treats state numbers separately from mass in both naming orders',()=>{
  const first=q=>findStates(q,nodes,grounds)[0]?.label
  for(const q of ['Tc-99m','technetium 99m1','TC99M','99mTc','99m Technetium'])assert.equal(first(q),'Tc-99m')
  for(const q of ['178m2Hf','hafnium-178m2','Hf178m2'])assert.equal(first(q),'Hf-178m2')
  assert.equal(first('180mTa'),'Ta-180m')
  assert.equal(first('Ta-180g'),'Ta-180')
  assert.equal(first('71Ga'),'Ga-71')
  assert.equal(first('99Mo'),'Mo-99')
  assert.equal(first('99Tc'),'Tc-99')
  assert.ok(findStates('',nodes,grounds).every(Boolean))
  assert.deepEqual(findStates('Ta180',nodes,grounds).map(n=>n.m),[0,1,2,3,4])
})

test('Mo-99 feeds two states, and Tc-99m can reach Ru-99 by two routes',()=>{
  const mo=get('Mo-99'),tc=get('Tc-99m'),ground=get('Tc-99')
  assert.deepEqual(mo.out.map(e=>[e.child.label,e.p]),[['Tc-99m',87.6],['Tc-99',12.4]])
  assert.equal(tc.spin,'1/2-')
  assert.equal(tc.t,6.0066*3600)
  assert.equal(tc.abundance,null)
  assert.equal(tc.excitation,142.6836)
  assert.equal(tc.parents[0].node,mo)
  assert.equal(tc.out[0].child,ground)
  assert.equal(tc.out[0].kind,'IT')
  assert.equal(tc.out[1].p,.0037)
  assert.equal(tc.out[1].child,get('Ru-99'))
  assert.ok(Math.abs(mo.out[1].q-mo.out[0].q-tc.excitation)<1e-6)
  assert.ok(Math.abs(tc.out[1].q-ground.out[0].q-tc.excitation)<1e-6)
  const chain=traceDecay(tc,.1)
  assert.ok(chain.nodes.has(get('Ru-99'))&&!chain.edges.has(tc.out[1]))
  assert.ok(!traceDecay(tc,90).nodes.has(mo))
})

test('Ta-180m alone carries the natural abundance and has no observed decay',()=>{
  const ta=get('Ta-180m'),ground=get('Ta-180')
  assert.deepEqual(nodes.filter(n=>n.stable&&n.m).map(n=>n.label),['Ta-180m'])
  assert.equal(ta.life,'Observationally stable')
  assert.equal(ta.spin,'9-')
  assert.equal(ta.excitation,77.3)
  assert.equal(ta.abundance,'0.01176')
  assert.equal(ground.abundance,null)
  assert.equal(ground.t,8.154*3600)
  assert.equal(ground.spin,'1+')
  assert.equal(ta.out.length,0)
  assert.ok(ta.parents.some(e=>e.node===get('Hf-180m')&&e.p===.31))
  assert.ok(ta.parents.some(e=>e.node===get('Ta-180m2')&&e.mode==='IT'))
  assert.ok(!traceDecay(ta).nodes.has(ground))
})

test('resolved IT reduces excitation at fixed Z and N and skips unresolved endpoints',()=>{
  const it=edges.filter(e=>e.mode==='IT')
  assert.ok(it.length>850)
  for(const {node,child,q} of it){
    assert.equal(node.levels,child.levels)
    assert.ok(node.m>child.m)
    assert.ok(node.excitation>child.excitation)
    if(q!=null)assert.ok(Math.abs(node.excitation-child.excitation-q)<1e-6)
  }
  assert.equal(get('Th-229m').out[0].q,.008356)
  assert.equal(get('Th-229m').uncertainty,null)
  assert.equal(get('Hf-178m2').out[0].child,get('Hf-178m'))
  assert.ok(traceDecay(get('Hf-178m2')).nodes.has(get('Hf-178')))
  assert.ok(get('Al-26m').parents.some(e=>e.node===get('Si-26')))
  const unknown=get('Hf-178m3')
  assert.equal(unknown.out[0].note,'unresolved')
  assert.equal(unknown.out[0].child,undefined)
  assert.equal(traceDecay(unknown).edges.size,0)
  assert.ok(edges.filter(e=>e.child.m).length>120)
})

test('stack selection and filters keep every visible state reachable',()=>{
  const tc=get('Tc-99m'),ground=tc.levels[0]
  ground.visible=true
  assert.equal(expanded(tc,{cubes:true}),false)
  // Hiding the cubes must not unfold stacks and expose their IT arrows.
  assert.equal(expanded(tc,{cubes:false}),false)
  assert.equal(expanded(tc,{cubes:false,selected:ground}),true)
  assert.equal(expanded(tc,{cubes:true,selected:ground}),true)
  assert.equal(expanded(tc,{cubes:true,chain:traceDecay(get('Mo-99'))}),true)
  ground.visible=false
  assert.equal(expanded(tc,{cubes:true}),true)
  assert.ok(matchesState(tc,'isomers')&&!matchesState(ground,'isomers'))
  assert.ok(!matchesState(tc,'ground')&&matchesState(ground,'ground'))
  assert.ok(!matchesState(tc,'multiple')&&matchesState(get('Ta-180m2'),'multiple'))
})

test('even six isomers fit between periods at minimum spacing and maximum size',()=>{
  for(const kind of [...shells,'cycle'])for(const spacing of [.6,1,2])for(const size of [.5,1.25]){
    const view=viewAt(kind,kind==='cycle'?180:100)
    const s={view,spacing,size}
    const margin=.49*size
    for(const ground of grounds){
      let last=margin
      for(const n of ground.levels.slice(1)){
        n.unit=.98
        const {height,scale}=stackGeometry(n,s,1)
        assert.ok(height-scale/2>=last-1e-10)
        last=height+scale/2
        assert.ok(last+margin<=(6.5+3.5*view.neutron)*spacing+1e-10)
        assert.deepEqual(stackGeometry(n,s,0),{height:0,scale:0})
        assert.equal(stackGeometry(n,{...s,view:viewAt('electron',0)},0).scale,n.unit*size)
      }
    }
  }
})

test('no degenerate IT ribbon or pick target survives a collapsed table stack',()=>{
  const arrows=makeArrows(1)
  const edge={...get('Tc-99m').out[0],visible:true}
  edge.node={...edge.node,pos:new Vector3(),size:0}
  edge.child={...edge.child,pos:new Vector3(),size:.7}
  const state={width:1,opacity:.4,cubes:true}
  assert.equal(arrows.update([edge],state,800,600),0)
  assert.equal(edge.drawn,false)
  edge.node.size=.5
  edge.node.pos.y=1.5
  assert.equal(arrows.update([edge],state,800,600),1)
  assert.equal(edge.drawn,true)
})
