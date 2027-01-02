import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createNetwork,activePreset,matchesPopulation} from '../src/nuclides.js'
import {arrowTooltip,recordMarkup,readableLife} from '../src/inspect.js'

const {nodes}=createNetwork(JSON.parse(readFileSync(new URL('../public/data.json',import.meta.url))))
const byLabel=new Map(nodes.map(n=>[n.label,n]))
const panel=(label,scheme='orbital',open)=>recordMarkup(byLabel.get(label),scheme,open)
const primary=html=>html.split('<div class="secondary">')[0]

test('arrow tooltips use the specific daughter state, mode and branch energy',()=>{
  const iodine=byLabel.get('I-131').out.find(e=>e.child?.label==='Xe-131m')
  assert.match(arrowTooltip(iodine).replace(/<[^>]+>/g,''),/I-131 β− → Xe-131m\s+≈1\.08% · Q 808\.33 keV/)
  const combined=byLabel.get('Cu-64').out.find(e=>e.mode==='B+')
  assert.match(arrowTooltip(combined),/EC \/ β\+ →.*Ni-64[^]*Q<sub>EC<\/sub> .* MeV/)
  assert.match(arrowTooltip({...iodine,mode:'B-n',q:null}),/β−n →[^]*Energy release unavailable/)
})

test('presets correspond to the manual filters and count states individually',()=>{
  for(const [name,filter,min,ground,isomers] of [
    ['stable','all',Infinity,250,1],
    ['ground','ground',0,3443,0],
    ['isomers','isomers',0,0,2055],
    ['abundance','abundance',0,288,1]
  ]){
    assert.equal(activePreset(filter,min,Infinity,false),name)
    assert.equal(activePreset(filter,min,Infinity,true),null)
    const matches=nodes.filter(n=>matchesPopulation(n,filter,min,Infinity))
    assert.equal(matches.filter(n=>!n.m).length,ground)
    assert.equal(matches.filter(n=>n.m).length,isomers)
  }
  assert.equal(activePreset('ground',Infinity,Infinity,false),null)
  assert.equal(activePreset('abundance',0,3600,false),null)
  const abundant=label=>matchesPopulation(byLabel.get(label),'abundance',0,Infinity)
  assert.ok(abundant('K-40')&&abundant('Ta-180m')&&!abundant('Ta-180'))
  assert.ok(matchesPopulation(byLabel.get('B-18'),'all',0,Infinity))
  assert.ok(!matchesPopulation(byLabel.get('B-18'),'all',0,1))
  assert.ok(matchesPopulation(byLabel.get('Te-123'),'all',Infinity,Infinity))
})

test('common units expand without dropping time bounds, estimates or source labels',()=>{
  for(const [value,expected] of [
    ['5.70 kyr','5,700 years'],['1.1326 kyr','1,132.6 years'],['≈200 kyr','≈200,000 years'],
    ['1.248 Gyr','1.248 billion years'],['<5.2e-08 s (IAEA)','<5.2e-08 seconds (IAEA)'],
    ['>1 h','>1 hour'],['6.0066 h','6.0066 hours'],['2 ms (est.)','2 ms (est.)']
  ])assert.equal(readableLife(value),expected)
})

test('stable records prioritise composition, abundance, shell closures and state shortcuts',()=>{
  const html=panel('Fe-54'),top=primary(html)
  for(const term of ['Iron-54','Stable','5.845%','26','28','54','d-block','Closed shell','N = 28','Fe-54m'])
    assert.ok(top.includes(term),term)
  assert.doesNotMatch(top,/Decay branches|class="levels"|Spin &amp; parity/)
  assert.match(html,/Parent states <span>4/)
  assert.doesNotMatch(html,/<details [^>]* open/)
  assert.match(panel('Fe-54','neutral',new Set(['parents'])),/data-section="parents" open/)
  assert.doesNotMatch(primary(panel('Fe-54','neutral')),/scaleValue/)
  assert.match(primary(panel('Pb-208','binding')),/7.867 MeV\/nucleon/)
  assert.match(primary(panel('Pb-208')),/Z = 82 · N = 126/)
  const te=primary(panel('Te-123'))
  assert.match(te,/Classified as stable/)
  assert.match(te,/Reported decay/)
  assert.match(te,/Follow EC Sb-123 · 100%/)
})

