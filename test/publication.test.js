import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createNetwork,searchStates} from '../src/nuclides.js'
import {traceDecay,isTransition,isotopeTotal,meetsBranchCutoff} from '../src/decay.js'
import {branchShare,inlineError,readableLife} from '../src/quantities.js'
import {arrowTooltip,recordMarkup,reportLink} from '../src/inspect.js'
import {parseExploration,shareLinks} from '../src/exploration.js'
import {concepts} from '../src/concepts.js'

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
const {nodes,edges}=createNetwork(JSON.parse(read('public/data.json')))
const labels=new Map(nodes.map(n=>[n.label,n]))
const get=s=>labels.get(s)
const panel=s=>recordMarkup(get(s),'orbital')
const edge=(s,m)=>get(s).out.find(e=>e.mode===m)
const possible=s=>panel(s).split('data-section="possible"')[1]?.split('</details>')[0]
const all=nodes.flatMap(n=>n.out)

test('eligibility and all graph relationships are independent of bare markers',()=>{
  // Ordered canonical names from the pre-disclosure population. Equal
  // counts alone would miss a new extrapolated state replacing another.
  assert.equal(createHash('sha256').update([...labels.keys()].join('\n')).digest('hex'),
    '8f3225819aca8023f88606ab2df18688262ae62972fe1a85c516c3e4ad4a88c7')
  const raw=new Map(read('raw/nubase_1.mas26').trimEnd().split(/\r?\n/).filter(s=>!s.startsWith('#')).map(s=>
    [[+s.slice(4,7),+s.slice(0,3),+s[7]].join(),s.slice(119)]))
  const restored=new Map()
  for(const row of read('raw/nubase-markers.csv').trim().split(/\r?\n/).slice(1)){
    const [z,a,m,mode,status,page]=row.split(',')
    if(status==='?')restored.set([z,a,m,mode].join(),+page)
  }
  const graph=new Set(edges)
  for(const n of nodes){
    const key=[n.z,n.a,n.m]
    const bare=raw.get(key.join()).split(';').map(s=>s.trim()).filter(s=>/^[\w+-]+\s+\?$/.test(s)).map(s=>s.split(' ')[0])
    for(const [id,page] of restored){
      if(!id.startsWith(key.join()+','))continue
      const mode=id.split(',')[3]
      if(n.out.some(e=>e.mode===mode&&e.note==='capture'))continue
      bare.push(mode)
      assert.equal(n.possible.find(([m])=>m===mode)[1].page,page)
    }
    assert.deepEqual((n.possible||[]).map(([m])=>m).sort(),bare.sort(),n.label)
    for(const e of n.out){
      assert.ok(!bare.includes(e.mode),n.label)
      assert.equal(graph.has(e),isTransition(e))
      if(e.child)assert.equal(e.child.parents.includes(e),graph.has(e))
    }
    assert.ok(n.parents.every(e=>graph.has(e)&&e.child===n))
  }
  const states=nodes.filter(n=>n.possible)
  assert.equal(states.length,1388)
  assert.equal(states.flatMap(n=>n.possible).length,1940)
  assert.equal(states.filter(n=>n.out.length&&n.possible.some(([,s])=>+s?.value>=50)).length,45)
  const only=states.filter(n=>!n.out.length&&!n.stable)
  assert.equal(only.length,329)
  assert.equal(only.filter(n=>n.possible.some(([,s])=>s?.value==='100')).length,249)
  for(const name of ['Kr-78','Xe-124','Ba-130'])assert.equal(possible(name),undefined)
})

