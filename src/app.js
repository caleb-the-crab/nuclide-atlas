import {createElement, BookOpen, Maximize, Search, Layers, Box, Waypoints, ListFilter,
  SlidersHorizontal, ChevronDown, RotateCcw, Plus, Minus, Scan, Play, Pause,
  Palette, LocateFixed, CircleHelp, Mouse, Orbit, X} from 'lucide'
import {createAtlas} from './scene.js'
import {meetsBranchCutoff,traceDecay} from './decay.js'
import {modes,createNetwork,findStates,matchesState,matchesPopulation,activePreset} from './nuclides.js'
import {recordMarkup} from './inspect.js'
import {shells,viewAt} from './layout.js'
import {scaleValue} from './scales.js'
import {createScaleKey} from './legend.js'
import {createTransform} from './transform.js'

const icons={BookOpen,Maximize,Search,Layers,Box,Waypoints,ListFilter,
  SlidersHorizontal,ChevronDown,RotateCcw,Plus,Minus,Scan,Play,Pause,Palette,LocateFixed,CircleHelp,Mouse,Orbit,X}
const $=id=>document.getElementById(id)
const all=s=>[...document.querySelectorAll(s)]
for(const el of all('[data-icon]')) el.replaceWith(createElement(icons[el.dataset.icon]))
const modeNames={'α':'Alpha decay','β−':'Beta minus decay','EC / β+':'Electron capture or positron emission',
  'β+':'Positron emission','EC':'Electron capture','IT':'Isomeric transition','Other':'Other modes, including particle emission'}
const line=m=>'<i class="line" style="color:'+modes[m]+'"></i>'
const str=n=>n.toLocaleString('en-US')
const compact=matchMedia('(max-width: 800px), (max-height: 490px)')
const portrait=matchMedia('(max-width: 530px) and (min-height: 720px) and (max-aspect-ratio: 2/3)')
const quick=matchMedia('(min-width: 801px) and (min-height: 700px)')
function arrangePresets(){
  const container=quick.matches?$('quick'):document.querySelector('#filters .group')
  container.prepend($('population'))
  $('filterTitle').textContent=quick.matches?'More filters':'Filters'
}
quick.addEventListener('change',arrangePresets)
arrangePresets()
const sections=all('#dock details')
function arrangeDock(){
  const pinned=portrait.matches&&$('inspect').hidden
  $('legend').classList.toggle('pinned',pinned)
  $('legend').open=!compact.matches||pinned
  const keyContainer=compact.matches?document.querySelector('#legend .group'):$('dock')
  keyContainer.append($('encoding'))
  $('layers').open=false
  $('filters').open=$('appearance').open=false
}
compact.addEventListener('change',arrangeDock)
portrait.addEventListener('change',arrangeDock)
arrangeDock()

const dialog=document.querySelector('dialog')
$('guide').onclick=()=>dialog.showModal()
document.querySelector('dialog .close').onclick=()=>dialog.close()
function explain(id){
  const section=$(id)
  section.open=true
  dialog.showModal()
  section.querySelector('summary').focus()
  section.scrollIntoView({block:'start'})
}
$('isomerKey').onclick=()=>explain('isomerGuide')
$('scaleGuide').onclick=()=>explain('colourGuide')

