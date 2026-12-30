import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {createNetwork,matchesPopulation,modes} from '../src/nuclides.js'
import {traceDecay} from '../src/decay.js'
import {viewAt} from '../src/layout.js'
import {createTransform} from '../src/transform.js'
import {captureFraming,restoreFraming} from '../src/scene.js'
import {createExplorations,normalizeExploration,parseExploration,serializeExploration,
  shareLinks,decayModes,lifetimes,ranges} from '../src/exploration.js'

const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8')
const {nodes}=createNetwork(JSON.parse(read('data.json')))
const defaults=normalizeExploration()
const roundTrip=s=>parseExploration(serializeExploration(s))
const camera={target:[-63.223,4.49,-16],yaw:-1.76213,polar:2.123456,width:31.27,height:19.456}
const custom={nucleus:'Mo-99',layout:'triple',position:177.13423,colour:'parity',states:'multiple',
  from:'1s',to:'1Myr',modes:['beta-minus','it'],branch:.1,layers:['cubes','arrows','symbols'],
  depth:'excess',size:.85,spacing:1.35,width:1.8,opacity:.5,projection:'perspective',camera}

test('full views round trip, including intermediate poses, filtered modes and hidden layers',()=>{
  for(const view of [defaults,custom,{nucleus:'C-14',states:'ground',position:0},
    {nucleus:'Tc-99m',layout:'proton',position:0,colour:'index',camera},
    {layout:'neutron',position:32.31463,colour:'binding',from:'1us',to:'1d',branch:100},
    {layout:'triple',position:360,modes:[],layers:[],colour:'neutral'},
    {layout:'triple',position:0,from:'stable',to:'stable',colour:'neutron'}]){
    assert.deepEqual(roundTrip(view),normalizeExploration(view))
  }
  assert.equal(serializeExploration({...defaults,playing:true,hover:'Fe-56',search:'Mo',fullscreen:true}),'v=1')
  assert.equal(serializeExploration(custom).includes('modes=beta-minus,it'),true)
})

test('links follow the hosting path and the permanent link keeps only the precise state',()=>{
  const root='http://localhost:4173/teaching/atlas/index.html'
  const links=shareLinks(root+'?unrelated=old#anchor',{...custom,nucleus:'Hf-178m2'})
  assert.equal(links.permanent,root+'?nucleus=Hf-178m2')
  assert.equal(links.current,root+'?'+serializeExploration({...custom,nucleus:'Hf-178m2'}))
  assert.equal(shareLinks(root,{}).permanent,null)
})

test('every published nuclear state has a distinct, round-trippable label',()=>{
  for(const {label} of nodes){
    const {permanent}=shareLinks('https://example.org/',{nucleus:label})
    assert.equal(parseExploration(new URL(permanent).search).nucleus,label)
  }
})

test('hand-written chart, shell and isomer links work without a version',()=>{
  const stable=parseExploration('?layout=chart&states=ground&stability=stable')
  assert.equal(stable.position,0)
  assert.equal(nodes.filter(n=>matchesPopulation(n,stable.states,lifetimes[stable.from],Infinity)).length,253)
  assert.deepEqual(parseExploration('?nucleus=Pb-208&layout=neutron&colour=proton'),
    {...defaults,nucleus:'Pb-208',layout:'neutron',colour:'proton'})
  assert.equal(parseExploration('?nucleus=tc99M1').nucleus,'Tc-99m')
  assert.equal(parseExploration('?nucleus=Tc-99g').nucleus,'Tc-99')
  assert.equal(parseExploration('?layout=triple&angle=185.125').position,185.125)
  assert.equal(parseExploration('?layout=proton&fold=46.75').position,46.75)
})

test('invalid inputs fall back independently without accepting partial numbers or markup',()=>{
  for(const search of ['', '?unknown=abc','?v=2&layout=triple&colour=parity',
    '?nucleus=%3Csvg%20onload%3Dalert(1)%3E&layout=__proto__&colour=constructor',
    '?states=one&from=1h&to=1s&modes=alpha,obsolete&layers=cubes,invalid&depth=yes',
    '?nucleus=Tc-99m0&projection=side&from=constructor&to=0&fold=',
    '?size=1.01&spacing=.1&width=3.1&opacity=0&branch=-.1&fold=101',
    '?camera=1,2,3,0,0,1&blend=0,1,1,0','?camera=0,0,0,4,1,50,40',
    '?camera=0,0,0,1,-1,50,40','?camera=0,0,0,1,1,0,40','?camera=123456,0,0,1,1,10,40']){
    assert.deepEqual(parseExploration(search),defaults,search)
  }
  for(const invalid of ['','NaN','Infinity','-Infinity','0x10','1e999','1e-999','%20','2junk','1,2','--3','%']){
    assert.deepEqual(parseExploration('?size='+invalid+'&fold='+invalid+'&camera=1,2,3,0,1,'+invalid+',9'),defaults)
  }
  assert.deepEqual(parseExploration('?v=9&nucleus=C-14&fold=32'),{...defaults,nucleus:'C-14'})
  assert.deepEqual(parseExploration('?nucleus=C-14&layout=triple&angle=361&size=NaN'),
    {...defaults,nucleus:'C-14',layout:'triple',position:0})
  assert.deepEqual(normalizeExploration({camera:{...camera,target:[1,NaN,2]},branch:Infinity,layers:false}),defaults)
  assert.deepEqual(normalizeExploration(null),defaults)
})

