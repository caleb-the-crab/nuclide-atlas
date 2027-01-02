import {branchShare,readableLife} from '../src/quantities.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {branchConcept,concepts} from '../src/concepts.js'
import {decayLabel,recordMarkup} from '../src/inspect.js'
import {createNetwork,modes,matchesPopulation} from '../src/nuclides.js'
import {traceDecay} from '../src/decay.js'
import {createLayouts} from '../src/layout.js'
import {createTransform} from '../src/transform.js'
import {createExplorations,decayModes,lifetimes,normalizeExploration,serializeExploration} from '../src/exploration.js'
import {createLearning,lessons} from '../src/learning.js'
import {passageMarkup} from '../src/learn-ui.js'

const {nodes}=createNetwork(JSON.parse(readFileSync(new URL('../public/data.json',import.meta.url))))
const records=new Map(nodes.map(n=>[n.label,n]))
const alpha=label=>records.get(label).out.find(e=>e.mode==='A')
const lesson=lessons.find(l=>l.id==='alpha-decay')
const betaLesson=lessons.find(l=>l.id==='beta-decay')
const itLesson=lessons.find(l=>l.id==='isomeric-transition')
const emissionLesson=lessons.find(l=>l.id==='proton-neutron-emission')
const delayedLesson=lessons.find(l=>l.id==='beta-delayed-particle-emission')
// Expected net chart movements and numbers of mapped arrows in this snapshot.
const delayedChanges={
  'B-n':['delayedNeutron',1,-2,398],'B+p':['delayedProton',-2,1,213],
  'B+A':['delayedAlphaPlus',-3,-1,30],'B-2n':['delayedTwoNeutrons',1,-3,64],
  'B+2p':['delayedTwoProtons',-3,1,15],'B-A':['delayedAlphaMinus',-1,-3,11],
  'B-t':['delayedTriton',0,-3,3],'B-3n':['delayedThreeNeutrons',1,-4,5],
  'B-d':['delayedDeuteron',0,-2,2],'B+pA':['delayedProtonAlpha',-4,-1,3],
  'B+3p':['delayedThreeProtons',-4,1,5],'B-p':['delayedProtonMinus',0,-1,1],
  'B-4n':['delayedFourNeutrons',1,-5,1]
}
const branchTo=(from,mode,to)=>records.get(from).out.find(e=>e.mode===mode&&e.child?.label===to)
const betaBranches=[
  ['C-14','B-','N-14','betaMinus',100],['O-14','B+','N-14','captureOrPositron',100],
  ['Na-22','e+','Ne-22','positronEmission',90.33],['Na-22','EC','Ne-22','electronCapture',9.67],
  ['Cu-64','B-','Zn-64','betaMinus',38.48],['Cu-64','B+','Ni-64','captureOrPositron',61.52]
]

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
    assert.ok(html.includes(`mass number falls from ${edge.node.a} to ${edge.child.a}`))
    assert.match(html,/helium-4/)
    assert.match(html,/two places down.*two places to the left/)
  }
  assert.match(concepts.alpha.explain(alpha('U-238')),/rounds to 100%/)
  assert.match(concepts.alpha.explain(alpha('Po-210')),/forms in each energy state/)
  assert.match(concepts.alpha.explain(alpha('I-111')),/share of decays is unknown/)
  const feeding=concepts.alpha.explain(alpha('Pu-239'))
  assert.match(feeding,/uranium-235m/)
  assert.match(feeding,/estimate/)
  assert.doesNotMatch(feeding,/forms in each energy state/)
})

test('beta explanations follow the exact source mode, parent, daughter and counts',()=>{
  const text=e=>concepts[branchConcept(e)].explain(e).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()
  for(const [from,mode,to,key,share] of betaBranches){
    const edge=branchTo(from,mode,to)
    assert.equal(edge.p,share)
    assert.equal(branchConcept(edge),key)
    assert.equal(concepts[key].lesson,betaLesson.id)
    assert.ok(text(edge).includes(`${edge.child.z} protons and ${edge.child.n} neutrons`))
    assert.ok(text(edge).includes(`mass number stays at ${edge.node.a}`))
    assert.match(text(edge),mode==='B-'?/one place up and one to the left/:/one place down and one to the right/)
  }
  assert.match(text(branchTo('C-14','B-','N-14')),/A neutron in carbon-14 becomes a proton\. An electron and an electron antineutrino leave the nucleus\..*nitrogen-14/)
  assert.match(text(branchTo('Na-22','e+','Ne-22')),/A proton in sodium-22 becomes a neutron\. A positron and an electron neutrino leave the nucleus\..*neon-22/)
  assert.match(text(branchTo('Na-22','EC','Ne-22')),/A proton in sodium-22 captures an atomic electron and becomes a neutron\. An electron neutrino leaves the nucleus\..*neon-22/)
  assert.match(text(branchTo('O-14','B+','N-14')),/In oxygen-14, a proton becomes a neutron\..*captures an atomic electron.*emits a positron.*electron neutrino.*nitrogen-14.*doesn’t tell us how many decays emit a positron/)
  assert.match(text(branchTo('H-3','B-','He-3')),/2 protons and 1 neutron\./)
  assert.match(text(branchTo('Cu-64','B+','Ni-64')),/61\.52% shown here is the combined share/)
  const chlorine=text(branchTo('Ar-31','B+','Cl-31'))
  assert.match(chlorine,/beta total \(100%\).*share for this daughter alone is unknown/)
  assert.doesNotMatch(chlorine,/% shown here is the combined share/)
})

