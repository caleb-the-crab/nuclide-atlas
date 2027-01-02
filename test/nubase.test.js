import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createNetwork} from '../src/nuclides.js'
import {isTransition,traceDecay} from '../src/decay.js'
import {recordMarkup} from '../src/inspect.js'

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
const data=JSON.parse(read('public/data.json'))
const {nodes,edges}=createNetwork(data)
const labels=new Map(nodes.map(n=>[n.label,n]))
const get=name=>labels.get(name)
const panel=name=>recordMarkup(get(name),'orbital')
const routes=name=>get(name).out.map(e=>[e.mode,e.child?.label,e.p])

test('Table I markers override ASCII percentages across the snapshot',()=>{
  const markers=read('raw/nubase-markers.csv').trim().split(/\r?\n/).slice(1)
  const printed=new Map()
  for(const row of markers){
    const [z,a,m,mode,marker]=row.split(',')
    printed.set([z,a,m,mode].join(),marker)
  }
  assert.equal(printed.size,873)
  assert.equal(markers.filter(s=>s.includes(',?,')).length,620)
  for(const node of nodes)for(const edge of node.out){
    const marker=printed.get([node.z,node.a,node.m,edge.mode].join())
    if(edge.note==='capture'){
      assert.equal(edge.mode,'2B+')
      assert.equal(edge.p,null)
    }else{
      assert.notEqual(marker,'?',node.label)
    }
    if(marker==='=?')assert.ok(edge.inferred,node.label)
    if(edge.inferred)assert.ok(['≈','<','>'].includes(edge.op)||edge.p==null,node.label)
    if(['<','>'].includes(edge.op))assert.ok(!isTransition(edge))
  }
  assert.deepEqual(nodes.filter(n=>n.stable&&n.out.length).map(n=>n.label),['Te-123'])
  assert.deepEqual(routes('Pb-208'),[])
  assert.deepEqual(routes('Zn-54'),[['2p','Ni-52',87]])
  assert.deepEqual(routes('Kr-67'),[['2p','Se-65',37]])
  assert.deepEqual(routes('Ca-48'),[['2B-','Ti-48',null]])
  assert.equal(get('Pa-234m').out[0].inferred,true)
  assert.match(panel('Pa-234m'),/≈99\.840%.*Inferred share.*observed, intensity unknown/s)
  assert.equal(get('F-26m').out[1].p,6)
  assert.equal(get('F-26m').out[1].inferred,true)
  assert.equal(get('Ba-114').out[0].op,'>')
  assert.match(panel('Ni-48'),/115%/)
})

test('discovery matching respects the evaluation index change and unknown years',()=>{
  assert.ok(nodes.every(n=>n.m||Number.isInteger(n.discoveryYear)))
  assert.equal(get('K-31').discoveryYear,2019)
  assert.equal(get('Tc-99m').discoveryYear,1938)
  assert.deepEqual(get('Sc-58').levels.slice(1).map(n=>[n.excitation,n.discoveryYear]),
    [[412.5,null],[580,null],[1420.7,2020]])
  assert.match(panel('Sc-58m3'),/Isomer discovery · 2020/)
  assert.doesNotMatch(panel('Sc-58m'),/Isomer discovery/)
  for(const label of ['Li-3','F-32','F-33','Og-293','Ga-82m','Ho-165m2','Mn-46m']){
    assert.ok(!get(label),label)
  }
})

test('AME2026 supplies Q for measured masses only and the new proton routes balance',()=>{
  assert.match(data.sources['mass_1.mas26'],/Ame2026/)
  assert.deepEqual(routes('K-31'),[['p','Ar-30',100]])
  assert.deepEqual(routes('Ar-30'),[['2p','S-28',100]])
  assert.deepEqual(routes('Al-20'),[['3p','Ne-17',100]])
  assert.equal(get('K-31').out[0].q,null)
  assert.equal(get('Ar-30').out[0].q,2419.9998)
  assert.equal(get('Al-20').out[0].q,null)
  assert.equal(get('Al-20').bindingEstimated,true)
  assert.deepEqual(routes('Na-22'),[['e+','Ne-22',90.33],['EC','Ne-22',9.67]])
  assert.deepEqual(routes('K-40'),[['B-','Ca-40',89.59],['EC','Ar-40',10.41]])
  assert.equal(get('U-238').out[0].q,4269.8586)
})

test('double capture, two-photon emission and complete breakup have distinct outcomes',()=>{
  const capture=edges.filter(e=>e.mode==='2B+')
  assert.deepEqual(capture.map(e=>e.node.label),['Kr-78','Xe-124','Ba-130'])
  for(const {node,child,p,q} of capture){
    assert.deepEqual([child.z,child.n,p],[node.z-2,node.n+2,null])
    assert.ok(q>0)
    assert.ok(!traceDecay(node,.01).nodes.has(child))
  }
  assert.match(panel('Xe-124'),/Follow 2EC Te-124 · Unknown/)
  assert.match(panel('Te-124'),/data-concept="doubleCapture"/)
  assert.deepEqual(routes('Ba-137m'),[['IT','Ba-137',100],['2G','Ba-137',.000262]])
  const photon=get('Ba-137m').out[1]
  assert.equal(photon.kind,'IT')
  assert.equal(photon.q,661.659)
  assert.match(panel('Ba-137m'),/data-concept="twoPhoton"/)
  assert.deepEqual(routes('O-13'),[['B+','N-13',88.8],['B+p','C-12',11.122],['B+3Ap',undefined,.078]])
  assert.match(panel('O-13'),/data-concept="breakup"[^]*Breakup[^]*No residual nucleus/)
  assert.ok(!isTransition(get('O-13').out[2]))
})

test('explicit feeding takes priority and ENDF matches levels across revisions',()=>{
  assert.deepEqual(routes('Ga-77'),[['B-','Ge-77',12],['B-','Ge-77m',88]])
  assert.ok(get('Ga-77').out.every(e=>e.note==='nubase'))
  assert.deepEqual(routes('Nb-90m4'),[['IT','Nb-90m2',100]])
  assert.equal(get('Nb-90m4').out[0].note,'endf')
  assert.deepEqual(routes('Th-234'),[['B-','Pa-234m',100]])
  assert.equal(get('Pa-234m').excitation,76.5)
  assert.equal(get('Th-234').out[0].q,194.947)
  assert.deepEqual(routes('Mo-93'),[['EC','Nb-93m',95.7],['EC','Nb-93',4.3]])
  assert.deepEqual(routes('Ru-94'),[['B+','Tc-94m',100]])
  assert.equal(get('Cd-115').out[0].child,get('In-115m'))
  assert.equal(get('Cd-115m').out[0].child,get('In-115'))
  for(const name of ['Rb-81m','I-121','Pt-197m','Po-201']){
    assert.ok(get(name).out.every(e=>e.note!=='endf'),name)
  }
  assert.equal(edges.filter(e=>e.note==='endf').length,268)
  assert.equal(edges.length,5736)
})
