import {createElement, BookOpen, Maximize, Search, Layers, Box, Waypoints, ListFilter,
  SlidersHorizontal, ChevronDown, RotateCcw, Plus, Minus, Scan, Play, Pause,
  Palette, LocateFixed, CircleHelp, Mouse, Orbit, X, Share2, Copy, Info, ChevronLeft, ChevronRight} from 'lucide'
import {createAtlas} from './scene.js'
import {meetsBranchCutoff,traceDecay} from './decay.js'
import {modes,createNetwork,searchStates,matchesState,matchesPopulation,activePreset} from './nuclides.js'
import {compactLife,levelEnergy,ordering,escaped} from './disclosures.js'
import {recordMarkup} from './inspect.js'
import {shells,viewAt} from './layout.js'
import {scaleValue} from './scales.js'
import {createScaleKey} from './legend.js'
import {createTransform} from './transform.js'
import {createExplorations,parseExploration,decayModes,layers,lifetimes,ranges} from './exploration.js'
import {setupShare} from './share.js'
import {setupLearning} from './learn-ui.js'

const icons={BookOpen,Maximize,Search,Layers,Box,Waypoints,ListFilter,
  SlidersHorizontal,ChevronDown,RotateCcw,Plus,Minus,Scan,Play,Pause,Palette,LocateFixed,CircleHelp,Mouse,Orbit,X,Share2,Copy,
  Info,ChevronLeft,ChevronRight}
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
const floating=()=>compact.matches||!!document.body.dataset.lesson
function arrangePresets(){
  const shortcuts=quick.matches&&!floating()
  const container=shortcuts?$('quick'):document.querySelector('#filters .group')
  container.prepend($('population'))
  $('filterTitle').textContent=shortcuts?'More filters':'Filters'
}
quick.addEventListener('change',arrangePresets)
const sections=all('#dock details')
function arrangeDock(){
  arrangePresets()
  $('dock').classList.toggle('floating',floating())
  const pinned=portrait.matches&&$('inspect').hidden&&!document.body.dataset.lesson
  $('legend').classList.toggle('pinned',pinned)
  $('legend').open=!floating()||pinned
  const keyContainer=floating()?document.querySelector('#legend .group'):$('dock')
  keyContainer.append($('encoding'))
  $('layers').open=false
  $('filters').open=$('appearance').open=false
}
compact.addEventListener('change',arrangeDock)
portrait.addEventListener('change',arrangeDock)
arrangeDock()

const dialog=$('guideDialog')
$('guide').onclick=()=>dialog.showModal()
dialog.querySelector('.close').onclick=()=>dialog.close()
function explain(id){
  const section=$(id)
  section.open=true
  dialog.showModal()
  section.querySelector('summary').focus()
  section.scrollIntoView({block:'start'})
}
$('isomerKey').onclick=()=>explain('isomerGuide')
$('chartKey').onclick=()=>explain('chartGuide')
$('scaleGuide').onclick=()=>explain('colourGuide')