test('possibilities explain missing shares without links, including known and unknown normalizations',()=>{
  assert.deepEqual(get('Ir-175').out.map(e=>e.child.label),['Re-171'])
  assert.ok(![...traceDecay(get('Ir-175')).edges].some(e=>e.node.label==='Ir-175'&&e.mode==='B+'))
  assert.ok(!get('Os-175').parents.some(e=>e.node===get('Ir-175')))
  for(const [name,share] of [['Ir-175','99.15'],['Os-173','99.6'],['Cm-238','96.11'],['Bk-244','99.994'],['Hg-180','52.0'],['Am-231','50'],['Zn-54','13']]){
    const html=possible(name)
    assert.ok(html.includes('≈'+share)&&html.includes('inferred'),name)
    assert.equal(html.startsWith(' open'),name!=='Zn-54')
    assert.doesNotMatch(html,/data-id|class="edge"|class="line"/)
  }
  for(const name of ['Pb-208','Pb-204','H-6','H-7','Ta-180m']){
    assert.match(possible(name),/Possible decay modes.*no observation/s)
    assert.doesNotMatch(possible(name),/100%|inferred/)
    assert.equal(get(name).out.length,0)
  }
  assert.match(possible('H-6'),/Neutron emission.*Three-neutron emission/s)
  assert.match(possible('H-7'),/Two-neutron emission/)
  assert.equal(possible('C-14'),undefined)
})

test('conditional shares subtract only quantified delayed routes and keep cutoffs and incoming notes',()=>{
  const conditional=edges.filter(e=>e.source?.conditional)
  assert.equal(conditional.length,346)
  assert.equal(conditional.filter(e=>e.p===100).length,245)
  assert.equal(conditional.filter(e=>e.note==='residual').length,99)
  assert.ok(conditional.every(e=>e.node.possible.some(([m])=>m!==e.mode&&m.startsWith(e.mode))))
  for(const [name,mode,p] of [['Mn-70','B-',100],['B-14','B-',93.96],['Ra-234','B-',100],['Bi-190','B+',23],['Ag-120m2','B-',32]]){
    const e=edge(name,mode)
    assert.equal(e.p,p)
    assert.ok(e.source.conditional)
    assert.ok(meetsBranchCutoff(e,p)&&!meetsBranchCutoff(e,p+.001))
    assert.match(panel(name),/Including delayed branches/)
    assert.match(panel(e.child.label),/Assumes unobserved routes contribute nothing/)
  }
  assert.match(panel('B-14'),/Subtract β−n 6\.04 ± 0\.23%/)
  assert.match(possible('Ra-234'),/Beta-delayed fission/)
  assert.match(concepts.betaMinus.explain(edge('Mn-70','B-')),/no reported observation/)
  assert.equal(edge('Li-9','B-').p,49.5)
  assert.doesNotMatch(panel('Li-9').split('<div class="secondary">')[0],/Assumes unobserved routes contribute nothing/)
  for(const name of ['Cd-129','Be-14','Rh-123','V-60m']){
    const e=edge(name,'B-')
    assert.equal(e.p,null)
    assert.ok(!e.source?.conditional&&!meetsBranchCutoff(e,.001))
  }
  assert.equal(edge('Cd-129','B-n').p,null)
  assert.ok(isTransition(edge('Cd-129','B-n')))
  assert.match(panel('Te-108'),/Including delayed branches · 51 ± 4%/)
  assert.match(panel('Ni-48'),/45 ± 13%/)
  assert.deepEqual(get('O-13').out.map(e=>e.p),[88.8,11.122,.078])
})