test('beta information buttons resolve the same edge from the parent and the daughter',()=>{
  for(const [from,mode,to,key] of betaBranches){
    const edge=branchTo(from,mode,to)
    for(const record of [edge.node,edge.child]){
      const html=recordMarkup(record,'orbital')
      const button=[...html.matchAll(/<button class="concept" data-concept="(\w+)" data-parent="(\d+)" data-branch="(\d+)"[^>]*>/g)]
        .find(([,,id,index])=>nodes[id].out[index]===edge)
      assert.ok(button,`${from} ${mode} from ${record.label}`)
      assert.equal(button[1],key)
      assert.ok(button[0].includes(`${concepts[key].title.toLowerCase()} · ${from} to ${to}`))
    }
  }
})

test('beta explanations distinguish the particle change from the share and daughter state',()=>{
  const explain=(...args)=>{
    const edge=branchTo(...args)
    return concepts[branchConcept(edge)].explain(edge)
  }
  assert.match(explain('Mg-22','B+','Na-22'),/sodium-22[^]*forms in each energy state/)
  assert.match(explain('Th-234','B-','Pa-234m'),/protactinium-234m[^]*estimate[^]*ENDF/)
  assert.match(explain('Mo-99','B-','Tc-99m'),/technetium-99m[^]*rapid changes in energy/)
  assert.doesNotMatch(explain('Mo-99','B-','Tc-99'),/forms in each energy state/)
  assert.match(explain('Tc-99m','B-','Ru-99'),/technetium-99m[^]*ruthenium-99/)
  assert.match(explain('Nb-91m','e+','Zr-91'),/niobium-91m[^]*positron[^]*zirconium-91/)
  assert.match(explain('Md-258m','EC','Fm-258'),/share of decays is unknown/)
  assert.match(explain('Te-123','EC','Sb-123'),/stable[^]*no decay rate/)
  assert.match(explain('Li-9','B-','Be-9'),/beryllium-9[^]*particles escape afterwards.*subtracts those routes/)
  assert.match(explain('Be-14','B-','B-14'),/total \(100%\) includes decays[^]*share for this daughter alone is unknown/)
})

test('beta templates reject limits, inconsistent endpoints and delayed particle modes',()=>{
  const edge=branchTo('C-14','B-','N-14')
  for(const patch of [{op:'<'},{op:'>'},{op:'?'},{note:'unresolved'},{note:'inclusive 100%'},
    {mode:'B+'},{mode:'2B-'},{mode:'B-n'},{child:null},{child:records.get('O-14')},{child:{...edge.child,m:1}},
    {child:{...edge.child,n:8,a:15}},{node:{...edge.node,z:undefined}}]){
    assert.equal(branchConcept({...edge,...patch}),undefined)
  }
  const delayed=branchTo('Li-9','B-n','Be-8')
  assert.equal(concepts.betaMinus.matches(delayed),false)
  assert.equal(branchConcept(delayed),'delayedNeutron')
  assert.match(recordMarkup(records.get('Be-8'),'orbital'),/Explain beta-delayed neutron emission · Li-9 to Be-8/)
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
  for(const label of ['Au-189','Tl-182','Es-241'])assert.equal(branchConcept(alpha(label)),undefined)
})

test('every arrow has the same explanation at both ends and multiple products only have a parent button',()=>{
  const changes={
    A:['alpha',-2,-2],'B-':['betaMinus',1,-1],'e+':['positronEmission',-1,1],
    EC:['electronCapture',-1,1],'B+':['captureOrPositron',-1,1],IT:['isomericTransition',0,0],
    '2B+':['doubleCapture',-2,2],'2G':['twoPhoton',0,0],
    p:['protonEmission',-1,0],n:['neutronEmission',0,-1],'2p':['twoProtonEmission',-2,0],
    '2n':['twoNeutronEmission',0,-2],'3p':['threeProtonEmission',-3,0],...delayedChanges,
    '2B-':['doubleBeta',2,-2],'14C':['carbon14',-6,-8],'20O':['oxygen20',-8,-12],
    '23F':['fluorine23',-9,-14],'20Ne':['neon20',-10,-10],'22Ne':['neon22',-10,-12],
    '24Ne':['neon24',-10,-14],'25Ne':['neon25',-10,-15],'28Mg':['magnesium28',-12,-16],
    '32Si':['silicon32',-14,-18],'34Si':['silicon34',-14,-20]
  }
  const products={
    SF:'spontaneousFission','B+3Ap':'breakup','B-SF':'delayedFissionMinus','B+SF':'delayedFissionPlus',
    '24Ne+26Ne':'neon24or26','28Mg+30Mg':'magnesium28or30'
  }
  for(const n of nodes){
    const expected=[]
    for(const e of [...n.out,...n.parents]){
      const mapped=e.child?.parents.includes(e)
      const key=mapped?changes[e.mode]?.[0]:e.op==='<'||e.op==='>'?undefined:products[e.mode]
      if(mapped)assert.ok(key,`${n.label} ${e.mode}`)
      assert.equal(branchConcept(e),key,`${n.label} ${e.mode}`)
      if(!key)continue
      expected.push([key,e.node.id,e.node.out.indexOf(e)])
      if(mapped){
        const [,dz,dn]=changes[e.mode]
        assert.equal(e.child.z-e.node.z,dz)
        assert.equal(e.child.n-e.node.n,dn)
      }else assert.equal(e.child,undefined)
      const html=concepts[key].explain(e)
      assert.doesNotMatch(html,/undefined|NaN|null%/)
      if(!concepts[key].lesson){
        assert.match(html,/<a href="https:\/\/[^"]+" target="_blank" rel="noopener noreferrer">[^]*opens in a new tab/)
      }
    }
    const buttons=[...recordMarkup(n,'orbital').matchAll(/data-concept="(\w+)" data-parent="(\d+)" data-branch="(\d+)"/g)]
    assert.deepEqual(buttons.map(([,key,id,index])=>[key,+id,+index]).sort(),expected.sort(),n.label)
  }
})

