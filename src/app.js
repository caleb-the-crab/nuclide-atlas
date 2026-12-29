import {createElement, BookOpen, Maximize, Search, Layers, Box, Waypoints, ListFilter,
  SlidersHorizontal, ChevronDown, RotateCcw, Plus, Minus, Scan, Play, Pause,
  ChartNoAxesColumn, Mouse, Orbit, X} from 'lucide'
import {createAtlas} from './scene.js'
import {meetsBranchCutoff,traceDecay} from './decay.js'
import {blocks,modes,createNetwork,findStates,matchesState,isomerColor,levelColors} from './nuclides.js'
import {closures,shells,viewAt} from './layout.js'
import {createTransform} from './transform.js'

const icons={BookOpen,Maximize,Search,Layers,Box,Waypoints,ListFilter,
  SlidersHorizontal,ChevronDown,RotateCcw,Plus,Minus,Scan,Play,Pause,ChartNoAxesColumn,Mouse,Orbit,X}
const $=id=>document.getElementById(id)
const all=s=>[...document.querySelectorAll(s)]
for(const el of all('[data-icon]')) el.replaceWith(createElement(icons[el.dataset.icon]))
const modeNames={'α':'Alpha decay','β−':'Beta minus decay','EC / β+':'Electron capture or positron emission',
  'β+':'Positron emission','EC':'Electron capture','IT':'Isomeric transition','Other':'Other modes, including particle emission'}
