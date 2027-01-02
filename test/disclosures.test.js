import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createNetwork} from '../src/nuclides.js'
import {dashed,isotopeTotal,isTransition} from '../src/decay.js'
import {arrowTooltip,recordMarkup} from '../src/inspect.js'
import {branchDisclosure,conditionalNote,unknownState,unavailable,compactLife,routeLine} from '../src/disclosures.js'
import {branchShare} from '../src/quantities.js'

const data=JSON.parse(readFileSync(new URL('../public/data.json',import.meta.url)))
const {nodes,edges}=createNetwork(data)
const records=new Map(nodes.map(n=>[n.label,n]))
const panel=label=>recordMarkup(records.get(label),'orbital')
const route=(label,mode)=>records.get(label).out.find(e=>e.mode===mode)
const notes=e=>{
  const {plain,technical}=branchDisclosure(e)
  return [...plain,...technical].join(' ')
}

test('metadata leaves every adopted row, branch and graph endpoint unchanged',()=>{
  // Original snapshot, before the addition of the separate properties object.
  assert.equal(createHash('sha256').update(JSON.stringify(data.rows)).digest('hex'),
    'bc0b8b8f6a1ffb09a344b2194a1a4e4ce3cdc3e06eb85129e8f1113118a07035')
  assert.deepEqual([nodes.filter(n=>!n.m).length,nodes.filter(n=>n.m).length,edges.length,
    edges.filter(isotopeTotal).length,nodes.flatMap(n=>n.out).filter(e=>e.note==='unresolved').length],
    [3443,2055,5736,2113,584])
})

test('all mapped branches give the same evidence in both directions, with applicable energy and next steps only',()=>{
  const panels=nodes.map(n=>recordMarkup(n,'orbital'))
  for(const e of edges){
    const {child,node,mode,p,q}=e
    const id=node.label+' '+mode+' '+child.label
    const {labels,plain,technical,citation}=branchDisclosure(e)
    const text=[...plain,...technical].join(' ')
    const tip=arrowTooltip(e)
    assert.equal(dashed(e),p==null||q==null,id)
    assert.equal(routeLine(e).includes('dashed'),dashed(e),id)
    assert.equal(tip.includes('Percentage unknown'),p==null,id)
    if(p!=null)assert.ok(tip.includes(branchShare(e)),id)
    assert.equal(tip.includes(unavailable),q==null,id)
    assert.equal(labels.includes(unknownState),isotopeTotal(e),id)
    assert.equal(text.includes('show one possible next step'),isotopeTotal(e)&&child.out.some(isTransition),id)
    assert.equal(text.includes('Atlas calculation'),q!=null,id)
    if(q==null)assert.doesNotMatch(text,/Q uses|calculate the energy release|Atlas calculation|Subtract daughter excitation/,id)
    if(isotopeTotal(e))assert.equal(text.includes('Q uses the daughter ground state'),q!=null,id)
    if(e.source?.conditional)assert.ok(tip.includes(conditionalNote),id)
    for(const s of [citation,...labels,...plain,...technical]){
      assert.ok(panels[node.id].includes(s)&&panels[child.id].includes(s),id+' · '+s)
    }
  }
})

test('no button, onward path or invented calculation for unresolved transitions',()=>{
  for(const n of nodes){
    const html=recordMarkup(n,'binding')
    assert.doesNotMatch(html,/undefined|NaN|\[object Object\]|Q unknown|Level unresolved/,n.label)
    const ids=[...html.matchAll(/ aria-controls="([^"]+)"/g)].map(m=>m[1])
    assert.equal(ids.length,n.out.length+n.parents.length,n.label)
    for(const id of ids)assert.ok(html.includes('id="'+id+'" hidden'),n.label)
    for(const e of n.out.filter(e=>e.note==='unresolved')){
      assert.equal(e.child,undefined)
      assert.match(notes(e),/do not identify a single lower state/)
      assert.doesNotMatch(notes(e),/Atlas calculation|possible next step/)
      assert.match(html,/Final energy state unknown/)
    }
  }
  for(const label of ['Hf-178m3','Y-98m3'])assert.match(panel(label),/percentage covers all such transitions together/)
})