test('URL ranges and mode names cover the actual control limits and decay network',()=>{
  assert.deepEqual(Object.values(decayModes),Object.keys(modes))
  const html=read('index.html')
  for(const [key,limits] of Object.entries(ranges)){
    const tag=html.match(new RegExp('<input [^>]*id="'+key+'"[^>]*>'))[0]
    const values=['min','max','step','value'].map(k=>Number(tag.match(new RegExp(k+'="([^"]+)"'))[1]))
    assert.deepEqual(values,limits,key)
  }
})

test('application resolves exact levels after reordering, preserves filters and restores a checkpoint',()=>{
  let settings,selected,projection,framing,chain
  const calls=[]
  const atlas=createExplorations([...nodes].reverse(),{
    read:()=>({...settings,nucleus:selected?.label,projection,camera:framing}),
    configure(view){calls.push('configure');settings=view},
    select(n){
      calls.push('select')
      selected=n
      chain=n?traceDecay(n,settings.branch):null
    },
    frame(type,camera){calls.push('frame');projection=type;framing=camera}
  })
  atlas.apply(custom)
  assert.deepEqual(calls,['configure','select','frame'])
  assert.equal(selected.label,'Mo-99')
  assert.ok([...chain.nodes].some(n=>n.label==='Tc-99m'))
  const restore=atlas.checkpoint()
  settings.modes.length=0
  framing.target[0]=100
  for(const [label,level] of [['Fe-54',0],['Tc-99m',1],['Tc-99',0],['Hf-178m2',2],['Sb-125m4',4]]){
    atlas.apply(parseExploration('?nucleus='+label))
    assert.equal(selected.label,label)
    assert.equal(selected.m,level)
    assert.equal(framing,null)
    if(label==='Tc-99m')assert.equal(selected.out[0].child.label,'Tc-99')
  }
  atlas.apply({nucleus:'Sb-125m3'}) // gap in the published indices
  assert.equal(selected,null)
  atlas.apply({nucleus:'Tc-99m',states:'ground',layers:[]})
  assert.equal(selected.label,'Tc-99m')
  assert.equal(settings.states,'ground')
  assert.deepEqual(settings.layers,[])
  atlas.apply({nucleus:'C-14',position:0})
  assert.equal(selected.out[0].child.label,'N-14')
  restore()
  assert.deepEqual(atlas.capture(),custom)
})

test('snapshotting playback or a switch between layouts restores the instantaneous pose paused',t=>{
  let clock=0,rendered,callback
  t.mock.method(performance,'now',()=>clock)
  globalThis.requestAnimationFrame=fn=>{callback=fn;return 1}
  globalThis.cancelAnimationFrame=()=>{callback=null}
  t.after(()=>{delete globalThis.requestAnimationFrame;delete globalThis.cancelAnimationFrame})
  const transform=createTransform(next=>rendered=next)
  transform.restore({layout:'triple',position:120})
  transform.toggle()
  callback(clock=2001.25)
  assert.equal(rendered.playing,true)
  const snapshot=roundTrip(transform.capture())
  assert.equal(snapshot.position,160.025)
  assert.ok(!snapshot.blend)
  transform.restore(snapshot)
  assert.equal(callback,null)
  assert.equal(rendered.playing,false)
  assert.deepEqual(rendered.view,viewAt('cycle',160.025))
  transform.choose('electron')
  callback(clock+=300)
  const pose=rendered.view
  const halfway=roundTrip(transform.capture())
  assert.ok(halfway.blend)
  transform.restore(halfway)
  assert.equal(callback,null)
  for(const key of Object.keys(pose))assert.ok(Math.abs(rendered.view[key]-pose[key])<1e-7)
})

const desktop={h:820,left:34,right:388,top:71,bottom:160,width:762,height:589}
const phone={h:758,left:34,right:34,top:56,bottom:458,width:322,height:244}
test('camera keeps pan, orbit and zoom in either projection and contains the frame on a phone',()=>{
  for(const projection of ['orthographic','perspective']){
    for(const dir of [new Vector3(-.87,.43,1).normalize(),new Vector3(0,0,-1)]){
      const center=new Vector3(17.5,-23,-87.24)
      const camera=captureFraming(center,dir,22.18,desktop)
      const restored=roundTrip({projection,camera})
      assert.equal(restored.projection,projection)
      const same=restoreFraming(restored.camera,desktop)
      assert.ok(same.dir.distanceTo(dir)<1e-6)
      assert.ok(same.center.distanceTo(center)<.00002)
      assert.ok(Math.abs(same.height-22.18)<.00001)
      const mobile=restoreFraming(restored.camera,phone)
      const frame=captureFraming(mobile.center,mobile.dir,mobile.height,phone)
      assert.ok(frame.width>=camera.width-.00001&&frame.height>=camera.height-.00001)
      assert.ok(new Vector3(...frame.target).distanceTo(new Vector3(...camera.target))<.00001)
    }
  }
})