const line=m=>'<i class="line" style="color:'+modes[m]+'"></i>'
const str=n=>n.toLocaleString('en-US')
const compact=matchMedia('(max-width: 800px), (max-height: 490px)')
const portrait=matchMedia('(max-width: 530px) and (min-height: 720px) and (max-aspect-ratio: 2/3)')
const sections=all('#dock details')
function arrangeDock(){
  const pinned=portrait.matches&&$('inspect').hidden
  $('legend').classList.toggle('pinned',pinned)
  $('legend').open=!compact.matches||pinned
  $('layers').open=!compact.matches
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

async function init(){
  const res=await fetch('data.json?v=2')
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
  // Use the same 32-column coordinates as the electron view for the key.
  const keyTable=$('keyTable')
  const cells=elements.map(e=>{
    if(!e)return null
    const cell=document.createElement('i')
    cell.style.gridArea=e.period+' / '+e.col
    cell.style.backgroundColor=blocks[e.block]
    keyTable.append(cell)
    return cell
  })
  let marked
  function locate(n){
    const next=cells[n?.z]
    if(next===marked)return
    marked?.classList.remove('marked')
    next?.classList.add('marked')
    keyTable.dataset.label=n?n.z+' '+n.e.symbol:''
    marked=next
  }
  const atlas=createAtlas({nodes,edges,families,isotones,state,select,locate})
  $('loading').hidden=true
  $('blockKey').innerHTML=Object.entries(blocks).map(([k,c])=>'<span><i style="background:'+c+'"></i>'+k+'</span>').join('')
  $('levelKey').innerHTML=levelColors.map((color,i)=>'<span style="color:'+color+'">'+(i===0?'g':i===1?'m':'m'+i)+'</span>').join('')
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
  $('clear').onclick=()=>{clear();sync()}
  const range=el=>el.style.setProperty('--pct',(el.value-el.min)/(el.max-el.min)*100+'%')
  function sync(){
    for(const id of ['cubes','arrows','symbols','grid']) state[id]=$(id).checked
    for(const id of ['size','spacing','width','opacity']){
      state[id]=+$(id).value
      $(id).previousElementSibling.textContent=Math.round(state[id]*100)+'%'
      range($(id))
    }
    state.excess=$('depth').selectedIndex===1
    state.scheme=$('scheme').value
    $('only').setAttribute('aria-pressed',!state.cubes && state.arrows)
    $('blocks').hidden=!state.cubes||state.scheme!=='orbital'
    $('indices').hidden=!state.cubes||state.scheme!=='index'
    $('lifetime').hidden=!state.cubes
    const min=+$('from').value, max=+$('to').value, cutoff=+$('branch').value
    const limited=min>0||max<Infinity
    const filter=$('states').value
    const previousFilter=state.filter
    state.filter=filter
    state.groundOnly=filter==='ground'
    $('filterMark').hidden=!limited&&filter==='all'&&cutoff===0&&state.modes.size===Object.keys(modes).length
    $('brval').textContent=cutoff+'%'
    range($('branch'))
    if(cutoff!==state.cutoff){
      state.cutoff=cutoff
      if(state.selected)state.chain=traceDecay(state.selected,cutoff)
    }
    for(const node of nodes)node.visible=matchesState(node,filter)&&(!limited||(node.t!=null&&node.t>=min&&node.t<=max))
    for(const e of edges)e.visible=state.arrows&&e.node.visible&&!(state.groundOnly&&e.child.m)&&state.modes.has(e.kind)&&meetsBranchCutoff(e,cutoff)
    $('ncount').textContent=str(state.cubes?nodes.filter(n=>n.visible&&!n.m).length:0)
    $('mcount').textContent=str(state.cubes?nodes.filter(n=>n.visible&&n.m).length:0)
    $('isomerKey').hidden=!state.cubes||filter==='ground'
    all('#paths span').forEach((s,i)=>s.hidden=!state.modes.has(Object.keys(modes)[i]))
    $('paths').hidden=!state.arrows||!state.modes.size
    $('legend').hidden=$('lifetime').hidden&&$('paths').hidden
    if(state.selected)inspect(state.selected)
    if(previousFilter&&previousFilter!==filter)atlas.fold()
    else atlas.update()
  }
  all('#dock input, #appearance select, #states').forEach(input=>input.oninput=()=>{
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
    const label=view.neutron>.5?'Neutron labels':'Element labels'
    if($('labelType').textContent!==label)$('labelType').textContent=label
    state.view=view
    const hint=view.chart>.5?'Depth by isomer index':'Select outlined cubes'
    if($('isomerHint').textContent!==hint)$('isomerHint').textContent=hint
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
  function inspect(n){
    const display=m=>({'A':'α','B+':'EC / β+','e+':'β+','SF':'Spontaneous fission'}[m]||m.replace('B-','β−').replace('B+','EC/β+').replace('A','α'))
    const energy=q=>q<1?+(1000*q).toPrecision(5)+' eV':q<1000?+q.toPrecision(5)+' keV':+(q/1000).toPrecision(5)+' MeV'
    const spin=x=>(x.spin.includes('#')?'≈':'')+(x.spin.replaceAll('-','−').replaceAll('#','')||'—')
    const excitation=x=>x.excitation==null?'?':(x.flags.includes('#')?'≈':'')+x.excitation
    const hasLevels=n.levels.length>1
    const insight={
      'Tc-99m':'The nucleus usually sheds 142.68 keV in stages. A conversion electron takes energy in the first step. The familiar 140.5 keV gamma ray comes from the next step.',
      'Tc-99':'Compare the 211,100 years here with six hours in Tc-99m. Both states can reach Ru-99 by β− decay.',
      'Mo-99':'About 88 in 100 decays reach Tc-99m. Follow that branch, then IT, to see where the remaining excitation goes.',
      'Ta-180m':'A large change in spin, a change in parity and little energy to release make the return to 1+ extremely slow. No decay has been observed. Compare the 8.154-hour ground state.',
      'Ta-180':'Naturally occurring Ta-180 is in the 9− isomer. This 1+ ground state decays in hours.',
      'Hf-180m':'A rare β− branch links two isomers. The change from 8− to 9− leaves the daughter in the long-lived Ta-180m state.',
      'Hf-178m2':'Follow the main cascade from 16+ to the 8− isomer. The nucleus can wait years at the first level and seconds at the next.',
      'Al-26m':'The 0+ isomer can decay by a weak interaction before it makes the large spin change to the 5+ ground state.'
    }[n.label]
    function levelRow(x){
      return `<button class="level" data-id="${x.id}" aria-pressed="${x===n}" aria-label="${x.label} · ${x.life}">
        <strong>${x.suffix||'g'}</strong><span>${excitation(x)}</span><span>${spin(x)}</span><span>${x.stable&&x.m?'Obs. stable':x.life}</span></button>`
    }
    function edgeRow(e,incoming=false){
      const {mode,child,node,op,p,q,note,kind}=e
      const other=incoming?node:child, tag=other?'button':'div'
      const title=incoming?node.label+' via '+display(mode):display(mode)+(child?' → '+child.label:'')
      const prob=p==null?'Unknown':op.replace('<','&lt;')+p+'%'
      // Always read counts from parent to daughter, including incoming branches.
      const counts=mode==='IT'?'Z and N unchanged<br>':child?'Z '+node.z+' → '+child.z+' · N '+node.n+' → '+child.n+'<br>':''
      let info=mode.includes('SF')?'Multiple fission products':q==null?'Q unknown':'Q '+energy(q)
      if(mode==='IT')info=q==null?'Energy drop unknown':'Energy drop '+q+' keV'
      if(mode.startsWith('B+')&&q!=null){
        info='Q<sub>EC</sub> '+energy(q)
        if(q>1021.9979)info+=' · Q<sub>β+</sub> '+energy(q-1021.9979)
      }
      if(note==='unresolved')info='Total IT · final level unresolved'
      else if(note==='endf')info+='<br>State feeding · ENDF/B-VIII.0'
      else if(note==='cascade')info+='<br>Includes prompt cascades'
      else if(note)info+='<br>'+(note==='residual'?'Share excludes delayed branches':note.replace('inclusive ','Including delayed branches · '))
      if(mode!=='IT'&&child?.levels.length>1&&note!=='cascade'&&note!=='endf')info+='<br>Isotope total · state feeding unknown'
      if(op==='>'||op==='<')info+='<br>Limit on branch percentage'
      if(!child&&!mode.includes('SF')&&mode!=='IT')info+=' · daughter unavailable'
      return '<'+tag+' class="edge" data-id="'+(other?.id??'')+'">'+line(kind)+'<strong>'+title+'</strong><span>'+prob+'</span><small>'+counts+info+'</small></'+tag+'>'
    }
    // The source omits a superscript for subshells with one electron.
    const config=n.e.config.replace(/(\d[spdf])(\d*)/g,(_,orbital,count)=>orbital+'<sup>'+(count||1)+'</sup>')
    const closed=[closures.proton.includes(n.z)&&'Z = '+n.z,closures.neutron.includes(n.n)&&'N = '+n.n].filter(Boolean)
    $('inspect').innerHTML=`
      <button id="close" class="close" title="Close selection"></button>
      <div class="row"><div class="tile" style="color:${n.color}">${n.z}<strong>${n.e.symbol}</strong></div>
        <div><h2>${n.e.name}-${n.a}${n.suffix}</h2><small class="${n.m?'isomer':''}">${n.m?'Metastable · m'+n.m:'Ground state'}</small></div></div>
      ${hasLevels?`<div class="levels">
        <div class="level"><span>State</span><span>keV</span><span title="Spin and parity">Jπ</span><span>Half-life</span></div>
        ${[...n.levels].reverse().map(levelRow).join('')}
      </div><button class="help" id="explainIsomers">How nuclear isomers work</button>`:''}
      ${insight?`<p class="insight">${insight}</p>`:''}
      ${!n.visible?'<p>Hidden by the current filters</p>':''}
      ${n.flags.includes('*')?'<p>Ground state and isomer ordering is uncertain.</p>':''}
      ${n.flags.includes('&')?'<p>ENSDF and NUBASE order these states differently.</p>':''}
      <dl><dt>Half-life</dt><dd>${n.life}</dd>
        ${n.m?`<dt>Excitation</dt><dd>${n.excitation==null?'Unresolved':excitation(n)+(n.uncertainty?' ± '+n.uncertainty:'')+' keV'}</dd>`:''}
        ${n.spin?`<dt>Spin &amp; parity (Jπ)</dt><dd>${spin(n)}</dd>`:''}
        ${n.abundance?'<dt>Natural abundance</dt><dd>'+n.abundance+'%</dd>':''}</dl>
      <h3>Decay branches</h3>
      ${n.out.map(e=>edgeRow(e)).join('')||'<p>'+(n.stable?n.m?'No decay observed':'Classified as stable':'No branch listed in this dataset')+'</p>'}
      ${n.parents.length?'<h3>Parent states</h3>'+n.parents.map(e=>edgeRow(e,true)).join(''):''}
      ${n.out.length||n.parents.length?'<button class="help" id="explainDecays">How to read decay arrows</button>':''}
      <h3>${n.e.block}-block · Period ${n.e.period}</h3>
      <dl><dt>Protons (Z)</dt><dd>${n.z}</dd>
        <dt>Neutrons (N)</dt><dd>${n.n}</dd>
        <dt>Mass number (A)</dt><dd>${n.z} + ${n.n} = ${n.a}</dd>
        ${closed.length?'<dt title="Conventional proton or neutron shell closures">Magic numbers</dt><dd>'+closed.join(' · ')+'</dd>':''}
        <dt title="Electron configuration of the neutral atom">Electron config.</dt><dd>${config}</dd></dl>
      <p><small>${n.supplement?'IAEA LiveChart':'NUBASE2020'} · <a href="https://www.nndc.bnl.gov/nudat3/getdataset.jsp?nucleus=${n.a}${n.e.symbol.toUpperCase()}" target="_blank" rel="noopener">Explore NuDat</a>
        ${n.label==='Ta-180m'?' · <a href="https://pure.mpg.de/rest/items/item_3399470_1/component/file_3399471/content" target="_blank" rel="noopener">2022 excitation measurement</a>':''}</small></p>
      <button class="outline" id="focus">Centre on ${n.label}</button>`
    $('close').append(createElement(X))
    $('close').onclick=()=>select(null)
    if($('explainDecays'))$('explainDecays').onclick=()=>explain('decayGuide')
    if($('explainIsomers'))$('explainIsomers').onclick=()=>explain('isomerGuide')
    $('focus').onclick=()=>atlas.focus(n)
    all('button.edge,button.level').forEach(btn=>btn.onclick=()=>choose(nodes[btn.dataset.id]))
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
      inspect(n)
      $('inspect').scrollTop=0
    }
    atlas.update()
    if(n&&focus)atlas.focus(n)
    if(n&&!focus)atlas.unfocus()
    if(!n)atlas.unfocus()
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
    results.innerHTML=matches.map(n=>'<button><strong style="color:'+(n.m?isomerColor:n.color)+'">'+n.label+'</strong>'+n.e.name+'<small>'+n.life+'</small></button>').join('')||'<p>No matching nuclide</p>'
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
