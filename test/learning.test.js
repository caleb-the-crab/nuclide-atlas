import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {branchConcept,concepts} from '../src/concepts.js'
import {recordMarkup} from '../src/inspect.js'
import {createNetwork,modes,matchesPopulation} from '../src/nuclides.js'
import {traceDecay} from '../src/decay.js'
import {createLayouts} from '../src/layout.js'
import {createTransform} from '../src/transform.js'
import {createExplorations,decayModes,normalizeExploration,serializeExploration} from '../src/exploration.js'
import {createLearning,lessons} from '../src/learning.js'
import {passageMarkup} from '../src/learn-ui.js'

const {nodes}=createNetwork(JSON.parse(readFileSync(new URL('../public/data.json',import.meta.url))))
const records=new Map(nodes.map(n=>[n.label,n]))
const alpha=label=>records.get(label).out.find(e=>e.mode==='A')
const lesson=lessons.find(l=>l.id==='alpha-decay')

test('context comes from the actual alpha parent, daughter and branch qualifications',()=>{
  for(const [label,from,to,counts,remaining] of [
    ['U-238','uranium-238','thorium-234',[92,146],[90,144]],
    ['Po-210','polonium-210','lead-206',[84,126],[82,124]],
    ['Rn-214','radon-214','polonium-210',[86,128],[84,126]]
  ]){
    const edge=alpha(label)
    const concept=concepts[branchConcept(edge)]
    assert.equal(concept.lesson,lesson.id)
    const html=concept.explain(edge)
    assert.ok(html.includes(from)&&html.indexOf(from)<html.indexOf(to))
    assert.ok(html.includes(`two of its ${counts[0]} protons and two of its ${counts[1]} neutrons`))
    assert.ok(html.includes(`${remaining[0]} protons and ${remaining[1]} neutrons`))
    assert.match(html,/helium-4/)
    assert.match(html,/two places down.*two places to the left/)
  }
  assert.match(concepts.alpha.explain(alpha('U-238')),/rounds to 100%/)
  assert.match(concepts.alpha.explain(alpha('Po-210')),/isotope total/)
  assert.match(concepts.alpha.explain(alpha('Xe-113')),/share of decays is unknown/)
  const feeding=concepts.alpha.explain(alpha('Pu-239'))
  assert.match(feeding,/uranium-235m/)
  assert.match(feeding,/estimate/)
  assert.doesNotMatch(feeding,/isotope total/)
})

test('incoming and outgoing information buttons resolve the same edge independently of navigation',()=>{
  for(const label of ['U-238','Rn-214','Po-210','Pu-239']){
    const edge=alpha(label)
    for(const record of [edge.node,edge.child]){
      const html=recordMarkup(record,'orbital')
      const buttons=[...html.matchAll(/<button class="concept" data-concept="alpha" data-parent="(\d+)" data-branch="(\d+)"[^>]*>/g)]
      const button=buttons.find(([,id,index])=>nodes[id].out[index]===edge)
      assert.ok(button)
      assert.ok(button[0].includes(edge.node.label+' to '+edge.child.label))
      assert.doesNotMatch(button[0],/data-id=|aria-expanded=/)
      assert.ok(html.includes(record===edge.node?'Follow α '+edge.child.label:'View parent '+label+' via α'))
      assert.match(html,/Branch details/)
      assert.match(html,/id="explainDecays"/)
    }
  }
})

test('limits, unresolved or inconsistent destinations and composite modes have no ordinary explanation',()=>{
  const edge=alpha('U-238')
  for(const patch of [{op:'<'},{op:'>'},{op:'?'},{note:'unresolved'},{mode:'B-A'},{mode:'2A'},
    {child:null},{child:records.get('Pb-206')},{node:null},{node:{...edge.node,n:undefined}}]){
    assert.equal(branchConcept({...edge,...patch}),undefined)
  }
  for(const label of ['Cs-112','Tl-182','Es-241'])assert.equal(branchConcept(alpha(label)),undefined)
  for(const n of nodes)for(const e of n.out){
    if(!branchConcept(e))continue
    assert.equal(e.mode,'A')
    assert.ok(e.child.parents.includes(e))
    assert.equal(n.n-n.z,e.child.n-e.child.z)
    assert.doesNotMatch(concepts.alpha.explain(e),/undefined|NaN/)
  }
})

test('all authored views resolve, the prepared chart isolates both alpha arrows and excess folds to equal depth',()=>{
  assert.deepEqual(lessons.map(l=>l.id),['alpha-decay'])
  for(const entry of lessons){
    for(const view of [entry.view,...entry.passages.map(p=>p.view)].filter(Boolean)){
      if(view.nucleus)assert.ok(records.has(view.nucleus),view.nucleus)
    }
  }
  const view=normalizeExploration(lesson.view)
  assert.equal(view.nucleus,'Po-210')
  assert.equal(view.position,0)
  assert.equal(view.states,'ground')
  assert.deepEqual(view.modes,['alpha'])
  assert.deepEqual(view.layers,['cubes','arrows','symbols','grid'])
  const chain=traceDecay(records.get(view.nucleus),view.branch)
  const shown=[...chain.edges].filter(e=>view.modes.some(k=>decayModes[k]===e.kind)&&
    matchesPopulation(e.node,view.states,0,Infinity)&&!e.child.m)
  assert.deepEqual(shown.map(e=>[e.node.label,e.child.label]).sort(),[['Po-210','Pb-206'],['Rn-214','Po-210']])
  assert.ok(shown.every(e=>e.color===modes['α']))
  const trio=['Rn-214','Po-210','Pb-206'].map(label=>records.get(label))
  assert.deepEqual(trio.map(n=>[n.z,n.n,n.n-n.z]),[[86,128,42],[84,126,42],[82,124,42]])
  const layouts=createLayouts(trio)
  layouts.configure(1,false)
  assert.equal(new Set(trio.map(n=>n.points.electron.z)).size,3)
  layouts.configure(1,true)
  assert.equal(new Set(trio.map(n=>n.points.electron.z)).size,1)
  for(const n of trio){
    assert.ok(lesson.passages[4].body.includes(`${n.n} − ${n.z} = 42`))
    if(n.z!==86)assert.ok(lesson.passages[2].body.includes(`${n.a} = ${n.z} + ${n.n}`))
  }
})