async function init(){
  const initial=parseExploration(location.search)
  const res=await fetch('data.json?v=5')
  if(!res.ok)throw Error('Could not load data.json')
  const data=await res.json()
  const {elements}=data
  const {nodes,edges}=createNetwork(data)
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
  $('sizes').innerHTML=[3,5,7,9,12,15].map(n=>'<i style="width:'+n+'px;height:'+n+'px"></i>').join('')
  for(const k of Object.keys(modes)){
    const btn=document.createElement('button')
    btn.dataset.mode=k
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
  const minLife=()=>lifetimes[$('from').value]??0
  const maxLife=()=>lifetimes[$('to').value]??Infinity
  for(const id of ['from','to']){
    const keys=Object.keys(lifetimes)
    if(id==='from')keys.unshift('any')
    else keys.push('any')
    for(const key of keys){
      const label=key==='any'?'Any':key==='stable'?'Stable':key.replace('1','1 ').replace('us','µs')
      $(id).add(new Option(label,key))
    }
    $(id).onchange=()=>{
      if(minLife()>maxLife()) $(id==='from'?'to':'from').value=$(id).value
      sync()
    }
  }
  function setModes(enabled){
    state.modes=new Set(enabled)
    for(const b of all('#modes button'))b.setAttribute('aria-pressed',state.modes.has(b.dataset.mode))
  }
  function clear(){
    $('states').value='all'
    $('from').value=$('to').value='any'
    $('branch').value='0'
    setModes(Object.keys(modes))
  }
  const presets=all('#presets button')
  $('clear').onclick=()=>{clear();sync();presets[0].focus({preventScroll:true})}
  for(const button of presets)button.onclick=()=>{
    const preset=button.dataset.preset
    const reset=button.getAttribute('aria-pressed')==='true'
    clear()
    if(!reset){
      if(preset==='stable')$('from').value='stable'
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
  function sync(restoring=false){
    const previousCubes=state.cubes
    for(const id of layers)state[id]=$(id).checked
    for(const id of ['size','spacing','width','opacity']){
      state[id]=+$(id).value
      $(id).previousElementSibling.textContent=Math.round(state[id]*100)+'%'
      range($(id))
    }
    state.excess=$('depth').value==='excess'
    const scaleChanged=state.scheme!==$('scheme').value
    if(scaleChanged){
      state.scheme=$('scheme').value
      for(const n of nodes)n.tint=scaleValue(state.scheme,n)
      updateViewLabels()
    }
    $('only').setAttribute('aria-pressed',!state.cubes && state.arrows)
    $('lifetime').hidden=!state.cubes
    state.from=$('from').value
    state.to=$('to').value
    const min=minLife(),max=maxLife(),cutoff=+$('branch').value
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
    const presetNote=$('presetNote')
    const hint=filter==='abundance'?'Only recorded abundances. A missing entry does not imply zero.':
      min===Infinity?'Stable is the adopted classification. Slow decay may still be possible.':''
    presetNote.hidden=!hint
    if(presetNote.textContent!==hint)presetNote.textContent=hint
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
    if(restoring)return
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
    if(!floating())return
    for(const el of sections)if(!el.classList.contains('pinned'))el.open=false
  }
  for(const el of sections)el.ontoggle=()=>{
    if(!el.open)return
    if(!el.classList.contains('pinned')){
      for(const other of sections){
        if(el===other||other.classList.contains('pinned'))continue
        if(floating()||(innerHeight<870&&el.id!=='legend'&&other.id!=='legend'))other.open=false
      }
    }
    if(!floating()&&el.id!=='legend')el.scrollIntoView({block:'nearest'})
  }
  const slider=$('mix'), play=$('play')
  const layouts=all('#layouts button'), stops=all('#cycleStops button')
  let currentMode,playing=false
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const transform=createTransform(({mode,value,view,playing:running},restoring)=>{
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
    if(!restoring)atlas.fold()
  },()=>reduced.matches)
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
  const projections=all('#camMenu button')
  function showProjection(projection){
    $('camMenu').hidden=true
    for(const b of projections){
      const active=b.dataset.projection===projection
      b.classList.toggle('active',active)
      if(active)document.querySelector('#camera span').textContent=b.textContent
    }
  }
  for(const b of projections)b.onclick=()=>{
    showProjection(b.dataset.projection)
    atlas.camera(b.dataset.projection==='perspective')
  }
  const panel=$('inspect')
  // Keep reference sections open across selections, even when a record omits one.
  const openSections=new Set()
  panel.addEventListener('toggle',event=>{
    const {dataset,open}=event.target
    if(!dataset.section)return
    if(dataset.section==='possible'){
      // This disclosure opens according to each record's evidence.
      // Keep a keyboard toggle clear of the sticky record heading.
      if(event.target.firstElementChild===document.activeElement)
        document.activeElement.scrollIntoView({block:'nearest'})
      return
    }
    if(open){
      // Reveal newly opened parents, but don't scroll on a record refresh.
      if(dataset.section==='parents'&&!openSections.has('parents'))
        event.target.scrollIntoView({block:'nearest'})
      openSections.add(dataset.section)
    }else openSections.delete(dataset.section)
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
    const possibleOpen=newSelection?undefined:panel.querySelector('[data-section="possible"]')?.open
    panel.innerHTML=recordMarkup(n,state.cubes?state.scheme:'neutral',openSections,possibleOpen)
    for(const el of all('#inspect [data-icon]'))el.replaceWith(createElement(icons[el.dataset.icon]))
    setCollapsed(!!collapsed)
    $('minimise').setAttribute('aria-controls','recordBody')
  }
  panel.onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    if(button.dataset.concept){
      const {concept,parent,branch}=button.dataset
      learning.explain(concept,nodes[parent].out[branch])
    }else if(button.dataset.id){
      choose(nodes[button.dataset.id])
      if(e.detail===0)$('recordName').focus({preventScroll:true})
    }else if(button.classList.contains('expand')){
      const details=$(button.getAttribute('aria-controls'))
      details.hidden=!details.hidden
      button.setAttribute('aria-expanded',!details.hidden)
      if(!details.hidden){
        const row=button.closest('.branch')
        row.scrollIntoView({block:row.offsetHeight>panel.clientHeight-80?'start':'nearest'})
      }
    }else if(button.id==='minimise'){
      setCollapsed(!$('recordBody').hidden)
      atlas.panelChanged()
    }else if(button.id==='close')select(null)
    else if(button.id==='focus')atlas.focus(state.selected)
    else if(button.id==='explainDecays')explain('decayGuide')
    else if(button.id==='explainIsomers')explain('isomerGuide')
    else if(button.id==='dataHelp')explain('dataGuide')
  }
  // A collapsed phone inspector changes the area used to capture the camera.
  // Put it back before framing the return view, even after a lesson restart.
  let collapsedOnEntry=null
  function showSelection(n,independent=false){
    const studying=!!document.body.dataset.lesson
    if(studying)collapsedOnEntry??=!panel.hidden&&!!$('recordBody')?.hidden
    const switchingPanel=Boolean(n)!==Boolean(state.selected)
    state.selected=n
    state.chain=n?traceDecay(n,state.cutoff):null
    locate(n)
    $('inspect').hidden=!n
    $('tools').hidden=!!n
    learning.selection(n,independent)
    if(portrait.matches&&switchingPanel)arrangeDock()
    if(n){
      dismissDock()
      inspect(n,true)
      if(!studying&&collapsedOnEntry)setCollapsed(true)
      panel.scrollTop=0
    }
    if(!studying)collapsedOnEntry=null
  }
  function select(n,focus=false){
    showSelection(n,true)
    atlas.update()
    const obscured=n&&[panel,$('lesson')].some(el=>el.offsetWidth&&n.screen.x>=el.offsetLeft&&
      n.screen.x<=el.offsetLeft+el.offsetWidth&&n.screen.y>=el.offsetTop&&n.screen.y<=el.offsetTop+el.offsetHeight)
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
      if(n.t==null||n.t<minLife()||n.t>maxLife())$('from').value=$('to').value='any'
      sync()
    }
    if(!state.cubes&&!state.arrows){$('cubes').checked=true;sync()}
    select(n,true)
  }
  // Compare against the level properties in docs/data.md. This is a hint
  // in an ambiguous search only, never an alias for a permanent identifier.
  const familiar={'Ag-110m2':true,'Sc-44m3':true,'Kr-83m2':true,'Lu-177m3':true}
  function suggest(){
    const result=searchStates(search.value,nodes,families)
    matches=result.matches
    index=result.ambiguous?-1:0
    results.hidden=false
    const hint=result.ambiguous?'Numbering varies by reference. Choose by energy and half-life.':''
    $('searchHint').textContent=hint
    results.innerHTML=(hint?`<p>${hint}</p>`:'')+matches.map(n=>{
      const label=result.ambiguous&&n.m===1?n.label+'1':n.label
      const detail=result.ambiguous?(n.excitation==null?'Energy unresolved':levelEnergy(n)+' keV'+(n.flags.includes('#')?' (estimated)':'')):n.e.name
      const note=ordering(n)
      const alias=result.ambiguous&&familiar[n.label]?`<small>Often called ${n.levels[0].label}m</small>`:''
      return `<button><strong style="color:${n.tint.color}">${label}</strong>${detail}<small>${escaped(compactLife(n))}</small>${alias}${note?`<small>${note}</small>`:''}</button>`
    }).join('')||'<p>No matching nuclide</p>'
    results.scrollTop=0
    all('#results button').forEach((b,i)=>{b.classList.toggle('active',i===index);b.onclick=()=>choose(matches[i])})
  }
  search.onfocus=search.oninput=suggest
  $('searchbox').addEventListener('focusout',e=>{
    if(e.relatedTarget&&!$('searchbox').contains(e.relatedTarget))results.hidden=true
  })
  search.onkeydown=e=>{
    if(e.key==='Enter'&&matches[index]){choose(matches[index]);$('recordName').focus({preventScroll:true})}
    if(['ArrowDown','ArrowUp'].includes(e.key)&&matches.length){
      e.preventDefault()
      if(index<0&&e.key==='ArrowUp')index=0
      index=(index+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length
      all('#results button').forEach((b,i)=>b.classList.toggle('active',i===index))
      const active=results.querySelector('.active')
      active.scrollIntoView({block:'nearest'})
      $('searchHint').textContent=active.innerText
    }
  }
  all('.example').forEach(b=>b.onclick=()=>{dialog.close();choose(nodes.find(n=>n.label===b.textContent))})
  $('fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#dock'))dismissDock()
    if(!e.target.closest('#searchbox'))results.hidden=true
    if(!e.target.closest('#view'))$('camMenu').hidden=true
  })
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('#dock,dialog'))dismissDock()
  })
  document.addEventListener('keydown',e=>{
    if(dialog.open||$('shareDialog').open||$('learnDialog').open||e.ctrlKey||e.metaKey)return
    if(e.key==='Escape'){
      const menu=sections.find(el=>el.open&&!el.classList.contains('pinned'))
      if(!results.hidden){results.hidden=true;search.blur()}
      else if(!$('camMenu').hidden)$('camMenu').hidden=true
      else if(floating()&&menu){
        menu.querySelector('summary').focus()
        dismissDock()
      }else select(null)
    }else if(e.target!==search){
      if(e.key==='/'){e.preventDefault();search.focus()}
      if(e.key.toLowerCase()==='r')$('reset').click()
    }
  })
  const explorations=createExplorations(nodes,{
    read(){
      return {...transform.capture(),...atlas.capture(),nucleus:state.selected?.label,
        colour:state.scheme,states:state.filter,from:state.from,to:state.to,branch:state.cutoff,
        modes:Object.keys(decayModes).filter(key=>state.modes.has(decayModes[key])),
        layers:layers.filter(key=>state[key]),depth:state.excess?'excess':'count',
        size:state.size,spacing:state.spacing,width:state.width,opacity:state.opacity}
    },
    configure(view){
      for(const key of ['states','from','to','depth',...Object.keys(ranges)])$(key).value=view[key]
      for(const key of layers)$(key).checked=view.layers.includes(key)
      $('scheme').value=view.colour
      setModes(view.modes.map(key=>decayModes[key]))
      showProjection(view.projection)
      sync(true)
      transform.restore(view)
    },
    select:showSelection,
    frame:atlas.restore
  })
  const learning=setupLearning(explorations,atlas,arrangeDock)
  explorations.apply(initial)
  setupShare(explorations.capture)
  $('loading').hidden=true
}
init().catch(err=>{
  console.error(err)
  $('loading').textContent=location.protocol==='file:'
    ?'Start a local web server in the public folder and open its HTTP address to load the data.'
    :'The atlas could not load. Check that your browser supports WebGL 2 and that data.json is available. You can still open Help.'
  for(const example of all('.example'))example.disabled=true
})