test('reported percentages, inferred totals and unknown shares have distinct meanings',()=>{
  assert.match(panel('Ni-48'),/115%.*large uncertainty.*45% beta total/)
  assert.match(panel('Cd-129'),/100%.*release a neutron.*no split between In-129 and In-128/)
  assert.match(notes(route('Cd-129','B-')),/percentage for β−n is unknown/)
  assert.match(notes(route('Be-14','B-')),/β−α.*upper limit.*&lt;0\.004%/)
  assert.match(notes(route('Cd-129','B-n')),/100% beta total.*without neutron emission/)
  assert.match(notes(route('Pa-234m','B-')),/observed.*wasn’t measured directly.*normalization/)
  assert.match(panel('Ir-175'),/no observation[^]*99\.15% · inferred[^]*no evidence/)
  assert.match(notes(route('Au-178','B+')),/total share wasn’t measured directly.*share for this daughter alone is unknown/)
  assert.match(notes(route('U-238','A')),/rounds to 100%.*Rare alternatives/)
  assert.doesNotMatch(notes(route('Rb-86m','IT')),/rounds to 100%/)
  assert.match(notes(route('B-14','B-')),/β−2n.*Subtract β−n 6\.04 ± 0\.23%.*assigns zero/)
  assert.match(panel('Be-11'),/Experiments disagree[^]*1907\.00114[^]*2407\.09846[^]*0\.00022%/)
  assert.doesNotMatch(arrowTooltip(route('Be-11','B-A')),/Experiments disagree/)
  assert.match(notes(route('Te-123','EC')),/no finite half-life.*no decay rate.*CUORE preprint.*retains/)
})

test('property-level source, bound scope and availability survive formatting',()=>{
  assert.deepEqual(nodes.filter(n=>n.provenance.liveTime).map(n=>n.label),['F-13','K-34','Sc-39','Rb-73'])
  assert.match(panel('F-13'),/IAEA LiveChart[^]*4\.5172050997166895e-22 ± 1\.2075696801222834e-22/)
  assert.match(panel('Sc-39'),/IAEA[^]*NUBASE2026 limit[^]*&lt;25 ns/)
  assert.match(panel('Pb-204'),/Alpha search limit[^]*>140 quadrillion years[^]*only for the process studied/)
  assert.match(panel('Ta-180m'),/Observationally stable[^]*>290 quadrillion years[^]*Majorana search/)
  assert.match(panel('Sc-56m'),/unsure which state[^]*Calculation unavailable/)
  assert.match(panel('Th-229m'),/truncates the excitation uncertainty/)
  assert.match(panel('Na-17'),/Half-life[^]*Unavailable[^]*Neither the adopted evaluation/)
  assert.equal(compactLife(records.get('Te-123')),'Classified as stable')
  for(const name of ['Ni-48','K-31','Al-20']){
    for(const e of records.get(name).out){
      assert.match(notes(e),/estimate.*can be observed/)
      assert.doesNotMatch(notes(e),/Q uses|Atlas calculation/)
    }
  }
  for(const [label,mode,pattern] of [
    ['Po-210','A',/ground state as a reference.*ENSDF Pb-206/],
    ['Pb-195','B+',/thallium-195.*calculate the energy release and show one possible next step/],
    ['Ga-77','B-',/separate share.*Explicit daughter-state/],
    ['Mo-99','B-',/Cumulative feeding.*IAEA Mo-99/],
    ['Cs-137','B-',/Cumulative feeding.*DDEP Cs-137/],
    ['Fe-60','B-',/ENDF.*ENSDF.*58\.603.*58\.59.*178\.691.*AME2026.*Subtract daughter/]
  ])assert.match(notes(route(label,mode)),pattern)
})