test('seven passages include ungraded questions, accessible maths and protected external reading',()=>{
  assert.equal(lesson.passages.length,7)
  const html=lesson.passages.map((passage,step)=>{
    if(step<6)assert.ok(passage.question.endsWith('?'))
    return passageMarkup({lesson,step})
  })
  assert.match(html[1],/transmutation-and-nuclear-energy/)
  assert.match(html[2],/role="math" aria-label="A equals Z plus N"/)
  assert.match(html[5],/N − 2 − Z \+ 2 = N − Z/)
  assert.match(html[6],/Beyond the Atlas[\s\S]*0\.00123%[\s\S]*803 kiloelectronvolts/)
  assert.match(html[6],/ensnds\/206\/Pb\/a_decay.pdf/)
  assert.ok(html.slice(0,6).filter(h=>h.includes('<a ')).length>=3)
  for(const [link] of html.join('').matchAll(/<a [^>]*>/g)){
    assert.match(link,/href="https:\/\//)
    assert.match(link,/target="_blank" rel="noopener noreferrer"/)
  }
})

function fixture(storage,catalogue=lessons){
  const events=[]
  let view,selection
  const atlas=createExplorations(nodes,{
    read:()=>view,configure:v=>view=v,select:n=>selection=n,
    frame:()=>events.push(selection?.label)
  })
  atlas.apply({nucleus:'U-238',layout:'triple',position:87.2,states:'isomers',layers:[],modes:[],
    depth:'excess',colour:'binding',projection:'perspective',branch:47,opacity:.75,spacing:1.5,
    camera:{target:[1,-2,3],yaw:2,polar:1,width:20,height:14}})
  const session=createLearning(atlas,c=>events.push(c?c.step:'closed'),catalogue,storage)
  return {atlas,session,events}
}

test('lesson restores a single original checkpoint, even after wandering, restarting and reaching boundaries',()=>{
  const {atlas,session,events}=fixture()
  const original=atlas.capture()
  session.start('missing')
  session.start(lesson.id,7)
  session.start(lesson.id,-1)
  session.move(1)
  assert.equal(session.current,null)
  session.start(lesson.id)
  session.move(-1)
  assert.deepEqual(events,['U-238',0,'Po-210'])
  assert.deepEqual(atlas.capture(),normalizeExploration(lesson.view))
  const wander={...original,nucleus:'Pb-206'}
  atlas.apply(wander)
  for(let i=0;i<8;i++)session.move(1)
  assert.equal(session.current.step,6)
  session.move(-1)
  assert.equal(session.current.step,5)
  assert.deepEqual(atlas.capture(),wander)
  assert.doesNotMatch(serializeExploration(atlas.capture()),/lesson|step/)
  session.example()
  assert.equal(session.current.step,5)
  assert.deepEqual(atlas.capture(),normalizeExploration(lesson.view))
  session.start(lesson.id,6)
  session.close()
  session.close()
  session.example()
  assert.equal(session.current,null)
  assert.deepEqual(events.slice(-2),['closed','U-238'])
  assert.deepEqual(atlas.capture(),original)
})

test('only the lesson id and step persist, and resume applies the last prepared view',()=>{
  const saved=new Map()
  const storage=()=>({getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)})
  const entry={...lesson,passages:[{},{view:{nucleus:'Pb-206'}},{}]}
  const {session,atlas}=fixture(storage,[entry])
  session.start(entry.id)
  session.move(1)
  assert.equal(atlas.capture().nucleus,'Pb-206')
  session.move(1)
  session.close()
  assert.deepEqual(JSON.parse([...saved.values()][0]),{id:lesson.id,step:2})
  const fresh=fixture(storage,[entry])
  const recent=fresh.session.recent
  assert.equal(fresh.session.current,null)
  fresh.session.start(recent.lesson.id,recent.step)
  assert.equal(fresh.session.current.step,2)
  assert.equal(fresh.atlas.capture().nucleus,'Pb-206')
  fresh.session.move(-1)
  fresh.session.move(-1)
  assert.equal(fresh.atlas.capture().nucleus,'Po-210')
})

test('missing, blocked, full and stale storage leave navigation and in-memory resume usable',()=>{
  const bad=()=>{throw Error('blocked')}
  for(const value of [null,'{','null','[]','{"id":"no","step":0}',...[7,-1,2.3,'1',null].map(step=>JSON.stringify({id:lesson.id,step}))]){
    const {session}=fixture(value===null?bad:()=>({getItem:()=>value,setItem:bad}))
    assert.equal(session.recent,null)
    session.start(lesson.id)
    session.move(1)
    session.close()
    assert.deepEqual(session.recent,{lesson,step:1})
  }
})

test('reduced motion can reach the final table and switch layouts without an animation frame',()=>{
  const transform=createTransform(()=>{},()=>true)
  transform.restore(normalizeExploration(lesson.view))
  transform.go(100)
  assert.equal(transform.capture().blend.electron,1)
  transform.choose('neutron')
  assert.equal(transform.capture().blend.neutron,1)
})