test('outgoing routes stay outside disclosures with energy and feeding available separately',()=>{
  const c=primary(panel('C-14'))
  assert.match(c,/Follow β− N-14 · 100%/)
  assert.match(c,/id="decay0" hidden>[^]*Z 6 → 7 · N 8 → 7<br>Energy release · Q 156.48 keV/)
  const k=primary(panel('K-40'))
  assert.match(k,/Follow β− Ca-40 · 89.59%/)
  assert.match(k,/Follow EC Ar-40 · 10.41%/)
  assert.doesNotMatch(k,/Q<sub>β\+<\/sub>/)
  assert.match(primary(panel('Cu-64')),/Q<sub>EC<\/sub>.*Q<sub>β\+<\/sub>/)
  assert.match(k,/0.0117%/)
  const u=primary(panel('U-238'))
  assert.match(u,/Follow α Th-234 · 100%/)
  assert.match(u,/Spontaneous fission/)
  assert.match(u,/\(5\.45 ± 0\.07\) × 10⁻⁵%/)
  assert.match(primary(panel('Mo-99')),/May include several rapid steps/)
  assert.match(primary(panel('Th-234')),/ENDF\/B-VIII.0/)
  const b=primary(panel('Be-14'))
  assert.match(b,/&lt;0.004%/)
  assert.match(b,/Including delayed branches · 100%/)
  assert.match(b,/Unknown/)
  assert.match(b,/Upper limit/)
  assert.ok(b.indexOf('86 ± 6%')<b.indexOf('Unknown'))
  assert.equal(byLabel.get('Be-14').out[0].p,null)
})

test('metastable states retain excitation, ground comparison and exceptional insights',()=>{
  const tc=primary(panel('Tc-99m'))
  for(const term of ['6.0066 hours','142.6836 ± 0.0011 keV','211,500 ± 1,100 years','99.9963%','0.0037 ± 0.0006%','140.5 keV'])assert.ok(tc.includes(term),term)
  const ta=primary(panel('Ta-180m'))
  for(const term of ['Observationally stable','77.3 ± 0.4 keV','8.154 hours','0.01176%','No decay has been observed'])assert.ok(ta.includes(term),term)
  assert.equal(primary(panel('Y-98')).match(/aria-pressed=/g).length,7)
  assert.doesNotMatch(primary(panel('Sb-125m4')),/Sb-125m3/)
})

test('incomplete records never invent destinations or suppress scientific qualifications',()=>{
  const sc=primary(panel('Sc-56m','binding'))
  assert.match(sc,/Binding unavailable/)
  assert.match(sc,/Unresolved/)
  assert.match(sc,/unsure which state has the lowest energy/)
  assert.match(primary(panel('Co-70m')),/ENSDF and NUBASE/)
  assert.match(primary(panel('Fe-67m2')),/≈450/)
  const y=primary(panel('Y-98m3'))
  assert.match(y,/Final energy state unknown/)
  assert.doesNotMatch(y,/button class="edge"/)
  assert.match(primary(panel('B-18')),/Half-life[^]*Unavailable[^]*&lt;26 ns/)
  assert.match(primary(panel('Li-12')),/Only unobserved modes are listed/)
  assert.doesNotMatch(panel('F-30','binding'),/data-section="(parents|levels)"/)
  assert.match(panel('F-30','binding'),/data-section="nuclear"[^]*Not listed/)
})

test('all records have valid navigation, parent counts and nonempty disclosures',()=>{
  for(const n of nodes){
    const html=recordMarkup(n,'orbital')
    for(const record of [html,recordMarkup(n,'binding')]){
      assert.doesNotMatch(record,/undefined|NaN|>false<|data-id=""|<dl><\/dl>|class="content"><\/div>/,n.label)
    }
    const count=new Set(n.parents.map(e=>e.node)).size
    if(count)assert.ok(html.includes('Parent states <span>'+count+'</span>'),n.label)
    else assert.ok(!html.includes('Parent states'),n.label)
    const destinations=[...primary(html).matchAll(/button class="edge" data-id="(\d+)"/g)].map(m=>+m[1])
    assert.deepEqual(destinations.sort(),n.out.filter(e=>e.child).map(e=>e.child.id).sort(),n.label)
  }
})