test('the same half-percent threshold applies before rounding to lifetime or percentage',()=>{
  for(const [u,show] of [['0.49999',false],['0.5',true],['0.50001',true]]){
    assert.equal(inlineError('100',u),show)
    const e={p:100,source:{value:'100',unc:u}}
    assert.equal(branchShare(e).includes('±'),show)
    assert.equal(readableLife('100 ms',u).includes('±'),show)
    assert.equal(readableLife('100 ms',u,true),'100 ± '+u+' ms')
    assert.equal(branchShare(e,true),'100 ± '+u+'%')
  }
  assert.equal(inlineError(1,null),false)
  assert.equal(inlineError(100,.3,.6),true)
  for(const [name,mode,text] of [
    ['Am-231','A','50 ± 40%'],['Ir-175','A','0.85 ± 0.28%'],['Bk-244','A','0.006 ± 0.003%'],
    ['Hg-180','A','48.0 ± 1.7%'],['Si-23','B+3p','0.029 +0.038 −0.019%'],
    ['U-238','SF','(5.45 ± 0.07) × 10⁻⁵%'],['Lu-176','EC','<6.3 × 10⁻⁴%'],
    ['Ag-110','B-','99.70%'],['Li-11','B-d','0.0130 ± 0.0013%']
  ])assert.equal(branchShare(edge(name,mode)),text)
  assert.match(panel('Am-231'),/140 ± 90 seconds/)
  assert.match(panel('Mn-70'),/19\.9 ± 1\.7 ms/)
  assert.match(panel('Re-171'),/0\.85 ± 0\.28%/)
  assert.match(panel('Ag-110'),/99\.70 ± 0\.06%/)
  assert.match(panel('N-17'),/Half-life with uncertainty.*4\.173 ± 0\.004 seconds/s)
  assert.match(panel('F-13'),/4\.5 ± 1\.2.*10⁻²² seconds/)
  assert.equal(edge('Lu-176','EC').p,.00063)
  assert.match(panel('Fe-68'),/β−n · >0%/)
  assert.ok(Number(branchShare(edge('Y-97m','B-')).slice(1,-1))<=edge('Y-97m','B-').p)
  assert.equal(nodes.filter(n=>typeof n.lifeDetail==='string').length,4805)
  assert.equal(nodes.filter(n=>readableLife(n.life,n.lifeDetail)!==readableLife(n.life)).length,4107)
  assert.equal(edges.filter(e=>/±| \+/.test(branchShare(e))).length,1587)
})

test('every uncertainty is accessible, including microseconds, estimates and small source errors',()=>{
  assert.equal(get('F-13').lifeDetail,'1.2075696801222834e-22')
  assert.match(panel('Te-106'),/67\.9 ± 1\.0 µs/)
  const inline=e=>/±| \+/.test(branchShare(e))
  for(const n of nodes){
    if(typeof n.lifeDetail==='string'){
      const error=parseFloat(n.lifeDetail)
      const expected=error*200>=parseFloat(n.life)
      assert.equal(readableLife(n.life,n.lifeDetail).includes('±'),expected,n.label)
      assert.match(readableLife(n.life,n.lifeDetail,true),/±/,n.label)
    }
    for(const e of n.out){
      if(!e.source?.unc)continue
      const {unc,down,value}=e.source
      const ownValue=e.p===Number(value)&&e.source.display==null
      const expected=ownValue&&Math.max(+unc,+(down??unc))*200>=+value
      assert.equal(inline(e),expected,n.label+' '+e.mode)
      if(ownValue)assert.match(branchShare(e,true),/±| \+/,n.label)
    }
  }
  assert.equal(all.filter(inline).length,1717)
  assert.equal(nodes.filter(n=>n.out.some(inline)||readableLife(n.life,n.lifeDetail).includes('±')).length,4312)
})

test('display rounding preserves internal residuals and separates feeding shares from mode errors',()=>{
  for(const [name,mode,p,display] of [['N-17','B-',4.8975,'≈4.9%'],['Li-11','B-',5.9777,'≈6.0%'],['Ne-17','B+',2.076,'≈2.1%']]){
    const e=edge(name,mode)
    assert.equal(e.p,p)
    assert.equal(branchShare(e),display)
    assert.ok(!meetsBranchCutoff(e,parseFloat(display.slice(1))))
  }
  assert.match(panel('Ag-117m'),/NUBASE mode total · 94\.0 ± 1\.5%/)
  assert.ok(get('Ag-117m').out.filter(e=>e.note==='endf').every(e=>!branchShare(e).includes('±')))
  assert.ok(!meetsBranchCutoff(edge('Cd-115','B-'),100))
  assert.ok(get('Er-159').out.some(e=>e.p===23.89985&&!meetsBranchCutoff(e,23.9)))
  assert.equal(all.filter(e=>e.child&&!isTransition(e)).length,62)
  assert.equal(edges.filter(isotopeTotal).length,2113)
  assert.match(arrowTooltip(edge('Po-210','A')),/Exact energy state unknown/)
  assert.doesNotMatch(arrowTooltip(edge('Fe-60','B-')),/Exact energy state unknown/)
})