test('double-beta and heavy cluster links explain the actual change without starting lessons',()=>{
  const examples=[
    ['Ge-76','2B-','Se-76',/germanium-76.*two protons in a single decay.*two electrons and two electron antineutrinos[^]*selenium-76.*34 protons and 42 neutrons.*mass number stays at 76[^]*two rows up and two columns left[^]*Fermilab/],
    ['Ca-48','2B-','Ti-48',/share of decays is unknown/],
    ['Ra-222','14C','Pb-208',/radium-222[^]*carbon-14.*6 protons and 8 neutrons.*lead-208.*82 protons and 126 neutrons[^]*222 to 208.*6 rows down and 8 columns left[^]*forms in each energy state[^]*#clusterdecay/],
    ['Pu-238','32Si','Hg-206',/silicon-32.*14 protons and 18 neutrons.*mercury-206[^]*approximate percentage/]
  ]
  for(const [from,mode,to,pattern] of examples){
    const edge=branchTo(from,mode,to)
    const concept=concepts[branchConcept(edge)]
    assert.equal(concept.lesson,undefined)
    assert.match(concept.explain(edge),pattern)
    for(const patch of [{child:null},{child:edge.node},{op:'<'},{note:'unresolved'}]){
      assert.equal(branchConcept({...edge,...patch}),undefined)
    }
  }
  assert.equal(branchConcept({...branchTo('U-235','20Ne','Pb-215'),mode:'25Ne'}),undefined)
})

test('modes new in NUBASE2026 have their own explanation, conditions and further reading',()=>{
  const explain=(...args)=>{
    const edge=branchTo(...args)
    return concepts[branchConcept(edge)].explain(edge)
  }
  assert.match(explain('Xe-124','2B+','Te-124'),/two protons in <strong>xenon-124[^]*tellurium-124.*52 protons and 72 neutrons[^]*two rows down and two columns right[^]*share of decays is unknown[^]*s41586-019-1124-4/)
  const photons=explain('Ba-137m','2G','Ba-137')
  assert.match(photons,/two photons share.*661\.659 keV[^]*56 protons and 81 neutrons[^]*s41467-020-16787-4/)
  assert.doesNotMatch(photons,/forms in each energy state/)
  const breakup=explain('O-13','B+3Ap')
  assert.equal(decayLabel('B+3Ap'),'EC/β+3αp')
  assert.ok(readFileSync(new URL('../public/index.html',import.meta.url),'utf8').includes(decayLabel('B+3Ap')))
  assert.match(breakup,/7 protons and 6 neutrons[^]*three alpha particles and a proton[^]*no nucleus left[^]*osti\.gov/)
  assert.match(explain('O-13','B+p','C-12'),/carbon-12[^]*excludes the rarer decays in which the whole nucleus breaks up/)
  assert.match(explain('Ga-77','B-','Ge-77m'),/germanium-77m[^]*NUBASE2026 gives a separate share/)
  assert.match(explain('Pa-234m','B-','U-234'),/wasn’t measured directly.*NUBASE2026 inferred/)
  assert.doesNotMatch(explain('Pa-234m','B-','U-234'),/approximate percentage/)
  // Without the half-life evidence, 2B+ could cover positron emission too.
  const capture=branchTo('Xe-124','2B+','Te-124'),photon=branchTo('Ba-137m','2G','Ba-137'),whole=branchTo('O-13','B+3Ap')
  for(const [edge,patch] of [[capture,{note:''}],[capture,{child:records.get('Xe-124')}],[capture,{op:'<'}],
    [photon,{child:records.get('Ba-137m')}],[photon,{note:'unresolved'}],
    [whole,{node:records.get('N-13')}],[whole,{child:records.get('C-12')}],[whole,{op:'<'}]]){
    assert.equal(branchConcept({...edge,...patch}),undefined)
  }
  // Every arrow in the network leads to an explanation.
  for(const node of nodes)for(const edge of node.parents)assert.ok(branchConcept(edge),`${edge.node.label} ${edge.mode}`)
})

test('fission and combined cluster entries explain the parent without inventing an arrow',()=>{
  for(const [from,mode,pattern] of [
    ['U-238','SF',/uranium-238.*splits on its own[^]*fragments[^]*spontaneousfission.html/],
    ['Fm-241','SF',/approximate percentage/],
    ['Tl-180','B+SF',/captures an atomic electron.*emits a positron.*80 protons and 100 neutrons.*beta-delayed fission[^]*KU Leuven/],
    ['Ac-230','B-SF',/electron antineutrino.*90 protons and 140 neutrons.*beta-delayed fission/],
    ['U-234','24Ne+26Ne',/either neon-24 or neon-26.*14 neutrons.*16[^]*210 or 208/],
    ['Pu-238','28Mg+30Mg',/either magnesium-28 or magnesium-30.*16 neutrons.*18[^]*210 or 208[^]*approximate percentage/]
  ]){
    const edge=branchTo(from,mode)
    const concept=concepts[branchConcept(edge)]
    assert.equal(concept.lesson,undefined)
    assert.match(concept.explain(edge),pattern)
    assert.ok(recordMarkup(edge.node,'orbital').includes(`Explain ${concept.title.toLowerCase()} · ${from}"`))
    for(const patch of [{child:records.get('Pb-208')},{node:null},{op:'>'},{op:'?'},{note:'unresolved'}]){
      assert.equal(branchConcept({...edge,...patch}),undefined)
    }
  }
  assert.match(concepts.captureOrPositron.explain(branchTo('Tl-180','B+','Hg-180')),/nucleus then splits.*subtracts those routes/)
  // Only the mapped branch has a button. The IT level is unresolved.
  assert.deepEqual(records.get('Pd-126m3').out.map(e=>[e.mode,branchConcept(e)]),[['B-','betaMinus'],['IT',undefined]])
})

test('all authored views resolve, the prepared chart isolates both alpha arrows and excess folds to equal depth',()=>{
  assert.deepEqual(lessons.map(l=>l.id),['alpha-decay','beta-decay','isomeric-transition','proton-neutron-emission','beta-delayed-particle-emission'])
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

test('the five emission modes cover the requested Other arrows with the correct particle and direction',()=>{
  const totals={p:0,n:0,'2p':0,'2n':0,'3p':0}
  for(const node of nodes)for(const edge of node.out){
    const concept=concepts[branchConcept(edge)]
    if(concept?.lesson!==emissionLesson.id)continue
    const {mode,child}=edge
    assert.equal(edge.kind,'Other')
    assert.ok(Object.hasOwn(totals,mode))
    totals[mode]++
    const html=concept.explain(edge)
    const number=node.a-child.a,plural=number>1?'s':''
    const proton=mode.endsWith('p')
    assert.ok(html.includes(`${number} ${proton?'proton':'neutron'}${plural}`))
    assert.ok(html.includes(proton?`${number} row${plural} down`:`${number} column${plural} left`))
    assert.ok(html.includes(`mass number falls from ${node.a} to ${child.a}`))
    if(number>1)assert.match(html,/whether they left at the same time/)
  }
  assert.deepEqual(totals,{p:73,n:13,'2p':15,'2n':7,'3p':1})
  const edge=branchTo('Be-6','2p','He-4')
  for(const patch of [{mode:'p'},{mode:'2n'},{mode:'B+2p'},{child:records.get('Li-4')},{note:'unresolved'}]){
    assert.equal(branchConcept({...edge,...patch}),undefined)
  }
  assert.match(concepts.protonEmission.explain(branchTo('Lu-151','p','Yb-150')),/share of decays is unknown/)
  assert.match(concepts.protonEmission.explain(branchTo('K-34','p','Ar-33')),/potassium-34[^]*argon-33[^]*inferred/)
})

test('emission exercises use mapped parents and the oxygen energy balance from the Atlas',()=>{
  const html=checkPassages(emissionLesson)
  const views=[emissionLesson.view,...emissionLesson.passages.map(p=>p.view).filter(Boolean)]
  const examples=[
    ['He-4',[['Li-5','p'],['He-5','n'],['Be-6','2p']]],
    ['O-24',[['O-25','n'],['O-26','2n']]],
    ['Ne-17',[['Na-18','p'],['Mg-19','2p'],['Al-20','3p']]]
  ]
  assert.equal(views.length,examples.length+1)
  for(const [i,[daughter,parents]] of examples.entries()){
    const view=normalizeExploration(views[i])
    assert.equal(view.nucleus,daughter)
    assert.equal(view.position,0)
    assert.deepEqual(view.modes,['other'])
    const shown=[...traceDecay(records.get(daughter),view.branch).edges].filter(e=>
      e.kind===decayModes.other&&matchesPopulation(e.node,view.states,0,Infinity)&&!e.child.m)
    for(const [parent,mode] of parents){
      assert.ok(shown.includes(branchTo(parent,mode,daughter)),parent)
      assert.ok(html.some(body=>body.includes(parent)&&body.includes(`<strong>${mode}</strong>`)))
    }
  }
  const one=Math.round(branchTo('O-25','n','O-24').q)
  const aluminum=branchTo('Al-20','3p','Ne-17')
  assert.equal(aluminum.q,null)
  assert.equal(aluminum.op,'≈')
  assert.ok(html[5].includes(`${aluminum.op}${aluminum.p}%`))
  assert.match(html[5],/Energy release unavailable/)
  const two=Math.round(branchTo('O-26','2n','O-24').q)
  assert.ok(html.join('').includes(`${two} − ${one} = −${one-two}`))
  // The last view follows two arrows where the 2020 evaluation had one.
  const route=normalizeExploration(views.at(-1))
  assert.equal(route.nucleus,'K-31')
  assert.deepEqual([...traceDecay(records.get('K-31'),route.branch).edges].filter(e=>e.kind===decayModes.other)
    .map(e=>[e.node.label,e.mode,e.child.label]),[['K-31','p','Ar-30'],['Ar-30','2p','S-28']])
  assert.ok(records.get('K-31').out.every(e=>e.mode!=='3p'&&e.q===null))
  assert.ok(html.at(-1).includes(`${(branchTo('Ar-30','2p','S-28').q/1000).toFixed(2)} MeV`))
  assert.match(html.at(-1),/Energy release unavailable[^]*Beyond the Atlas[^]*Figure 2\(i\)[^]*argon-30[^]*magnesium-19/)
})

test('delayed arrows apply the beta change once before subtracting the emitted particles',()=>{
  const totals={}
  for(const node of nodes)for(const edge of node.out){
    const concept=concepts[branchConcept(edge)]
    // The complete breakup of O-13 shares the lesson but has no daughter.
    if(concept?.lesson!==delayedLesson.id||edge.mode==='B+3Ap')continue
    const {mode,child}=edge
    assert.equal(edge.kind,'Other')
    totals[mode]=(totals[mode]||0)+1
    const html=concept.explain(edge)
    const change=mode.startsWith('B-')?1:-1
    const [,dz,dn]=delayedChanges[mode]
    assert.ok(html.includes(`${node.z+change} protons and ${node.n-change} neutrons`))
    assert.ok(html.includes(`${child.z} protons and ${child.n} neutrons`))
    assert.ok(html.includes(`mass number falls from ${node.a} to ${child.a}`))
    assert.ok(html.includes(dz===0?'same row':`${Math.abs(dz)} row${Math.abs(dz)>1?'s':''} ${dz>0?'up':'down'}`))
    assert.ok(html.includes(`${Math.abs(dn)} column${Math.abs(dn)>1?'s':''} ${dn>0?'right':'left'}`))
    if(change===1)assert.match(html,/neutron in .* becomes a proton.*electron antineutrino/)
    else assert.match(html,/proton becomes a neutron.*captures an atomic electron.*emits a positron.*doesn’t tell us how often/)
  }
  for(const [mode,[,,,total]] of Object.entries(delayedChanges))assert.equal(totals[mode],total,mode)
})

test('delayed explanations distinguish clusters, multiple particles, uncertain shares and limits',()=>{
  const explain=(...args)=>{
    const edge=branchTo(...args)
    return concepts[branchConcept(edge)].explain(edge)
  }
  assert.match(explain('Li-11','B-d','Li-9'),/deuteron, one proton and one neutron bound together/)
  assert.match(explain('Li-11','B-t','Li-8'),/triton, one proton and two neutrons bound together/)
  assert.match(explain('Li-11','B-2n','Be-9'),/two neutrons.*whether the particles left together/)
  assert.match(explain('Mg-21','B+pA','O-16'),/proton and an alpha particle.*three protons and two neutrons/)
  assert.match(explain('B-8','B+A','He-4'),/remaining helium-4 nucleus is itself an alpha particle/)
  assert.match(explain('Be-11','B-p','Be-10'),/proton count returns[^]*NUBASE2026/)
  assert.match(explain('Bi-212m','B-A','Pb-208'),/bismuth-212m[^]*alpha particle[^]*lead-208/)
  assert.match(explain('Na-34','B-n','Mg-33'),/approximate percentage/)
  assert.match(explain('Cd-129','B-n','In-128'),/share of decays is unknown.*forms in each energy state/)
  assert.equal(branchConcept(branchTo('Ar-31','B+pA','Si-26')),undefined)
  const edge=branchTo('N-17','B-n','O-16')
  for(const patch of [{mode:'B-2n'},{mode:'B+p'},{child:null},{child:records.get('O-17')},
    {child:{...edge.child,m:1}},{note:'residual'},{op:'>'},{op:'?'}]){
    assert.equal(branchConcept({...edge,...patch}),undefined)
  }
})

test('delayed particle examples highlight the intended branches with the prepared filters',()=>{
  const html=checkPassages(delayedLesson).join('')
  const views=[delayedLesson.view,...delayedLesson.passages.map(p=>p.view).filter(Boolean)]
  const neutron=['N-17','B-n','O-16'],proton=['Ne-17','B+p','O-16']
  const expected=[
    ['N-17',[['N-17','B-','O-17'],neutron]],
    ['O-16',[neutron,proton]],
    ['O-16',[neutron,proton,['Na-20','B+A','O-16'],['Mg-21','B+pA','O-16']]],
    ['Ne-20',[['Na-20','B+','Ne-20'],['Mg-21','B+p','Ne-20'],['Al-22','B+2p','Ne-20']]],
    ['Li-11',[['Li-11','B-n','Be-10'],['Li-11','B-2n','Be-9']]]
  ]
  assert.equal(views.length,expected.length)
  for(const [i,[label,arrows]] of expected.entries()){
    const view=normalizeExploration(views[i])
    assert.equal(view.nucleus,label)
    assert.equal(view.position,0)
    assert.equal(view.states,'ground')
    const visible=n=>matchesPopulation(n,view.states,lifetimes[view.from]??0,lifetimes[view.to]??Infinity)
    const shown=[...traceDecay(records.get(label),view.branch).edges].filter(e=>
      visible(e.node)&&!e.child.m&&view.modes.some(k=>decayModes[k]===e.kind))
    assert.deepEqual(shown.map(e=>[e.node.label,e.mode,e.child.label]).sort(),arrows.sort())
    for(const {node,mode,child} of shown){
      assert.ok(visible(child),child.label)
      for(const text of [node.label,decayLabel(mode),child.label])assert.ok(html.includes(text),text)
    }
  }
})

test('delayed particle exercises compare Q values and count particles per parent decay',()=>{
  const html=checkPassages(delayedLesson).join('')
  const beta=branchTo('N-17','B-','O-17'),neutron=branchTo('N-17','B-n','O-16')
  const alpha=branchTo('N-17','B-A','C-13')
  assert.ok(alpha.p<delayedLesson.view.branch)
  assert.equal(beta.note,'residual')
  assert.equal(beta.p,+(100-neutron.p-alpha.p).toFixed(4))
  for(const edge of [beta,neutron,alpha]){
    assert.ok(delayedLesson.passages[3].body.includes(branchShare(edge)))
  }
  const mev=q=>(q/1000).toFixed(3)
  assert.equal(mev(beta.q-neutron.q),'4.143')
  assert.ok(html.includes(`${mev(beta.q)} − ${mev(neutron.q)} = 4.143 MeV`))
  assert.ok(html.includes(`${beta.node.t} seconds`))
  assert.ok(html.includes(branchShare(neutron)))
  const proton=branchTo('Ne-17','B+p','O-16')
  assert.ok(html.includes(branchShare(proton))&&html.includes(`${10*proton.p} protons`))
  const single=branchTo('Li-11','B-n','Be-10'),double=branchTo('Li-11','B-2n','Be-9')
  assert.ok(html.includes(branchShare(single))&&html.includes(`${10*single.p} free neutrons`))
  assert.ok(html.includes(branchShare(double))&&html.includes(`${10*double.p} × 2 = ${20*double.p}`))
  assert.ok(branchTo('Li-11','B-3n','Be-8').p<delayedLesson.passages.find(p=>p.view?.nucleus==='Li-11').view.branch)
  assert.match(html,/Beyond the Atlas[^]*cross-talk[^]*lithium-9[^]*Figure 1[^]*79 nanoseconds/)
})

test('IT explanations identify the lower state and preserve uncertainty about energies and shares',()=>{
  const explain=(from,to)=>{
    const edge=branchTo(from,'IT',to)
    const concept=concepts[branchConcept(edge)]
    assert.equal(concept.lesson,itLesson.id)
    const html=concept.explain(edge)
    assert.doesNotMatch(html,/forms in each energy state/)
    return html
  }
  const tc=explain('Tc-99m','Tc-99')
  assert.match(tc,/technetium-99m.*ground state.*technetium-99</)
  assert.match(tc,/43 protons and 56 neutrons.*mass number stays at 99/)
  assert.match(tc,/142\.6836 keV.*gamma ray.*internal conversion/)
  assert.doesNotMatch(tc,/estimate/)
  assert.match(explain('Rb-86m','Rb-86'),/approximate percentage.*≈100%/)
  assert.match(explain('In-114m2','In-114m'),/another excited state[^]*NUBASE2026 gives a separate share/)
  assert.match(explain('Hf-178m2','Hf-178m'),/another excited state[^]*1298\.674 keV[^]*ENDF/)
  assert.match(explain('Ta-180m2','Ta-180m'),/another excited state[^]*rapid changes/)
  assert.match(explain('Nb-85m','Nb-85'),/no reliable value[^]*share of decays is unknown/)
})

test('IT buttons require an assigned destination lower in the same stack',()=>{
  const edge=branchTo('Tc-99m','IT','Tc-99')
  for(const patch of [{op:'<'},{op:'>'},{note:'unresolved'},{child:null},{child:edge.node},
    {child:records.get('Ru-99')},{node:edge.child,child:edge.node},{node:{...edge.node,m:2}},
    {child:{...edge.child,excitation:150}},{q:140.51}]){
    assert.equal(branchConcept({...edge,...patch}),undefined)
  }
  assert.equal(branchConcept(records.get('Hf-178m3').out[0]),undefined)
  assert.match(recordMarkup(records.get('Hf-178m3'),'index'),/Final energy state unknown/)
})

test('IT views show both ends of each energy drop and introduce the competing beta path separately',()=>{
  const views=[itLesson.view,...itLesson.passages.map(p=>p.view).filter(Boolean)]
  const shown=views.map(prepared=>{
    const view=normalizeExploration(prepared)
    assert.equal(view.position,0)
    assert.equal(view.states,'all')
    assert.ok(view.layers.includes('arrows')&&view.layers.includes('cubes'))
    return [...traceDecay(records.get(view.nucleus),view.branch).edges]
      .filter(e=>view.modes.some(k=>decayModes[k]===e.kind))
      .map(e=>[e.node.label,e.mode,e.child.label]).sort()
  })
  const tc=['Tc-99m','IT','Tc-99']
  assert.deepEqual(shown,[
    [tc],
    [tc,['Tc-99m','B-','Ru-99'],['Tc-99','B-','Ru-99'],['Mo-99','B-','Tc-99m']].sort(),
    [['Hf-178m2','IT','Hf-178m'],['Hf-178m','IT','Hf-178']].sort()
  ])
})

test('IT questions, calculations and technical reading accompany the bundled examples',()=>{
  const last=itLesson.passages.length-1
  const html=itLesson.passages.map((p,step)=>{
    if(step<last)assert.ok(p.question.endsWith('?'))
    else assert.ok(p.prompt)
    return passageMarkup({lesson:itLesson,step})
  })
  const tc=branchTo('Tc-99m','IT','Tc-99')
  const hf=branchTo('Hf-178m2','IT','Hf-178m')
  const text=html.join('')
  assert.ok(text.includes(`${tc.node.z} + ${tc.node.n} = ${tc.node.a}`))
  for(const state of [tc.node,tc.child])assert.ok(html[2].includes(state.life))
  assert.ok(html[4].includes(`${tc.p}%`))
  assert.ok(html[7].includes(`${hf.op}${hf.p}%`))
  assert.equal(hf.note,'endf')
  assert.ok(text.includes(branchShare(branchTo('Tc-99m','B-','Ru-99'))))
  assert.ok(text.includes(`2.17 + 140.51 = ${tc.q.toFixed(2)}`))
  assert.ok(text.includes(`${hf.node.excitation} − ${hf.child.excitation} = ${hf.q}`))
  assert.match(html[last],/Beyond the Atlas[^]*89 photons[^]*Further reading/)
  for(const {url} of itLesson.reading)assert.ok(html[last].includes(url))
  for(const [link] of text.matchAll(/<a [^>]*>/g))assert.match(link,/target="_blank" rel="noopener noreferrer"/)
})

test('the three prepared beta views highlight only the arrows their passages describe',()=>{
  assert.deepEqual(betaLesson.passages.filter(p=>p.view).map(p=>p.view.nucleus),['Na-22','Cu-64'])
  for(const [prepared,expected] of [
    [betaLesson.view,[['C-14','β−','N-14'],['O-14','EC / β+','N-14']]],
    [betaLesson.passages[4].view,[['Na-22','EC','Ne-22'],['Na-22','β+','Ne-22']]],
    [betaLesson.passages[6].view,[['Cu-64','EC / β+','Ni-64'],['Cu-64','β−','Zn-64']]]
  ]){
    const view=normalizeExploration(prepared)
    assert.equal(view.position,0)
    // The Na-22 view relies on its minimum half-life of one minute.
    const min=view.from==='any'?0:60
    if(prepared.from)assert.equal(view.from,'1min')
    const shown=[...traceDecay(records.get(view.nucleus),view.branch).edges].filter(e=>
      view.modes.some(k=>decayModes[k]===e.kind)&&matchesPopulation(e.node,view.states,min,Infinity)&&!e.child.m)
    assert.deepEqual(shown.map(e=>[e.node.label,e.kind,e.child.label]).sort(),expected.sort())
  }
})

function checkPassages(entry){
  const last=entry.passages.length-1
  const html=entry.passages.map((passage,step)=>{
    if(step<last)assert.ok(passage.question.endsWith('?'))
    else{
      assert.equal(passage.question,undefined)
      assert.ok(passage.prompt)
    }
    return passageMarkup({lesson:entry,step})
  })
  assert.ok(entry.reading.length>=4)
  assert.match(html[last],/Beyond the Atlas[^]*Further reading/)
  for(const {url} of entry.reading)assert.ok(html[last].includes(url))
  for(const [math] of html.join('').matchAll(/<p class="equation"[^>]*>/g)){
    assert.match(math,/role="math" aria-label="[^"]+"/)
  }
  for(const [link] of html.join('').matchAll(/<a [^>]*>/g)){
    assert.match(link,/href="https:\/\//)
    assert.match(link,/target="_blank" rel="noopener noreferrer"/)
  }
  return html
}

test('beta examples distinguish energy shared in one decay from shares of all decays',()=>{
  const html=checkPassages(betaLesson)
  assert.match(html[1],/role="math" aria-label="A equals Z plus N"/)
  assert.match(html[5],/Z minus one, added to N plus one, equals A/)
  assert.match(html[5],/Z plus one, added to N minus one, equals A/)
  for(const [from,mode,to] of betaBranches){
    const edge=branchTo(from,mode,to)
    const step={'C-14':1,'O-14':1,'Na-22':5,'Cu-64':8}[from]
    assert.ok(html[step].includes(branchShare(edge)))
  }
  const zinc=branchTo('Cu-64','B-','Zn-64')
  const nickel=branchTo('Cu-64','B+','Ni-64')
  const available=+zinc.q.toFixed(1)
  const displayed=zinc.q.toPrecision(5)
  assert.ok(recordMarkup(zinc.node,'orbital').includes(`Q ${displayed} keV`))
  assert.ok(html[6].includes(`${displayed} kiloelectronvolts`))
  assert.match(html[7],/579\.6 keV[^]*AME2026/)
  assert.ok(html[7].includes(`${available} − 200 = ${(available-200).toFixed(1)}`))
  assert.match(html[7],/ensnds\/64\/Zn\/beta_decay_12\.7006_h.pdf/)
  const last=html.at(-1)
  assert.match(last,/38\.48 ± 0\.26%[^]*61\.52%[^]*Beyond the Atlas[^]*ensnds\/64\/Ni\/ec_decay[^]*17\.5 positrons/)
  // The nickel evaluation gives the positron fraction per 100 parent decays.
  const positrons=17.49,captures=nickel.p-positrons
  assert.ok(last.includes(`${nickel.p}% − ${positrons}% = ${captures.toFixed(2)}%`))
  for(const share of [zinc.p,positrons,captures]){
    assert.ok(last.includes(Math.round(100*share).toLocaleString('en-US')))
  }
})

test('beta decay changes the chart only at a new view and restores the original on finishing',()=>{
  const {atlas,session}=fixture()
  const original=atlas.capture()
  const nucleus=()=>atlas.capture().nucleus
  session.start(betaLesson.id)
  const seen=[nucleus()]
  for(let i=1;i<betaLesson.passages.length;i++){session.move(1);seen.push(nucleus())}
  assert.deepEqual(seen,['N-14','N-14','N-14','N-14','Na-22','Na-22','Cu-64','Cu-64','Cu-64'])
  for(let i=0;i<3;i++)session.move(-1)
  assert.equal(nucleus(),'Na-22')
  atlas.apply({...atlas.capture(),nucleus:'Ne-22'})
  session.example()
  assert.deepEqual(atlas.capture(),normalizeExploration(betaLesson.passages[4].view))
  session.move(-1)
  session.move(-1)
  assert.deepEqual(atlas.capture(),normalizeExploration(betaLesson.view))
  session.close()
  assert.deepEqual(atlas.capture(),original)
})

test('alpha examples account for the escaped particles, the half-lives and the energy of recoil',()=>{
  const html=checkPassages(lesson)
  assert.match(html[1],/transmutation-and-nuclear-energy/)
  assert.match(html[2],/role="math" aria-label="A equals Z plus N"/)
  const po=alpha('Po-210'),rn=alpha('Rn-214'),u=alpha('U-238')
  assert.ok(html[2].includes(`${po.child.a} + 4 = ${po.node.a}`))
  assert.ok(html[3].includes(`${rn.child.a} + 4 = ${rn.node.a}`))
  assert.ok(html[5].includes(`${u.child.n} − ${u.child.z} = ${u.node.n-u.node.z}`))
  assert.match(html[5],/N − 2 − Z \+ 2 = N − Z/)
  assert.ok(html[7].includes(readableLife(rn.node.life,rn.node.lifeDetail)))
  assert.ok(html[7].includes(`${Math.round(po.node.t/86400)} days`))
  for(const edge of [rn,po]){
    assert.equal(edge.p,100)
    assert.ok(html[8].includes(`${(edge.q/1000).toFixed(2)} MeV`))
  }
  const last=html.at(-1)
  const energy=po.q/1000,alphaEnergy=5304.33/1000
  assert.ok(last.includes(`${energy.toFixed(4)} − ${alphaEnergy.toFixed(4)} = ${(energy-alphaEnergy).toFixed(4)}`))
  const alphaDifference=5304.33-4516.58
  assert.ok(last.includes(`${Math.round(alphaDifference)} keV less`))
  assert.ok(last.includes(`${Math.round(803.043-alphaDifference)} keV less`))
  assert.match(last,/Beyond the Atlas[^]*803 kiloelectronvolts[^]*0\.00123%/)
  assert.match(last,/ensnds\/206\/Pb\/a_decay.pdf/)
  assert.ok(html.slice(0,-1).filter(h=>h.includes('<a ')).length>=3)
})

test('the alpha comparison opens at equal depth, then returns to the chart for the energy exercise',()=>{
  const {session,atlas}=fixture()
  const chart=normalizeExploration(lesson.view)
  const table={...chart,position:100,depth:'excess'}
  session.start(lesson.id,5)
  assert.deepEqual(atlas.capture(),chart)
  session.move(1)
  assert.deepEqual(atlas.capture(),table)
  atlas.apply({...table,depth:'count'})
  session.example()
  assert.deepEqual(atlas.capture(),table)
  session.move(1)
  assert.deepEqual(atlas.capture(),chart)
  session.move(-1)
  assert.deepEqual(atlas.capture(),table)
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
  const last=lesson.passages.length-1
  session.start('missing')
  session.start(lesson.id,last+1)
  session.start(lesson.id,-1)
  session.move(1)
  assert.equal(session.current,null)
  session.start(lesson.id)
  session.move(-1)
  assert.deepEqual(events,['U-238',0,'Po-210'])
  assert.deepEqual(atlas.capture(),normalizeExploration(lesson.view))
  for(let i=0;i<last+2;i++)session.move(1)
  assert.equal(session.current.step,last)
  const wander={...original,nucleus:'Pb-206'}
  atlas.apply(wander)
  session.move(-1)
  assert.equal(session.current.step,last-1)
  assert.deepEqual(atlas.capture(),wander)
  assert.doesNotMatch(serializeExploration(atlas.capture()),/lesson|step/)
  session.example()
  assert.equal(session.current.step,last-1)
  assert.deepEqual(atlas.capture(),normalizeExploration(lesson.view))
  session.start(lesson.id,last)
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
  for(const value of [null,'{','null','[]','{"id":"no","step":0}',...[lesson.passages.length,-1,2.3,'1',null].map(step=>JSON.stringify({id:lesson.id,step}))]){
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
