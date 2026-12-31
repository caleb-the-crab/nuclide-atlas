import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Color} from 'three'
import {blocks,createNetwork,expanded,levelColors} from '../src/nuclides.js'
import {createLayouts} from '../src/layout.js'
import {bindingStops,missingColor,parities,scaleValue,shellColors} from '../src/scales.js'

const {nodes}=createNetwork(JSON.parse(readFileSync(new URL('../public/data.json',import.meta.url))))
const byLabel=new Map(nodes.map(n=>[n.label,n]))
const get=label=>byLabel.get(label)

test('electron block colours follow the element across isotopes and isomers',()=>{
  for(const n of nodes)assert.equal(scaleValue('orbital',n).color,blocks[n.e.block])
  assert.equal(scaleValue('orbital',get('He-4')).label,'s-block')
  assert.equal(scaleValue('orbital',get('C-14')).color,blocks.p)
  assert.equal(scaleValue('neutral',get('C-14')).label,'')
})

test('nuclear colours match table rows, including zero neutrons and the open ends',()=>{
  const {tables}=createLayouts(nodes)
  for(const kind of ['proton','neutron']){
    const {cells,rows}=tables[kind]
    assert.equal(new Set(shellColors.slice(0,rows.length)).size,rows.length)
    for(const n of nodes){
      const cell=cells[kind==='proton'?n.z:n.n]
      const value=scaleValue(kind,n)
      assert.equal(value.color,shellColors[cell.period-1])
      assert.ok(value.label.includes(rows[cell.period-1]))
      assert.equal(value.label.includes('closed'),cell.col===tables[kind].width)
    }
  }
  assert.equal(scaleValue('neutron',get('H-1')).index,0)
  assert.equal(scaleValue('proton',get('Pb-208')).index,5)
  assert.equal(scaleValue('neutron',get('Pb-208')).index,6)
  assert.equal(scaleValue('neutron',get('Pb-209')).index,7)
})

test('the four Z and N combinations reproduce the stable ground-state counts',()=>{
  const counts=parities.map(()=>0)
  for(const n of nodes)if(n.stable&&!n.m)counts[scaleValue('parity',n).index]++
  assert.deepEqual(counts,[144,54,48,4])
  assert.equal(new Set(parities.map(p=>p.color)).size,4)
  assert.equal(scaleValue('parity',get('Ta-180m')).index,3)
})

test('binding uses MeV per nucleon and accounts for excitation once',()=>{
  for(const [label,expected] of Object.entries({
    'H-1':0,'H-2':1.1122831,'He-4':7.0739155,'Fe-56':8.7903457,'Ni-62':8.794548,'U-238':7.5701236
  }))assert.equal(get(label).binding,expected)
  for(const n of nodes){
    if(!n.m||n.binding==null)continue
    const expected=n.levels[0].binding-n.excitation/(1000*n.a)
    assert.ok(Math.abs(n.binding-expected)<1e-8,n.label)
  }
  assert.ok(get('Tc-99m').binding<get('Tc-99').binding)
  assert.equal(get('Sc-56m').binding,null)
  assert.match(scaleValue('binding',get('H-7')).label,/^≈/)
})

test('binding colours interpolate at labelled ticks and distinguish zero from missing data',()=>{
  for(const [i,[binding,hex]] of bindingStops.entries()){
    const value=scaleValue('binding',{binding})
    assert.equal(value.position,i/(bindingStops.length-1))
    assert.equal('#'+new Color(value.color).getHexString(),hex)
  }
  const populated=nodes.filter(n=>n.binding!=null).sort((a,b)=>a.binding-b.binding)
  let last=-1
  for(const n of populated){
    const {position,color}=scaleValue('binding',n)
    assert.ok(position>=last&&position<=1)
    assert.notEqual(color,missingColor)
    last=position
  }
  assert.equal(populated.at(-1).label,'Ni-62')
  const missing=scaleValue('binding',get('Sc-56m'))
  assert.equal(missing.color,missingColor)
  assert.equal(missing.position,undefined)
})

test('index colour and number of listed isomers stay distinct across gaps',()=>{
  const n=get('Sb-125m4')
  n.levels[0].visible=true
  assert.equal(expanded(n,{cubes:true,scheme:'index'}),true)
  assert.equal(expanded(n,{cubes:true,scheme:'orbital'}),false)
  assert.equal(scaleValue('index',n).label,'m4 · 3 isomers')
  assert.equal(scaleValue('index',get('Y-98')).label,'g · 6 isomers')
  for(const state of nodes)assert.equal(scaleValue('index',state).color,levelColors[state.m])
})