async function init(){
  const res=await fetch('data.json?v=3')
  if(!res.ok)throw Error('Could not load data.json')
  const {elements,rows}=await res.json()
  const {nodes,edges}=createNetwork({elements,rows})
  function representatives(key){
    // Prefer a naturally abundant isotope, then longest known lifetime.
    const rank=n=>n.abundance?1000+Number(n.abundance):n.stable?500:Math.log10(n.t||1e-30)
    const best=new Map()
    for(const n of nodes){
      if(n.m)continue
      const current=best.get(n[key])
      if(!current||rank(n)>rank(current))best.set(n[key],n)
    }
    return [...best.values()].sort((a,b)=>a[key]-b[key])
  }
  const families=representatives('z'),isotones=representatives('n')
  const state={view:viewAt('electron',100),selected:null,chain:null,modes:new Set(Object.keys(modes))}
  const {locate,update:updateKey}=createScaleKey(elements)
  const atlas=createAtlas({nodes,edges,families,isotones,state,select,locate})
  $('loading').hidden=true
  $('sizes').innerHTML=[3,5,7,9,12,15].map(n=>'<i style="width:'+n+'px;height:'+n+'px"></i>').join('')
  for(const k of Object.keys(modes)){
    const btn=document.createElement('button')
    btn.innerHTML=line(k)+k
    btn.title=modeNames[k]
    btn.setAttribute('aria-label',k+' · '+modeNames[k])
    btn.setAttribute('aria-pressed',true)
    btn.onclick=()=>{
      if(!state.modes.delete(k))state.modes.add(k)
      btn.setAttribute('aria-pressed',state.modes.has(k))
      sync()
    }
    $('modes').append(btn)
    const item=document.createElement('span')
    item.innerHTML=line(k)+k
    item.title=modeNames[k]
    document.querySelector('#paths div').append(item)
  }
  const year=31557600
  const times={'1 ns':1e-9,'1 µs':1e-6,'1 ms':.001,'1 s':1,'1 min':60,'1 h':3600,'1 d':86400,'1 yr':year,'1 kyr':1e3*year,'1 Myr':1e6*year,'1 Gyr':1e9*year,'Stable':Infinity}
  for(const id of ['from','to']){
    for(const [k,v] of Object.entries(id==='from'?{Any:0,...times}:{...times,Any:Infinity}))
      $(id).add(new Option(k,v))
    $(id).onchange=()=>{
      if(+$('from').value>+$('to').value) $(id==='from'?'to':'from').value=$(id).value
      sync()
    }
  }
  function clear(){
    $('states').value='all'
    $('from').value='0'
    $('to').selectedIndex=$('to').length-1
    $('branch').value='0'
    state.modes=new Set(Object.keys(modes))
    all('#modes button').forEach(b=>b.setAttribute('aria-pressed',true))
  }
  clear()
  const presets=all('#presets button')
  $('clear').onclick=()=>{clear();sync();presets[0].focus({preventScroll:true})}
  for(const button of presets)button.onclick=()=>{
    const preset=button.dataset.preset
    const reset=button.getAttribute('aria-pressed')==='true'
    clear()
    if(!reset){
      if(preset==='stable')$('from').value='Infinity'
      else $('states').value=preset
    }
    sync()
  }
  const range=el=>el.style.setProperty('--pct',(el.value-el.min)/(el.max-el.min)*100+'%')
  function updateViewLabels(){
    const {view,scheme}=state
    const neutron=view.neutron>.5||view.chart>.5&&scheme==='neutron'
    const label=neutron?'Neutron labels':'Element labels'
    if($('labelType').textContent!==label)$('labelType').textContent=label
    const hint=view.chart>.5?'Depth by isomer index':scheme==='index'?'Stacks show all states':'Select outlined cubes'
    if($('isomerHint').textContent!==hint)$('isomerHint').textContent=hint
  }
  function sync(){
    const previousCubes=state.cubes
    for(const id of ['cubes','arrows','symbols','grid']) state[id]=$(id).checked
    for(const id of ['size','spacing','width','opacity']){
      state[id]=+$(id).value
      $(id).previousElementSibling.textContent=Math.round(state[id]*100)+'%'
      range($(id))
    }
    state.excess=$('depth').selectedIndex===1
    const scaleChanged=state.scheme!==$('scheme').value
    if(scaleChanged){
      state.scheme=$('scheme').value
      for(const n of nodes)n.tint=scaleValue(state.scheme,n)
      updateViewLabels()
    }
    $('only').setAttribute('aria-pressed',!state.cubes && state.arrows)
    $('lifetime').hidden=!state.cubes
    const min=+$('from').value, max=+$('to').value, cutoff=+$('branch').value
    const limited=min>0||max<Infinity
    const filter=$('states').value
    const previousFilter=state.filter
    state.filter=filter
    state.groundOnly=filter==='ground'
    const arrowsFiltered=cutoff>0||state.modes.size!==Object.keys(modes).length
    const preset=activePreset(filter,min,max,arrowsFiltered)
    for(const button of presets)button.setAttribute('aria-pressed',button.dataset.preset===preset)
    const mark=$('filterMark')
    mark.hidden=$('clear').hidden=!limited&&filter==='all'&&!arrowsFiltered
    mark.textContent=presets.find(b=>b.dataset.preset===preset)?.textContent||'Custom'
    mark.classList.toggle('preset',!!preset)
    $('brval').textContent=cutoff+'%'
    range($('branch'))
    if(cutoff!==state.cutoff){
      state.cutoff=cutoff
      if(state.selected)state.chain=traceDecay(state.selected,cutoff)
    }
    const wasVisible=state.selected?.visible
    for(const node of nodes)node.visible=matchesPopulation(node,filter,min,max)
    for(const e of edges)e.visible=state.arrows&&e.node.visible&&!(state.groundOnly&&e.child.m)&&state.modes.has(e.kind)&&meetsBranchCutoff(e,cutoff)
    $('ncount').textContent=str(state.cubes?nodes.filter(n=>n.visible&&!n.m).length:0)
    $('mcount').textContent=str(state.cubes?nodes.filter(n=>n.visible&&n.m).length:0)
    $('isomerKey').hidden=!state.cubes||!nodes.some(n=>n.m&&n.visible)
    all('#paths span').forEach((s,i)=>s.hidden=!state.modes.has(Object.keys(modes)[i]))
    $('paths').hidden=!state.arrows||!state.modes.size
    $('encoding').hidden=$('lifetime').hidden&&$('paths').hidden
    updateKey(state,nodes)
    if(state.selected&&(scaleChanged||wasVisible!==state.selected.visible||state.cubes!==previousCubes))inspect(state.selected)
    if(previousFilter&&previousFilter!==filter)atlas.fold()
    else atlas.update()
  }
  all('#dock input, #appearance select, #states, #scheme').forEach(input=>input.oninput=()=>{
    sync()
    if(['depth','spacing','grid'].includes(input.id))atlas.reframe()
  })
  $('only').onclick=()=>{
    $('cubes').checked=!state.cubes&&state.arrows
    $('arrows').checked=true
    sync()
  }
  const dismissDock=()=>{
    if(!compact.matches)return
    for(const el of sections)if(!el.classList.contains('pinned'))el.open=false
  }
  for(const el of sections)el.ontoggle=()=>{
    if(!el.open)return
    if(!el.classList.contains('pinned')){
      for(const other of sections){
        if(el===other||other.classList.contains('pinned'))continue
        if(compact.matches||(innerHeight<870&&el.id!=='legend'&&other.id!=='legend'))other.open=false
      }
    }
    if(!compact.matches&&el.id!=='legend')el.scrollIntoView({block:'nearest'})
  }
  const slider=$('mix'), play=$('play')
  const layouts=all('#layouts button'), stops=all('#cycleStops button')
  let currentMode,playing=false
  const transform=createTransform(({mode,value,view,playing:running})=>{
    const cycle=mode==='cycle'
    if(mode!==currentMode){
      layouts.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
      $('fold').classList.toggle('cycle',cycle)
      $('directStops').hidden=cycle
      $('cycleStops').hidden=!cycle
      $('depth').options[0].text=cycle?'Count (N or Z)':mode==='neutron'?'Protons (Z)':'Neutrons (N)'
      slider.max=cycle?360:100
      slider.step=cycle?1:.1
      slider.setAttribute('aria-label',cycle?'Rotate through electron, proton and neutron tables':'Fold into '+mode+' table')
    }
    if(mode!==currentMode||running!==playing){
      currentMode=mode
      playing=running
      play.replaceChildren(createElement(playing?Pause:Play))
      play.title=cycle?(playing?'Pause rotation':'Play continuous rotation'):(playing?'Pause transformation':'Animate transformation')
    }
    slider.value=value
    range(slider)
    const readout=Math.round(value)+(cycle?'°':'%')
    $('mixval').textContent=readout
    if(cycle){
      const nearest=Math.round(value/120)
      stops.forEach((b,i)=>b.classList.toggle('active',i===nearest))
      slider.setAttribute('aria-valuetext',readout+', nearest to '+shells[nearest%3]+' shells')
    }else{
      $('flat').classList.toggle('active',value<50)
      $('table').classList.toggle('active',value>=50)
      slider.setAttribute('aria-valuetext',readout+' toward the '+mode+' table')
    }
    state.view=view
    updateViewLabels()
    atlas.fold()
  })
  layouts.forEach(b=>b.onclick=()=>transform.choose(b.dataset.mode))
  stops.forEach(b=>b.onclick=()=>transform.go(+b.dataset.angle))
  slider.oninput=()=>transform.seek(+slider.value)
  $('flat').onclick=()=>transform.go(0)
  $('table').onclick=()=>transform.go(100)
  play.onclick=transform.toggle
  $('reset').onclick=()=>{transform.stop();select(null);atlas.reset()}
  $('fit').onclick=atlas.fit
  $('zoomIn').onclick=()=>atlas.zoom(1.35)
  $('zoomOut').onclick=()=>atlas.zoom(1/1.35)
  $('camera').onclick=()=>$('camMenu').hidden=!$('camMenu').hidden
  all('#camMenu button').forEach((b,i)=>{
    b.classList.toggle('active',!i)
    b.onclick=()=>{
      $('camMenu').hidden=true
      document.querySelector('#camera span').textContent=b.textContent
      all('#camMenu button').forEach(x=>x.classList.toggle('active',x===b))
      atlas.camera(i===1)
    }
  })
  const panel=$('inspect')
  // Keep reference sections open across selections, even when a record omits one.
  const openSections=new Set()
  panel.addEventListener('toggle',event=>{
    const {dataset,open}=event.target
    if(!dataset.section)return
    if(open)openSections.add(dataset.section)
    else openSections.delete(dataset.section)
  },true)
  function setCollapsed(collapsed){
    $('recordBody').hidden=collapsed
    const button=$('minimise')
    button.setAttribute('aria-expanded',!collapsed)
    button.title=collapsed?'Show details':'Collapse details'
    button.setAttribute('aria-label',button.title)
  }
  function inspect(n,newSelection=false){
    const collapsed=!newSelection&&$('recordBody')?.hidden
    panel.innerHTML=recordMarkup(n,state.cubes?state.scheme:'neutral',openSections)
    for(const el of all('#inspect [data-icon]'))el.replaceWith(createElement(icons[el.dataset.icon]))
    setCollapsed(!!collapsed)
    $('minimise').setAttribute('aria-controls','recordBody')
  }
  panel.onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    if(button.dataset.id){
      choose(nodes[button.dataset.id])
      if(e.detail===0)$('recordName').focus({preventScroll:true})
    }else if(button.classList.contains('expand')){
      const details=$(button.getAttribute('aria-controls'))
      details.hidden=!details.hidden
      button.setAttribute('aria-expanded',!details.hidden)
    }else if(button.id==='minimise'){
      setCollapsed(!$('recordBody').hidden)
    }else if(button.id==='close')select(null)
    else if(button.id==='focus')atlas.focus(state.selected)
    else if(button.id==='explainDecays')explain('decayGuide')
    else if(button.id==='explainIsomers')explain('isomerGuide')
    else if(button.id==='dataHelp')explain('dataGuide')
  }
  function select(n,focus=false){
    const switchingPanel=Boolean(n)!==Boolean(state.selected)
    state.selected=n
    state.chain=n?traceDecay(n,state.cutoff):null
    locate(n)
    $('inspect').hidden=!n
    $('tools').hidden=!!n
    if(portrait.matches&&switchingPanel)arrangeDock()
    if(n){
      dismissDock()
      inspect(n,true)
      panel.scrollTop=0
    }
    atlas.update()
    const obscured=n&&n.screen.x>=panel.offsetLeft&&n.screen.y>=panel.offsetTop&&n.screen.y<=panel.offsetTop+panel.offsetHeight
    if(n&&(focus||obscured))atlas.focus(n)
    else atlas.unfocus()
  }
  const search=$('search'), results=$('results')
  let index=0, matches=[]
  function choose(n){
    search.value=''
    results.hidden=true
    search.blur()
    if(!n.visible){
      if(!matchesState(n,$('states').value))$('states').value='all'
      if(n.t==null||n.t<+$('from').value||n.t>+$('to').value){
        $('from').value='0'
        $('to').selectedIndex=$('to').length-1
      }
      sync()
    }
    if(!state.cubes&&!state.arrows){$('cubes').checked=true;sync()}
    select(n,true)
  }
  function suggest(){
    matches=findStates(search.value,nodes,families)
    index=0
    results.hidden=false
    results.innerHTML=matches.map(n=>'<button><strong style="color:'+n.tint.color+'">'+n.label+'</strong>'+n.e.name+'<small>'+n.life+'</small></button>').join('')||'<p>No matching nuclide</p>'
    all('#results button').forEach((b,i)=>{b.classList.toggle('active',!i);b.onclick=()=>choose(matches[i])})
  }
  search.onfocus=search.oninput=suggest
  search.onkeydown=e=>{
    if(e.key==='Enter'&&matches[index])choose(matches[index])
    if(e.key.startsWith('Arrow')&&matches.length){
      e.preventDefault()
      index=(index+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length
      all('#results button').forEach((b,i)=>b.classList.toggle('active',i===index))
    }
  }
  all('.example').forEach(b=>b.onclick=()=>{dialog.close();choose(nodes.find(n=>n.label===b.textContent))})
  $('fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#dock'))dismissDock()
    if(!e.target.closest('#searchbox'))results.hidden=true
    if(!e.target.closest('#view'))$('camMenu').hidden=true
  })
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.ctrlKey||e.metaKey)return
    if(e.key==='Escape'){
      if(!results.hidden){results.hidden=true;search.blur()}
      else if(!$('camMenu').hidden)$('camMenu').hidden=true
      else if(compact.matches&&sections.some(el=>el.open&&!el.classList.contains('pinned')))dismissDock()
      else select(null)
    }else if(e.target!==search){
      if(e.key==='/'){e.preventDefault();search.focus()}
      if(e.key.toLowerCase()==='r')$('reset').click()
    }
  })
  sync()
  transform.seek(100)
}
init().catch(err=>{
  console.error(err)
  $('loading').textContent=location.protocol==='file:'
    ?'Start a local web server in the public folder and open its HTTP address to load the data.'
    :'The atlas could not load. Check that your browser supports WebGL 2 and that data.json is available. You can still open the Guide.'
  for(const example of all('.example'))example.disabled=true
})