test('stable limits preserve the adopted classification and distinguish channel and combined searches',()=>{
  assert.equal(nodes.filter(n=>n.stable&&n.lifeDetail?.limit).length,58)
  for(const n of nodes.filter(n=>n.stable))assert.equal(n.t,Infinity)
  assert.match(panel('Pb-204'),/>140 quadrillion years/)
  assert.equal(get('Nd-148').lifeDetail.channel,'A')
  assert.equal(get('W-186').lifeDetail.channel,'2B-')
  assert.equal(get('Ta-180m').lifeDetail.channel,'combined')
  assert.match(panel('Te-123'),/no finite half-life.*CUORE preprint/s)
  assert.equal(edge('Te-123','EC').p,100)
})

test('evaluated Fe-60 feeding and ground-state continuation use the right mass differences',()=>{
  const beta=edge('Fe-60','B-'),co=get('Co-60m')
  assert.equal(beta.child,co)
  assert.equal(beta.p,100)
  assert.equal(beta.note,'endf')
  assert.equal(beta.q,178.691)
  assert.ok(Math.abs(beta.q+co.excitation-237.281)<1e-6)
  assert.equal(edge('Co-60m','IT').child,get('Co-60'))
  assert.equal(edge('Co-60m','B-').child,get('Ni-60'))
  assert.equal(edge('Co-60','B-').child,get('Ni-60'))
  assert.ok(!get('Co-60').parents.includes(beta))
  for(const name of ['Ag-119','Pm-137','Au-172'])assert.ok(get(name).out.every(e=>e.note!=='endf'))
})

test('every mapped arrow balances protons and neutrons, including clusters and delayed emission',()=>{
  const delta={IT:[0,0],'2G':[0,0],'B-':[1,-1],'B+':[-1,1],EC:[-1,1],'e+':[-1,1],
    '2B-':[2,-2],'2B+':[-2,2],A:[-2,-2],'B-A':[-1,-3],'B+A':[-3,-1],
    'B-d':[0,-2],'B-t':[0,-3],'B+pA':[-4,-1],'B-p':[0,-1]}
  for(let i=1;i<=4;i++){
    const prefix=i===1?'':String(i)
    delta[prefix+'p']=[-i,0]
    delta[prefix+'n']=[0,-i]
    delta['B+'+prefix+'p']=[-1-i,1]
    delta['B-'+prefix+'n']=[1,-1-i]
  }
  for(const {node,child,mode} of edges){
    const cluster=/^(\d+)([A-Z][a-z]?)$/.exec(mode)
    const product=cluster&&get(cluster[2]+'-'+cluster[1])
    assert.deepEqual([child.z-node.z,child.n-node.n],delta[mode]??[-product.z,-product.n],node.label+' '+mode)
  }
})

test('ambiguous comparison is search-only and issue links use a public canonical permalink',()=>{
  const find=q=>searchStates(q,nodes,nodes.filter(n=>!n.m))
  for(const [q,name] of [['Ag-110m','Ag-110m2'],['44mSc','Sc-44m3'],['Kr-83m','Kr-83m2'],['177mLu','Lu-177m3']]){
    const {matches,ambiguous}=find(q)
    assert.ok(ambiguous)
    assert.deepEqual(matches,get(name).levels.slice(1))
    const first=matches[0].label
    assert.equal(find(first+'1').matches[0].label,first)
    assert.equal(parseExploration('?nucleus='+first).nucleus,first)
    assert.equal(parseExploration('?nucleus='+first+'1').nucleus,first)
    const url=new URL(reportLink(name))
    assert.equal(url.origin+url.pathname,'https://github.com/caleb-the-crab/nuclide-atlas/issues/new')
    const body=url.searchParams.get('body')
    assert.ok(body.includes(shareLinks('https://nuclideatlas.org/',{nucleus:name}).permanent))
    assert.match(body,/NUBASE2026.*AME2026.*Suspected error.*Proposed correction.*Supporting reference/s)
  }
})
