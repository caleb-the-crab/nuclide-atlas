import {isTransition,isotopeTotal} from './decay.js'
import {ame,nubase,table,routeLine,escaped,ordering,compactLife,levelEnergy,branchDisclosure,decayLabel,
  conditionalNote,unresolved,unavailable,isBound,boundName} from './disclosures.js'
import {reference} from './lessons/format.js'
export {decayLabel} from './disclosures.js'
import {branchConcept,concepts} from './concepts.js'
import {branchShare,sourceShare,readableLife} from './quantities.js'
import {shareLinks} from './exploration.js'
export {readableLife} from './quantities.js'
import {closures} from './layout.js'
import {scaleValue} from './scales.js'

const energy=q=>q<1?+(1000*q).toPrecision(5)+' eV':q<1000?+q.toPrecision(5)+' keV':+(q/1000).toPrecision(5)+' MeV'
const spin=x=>(x.spin.includes('#')?'≈':'')+(x.spin.replaceAll('-','−').replaceAll('#','')||'—')
const shareText=e=>escaped(branchShare(e))

export function arrowTooltip(edge){
  const {node,child,mode,q,color,p}=edge
  const {labels}=branchDisclosure(edge)
  const which=mode.startsWith('B+')?'Q<sub>EC</sub>':'Q'
  const share=p==null?'Percentage unknown':shareText(edge)
  const why=[...labels]
  if(isotopeTotal(edge))why.push('Ground state used as a reference')
  if(edge.source?.conditional)why.push(conditionalNote)
  return `${node.label} <strong style="color:${color}">${decayLabel(mode)} →</strong> ${child.label}
    <br>${share}${q!=null?' · '+which+' '+energy(q):''}${why.length?'<small>'+why.join(' · ')+'</small>':''}`
}

const insights={
  'Ni-48':'The three reported percentages add to 115% (55 + 30 + 30). Each has a large uncertainty. Together the two delayed proton shares exceed the 45% beta total, so we cannot assign a separate share to beta decay without proton emission. The Atlas keeps the reported values.',
  'Cd-129':'All decays here start with beta decay (100%). Some also release a neutron. We know both routes occur, but the data give no split between In-129 and In-128.',
  'Tc-99m':'The nucleus usually sheds 142.68 keV in stages. A conversion electron takes energy in the first step. The familiar 140.5 keV gamma ray comes from the next step.',
  'Tc-99':'Compare the 211,500 years here with six hours in Tc-99m. Both states can reach Ru-99 by β− decay.',
  'Mo-99':'About 88 in 100 decays reach Tc-99m. Follow that branch, then IT, to see where the remaining excitation goes.',
  'Ta-180m':'A large change in spin, a change in parity and little energy to release make the return to 1+ extremely slow. No decay has been observed. Compare the 8.154-hour ground state.',
  'Ta-180':'Naturally occurring Ta-180 is in the 9− isomer. This 1+ ground state decays in hours.',
  'Hf-180m':'A rare β− branch links two isomers. The change from 8− to 9− leaves the daughter in the long-lived Ta-180m state.',
  'Hf-178m2':'Follow the main cascade from 16+ to the 8− isomer. The nucleus can wait years at the first level and seconds at the next.',
  'Al-26m':'The 0+ isomer can decay by a weak interaction before it makes the large spin change to the 5+ ground state.'
}

export function reportLink(label){
  const {permanent}=shareLinks('https://nuclideatlas.org/',{nucleus:label})
  const body=[label,permanent,'NUBASE2026 · AME2026','','Suspected error','','Proposed correction','','Supporting reference',''].join('\n')
  return 'https://github.com/caleb-the-crab/nuclide-atlas/issues/new?'+new URLSearchParams({title:'Review '+label,body})
}

const possibleSymbol=mode=>mode==='2B+'?'2β+':decayLabel(mode)
const possibleNames={A:'Alpha decay',EC:'Electron capture','B+':'Electron capture or positron emission',
  'B-':'Beta minus decay','2B+':'Double capture or related double-beta processes','2B-':'Double-beta decay',
  IT:'Isomeric transition',p:'Proton emission','2p':'Two-proton emission',n:'Neutron emission',
  '2n':'Two-neutron emission','3n':'Three-neutron emission','B+SF':'Beta-delayed fission','B-SF':'Beta-delayed fission'}
const possibleName=mode=>possibleNames[mode]||Object.values(concepts).find(c=>c.mode===mode)?.title
function possibilities(node,open){
  if(!node.possible)return ''
  const share=source=>source?.value!=null&&+source.value!==100
  const inferred=node.possible.some(([,s])=>share(s))
  const expanded=open??(!node.out.length&&!node.stable||node.possible.some(([,s])=>share(s)&&s.op!=='<'&&+s.value>=50))
  const entries=node.possible.map(([mode,source])=>{
    const name=possibleName(mode)
    const label=name&&name!==possibleSymbol(mode)?' · '+name:''
    const pct=share(source)?sourceShare(source,false).replace(/^(\d|\()/,'≈$1'):''
    const small=pct&&source.unc&&sourceShare(source)!==sourceShare(source,false)
    return `<li><span><strong>${possibleSymbol(mode)}</strong>${label}</span>
      ${pct?`<span class="share">${escaped(pct)} · inferred${source.systematic?' from trends':''}${isBound(source.op)?' · '+boundName(source.op).toLowerCase():''}</span>`:''}
      ${small?`<small>± ${source.unc} percentage points</small>`:''}${source?.page?`<small>${table(source.page)}</small>`:''}</li>`
  }).join('')
  return `<div class="secondary possibilities"><details data-section="possible" ${expanded?'open':''}>
    <summary>Possible decay modes <span>${node.possible.length}</span></summary>
    <div class="content"><p>NUBASE2026 reports no observation of ${node.possible.length===1?'this mode':'these modes'}. There is enough energy, but no arrow is drawn.</p>
    <ul>${entries}</ul>
    ${inferred?'<p>NUBASE2026 inferred this share by subtracting the other main routes from 100%. Even a large share gives no evidence of observation.</p>':''}
    </div></details></div>`
}

const icon=(id,title,name)=>`<button id="${id}" title="${title}" aria-label="${title}"><i data-icon="${name}"></i></button>`
const pair=(label,value)=>`<dt>${label}</dt><dd>${value}</dd>`

function branch(e,index,incoming,shared,disclosure){
  const {mode,child,node,q,note,color}=e
  const other=incoming?node:child
  const internal=mode==='IT'||mode==='2G'
  const products=mode.includes('SF')?'Multiple fission products':mode==='B+3Ap'?'Three alpha particles and a proton · No residual nucleus':
    /^\d+[A-Z][a-z]?\+\d/.test(mode)?'Combined share for two possible clusters':''
  const dest=other?.label||(mode==='B+3Ap'?'Breakup':products?'':internal?unresolved:'Daughter unavailable')
  const prob=shareText(e)
  const conditional=e.source?.conditional
  const {labels,plain,technical,citation}=disclosure
  const counts=internal?'Z and N unchanged':child?'Z '+node.z+' → '+child.z+' · N '+node.n+' → '+child.n:''
  let info=products
  if(q!=null){
    info=internal?'Energy drop '+q+' keV':'Energy release · Q '+energy(q)
    if(mode.startsWith('B+')){
      info='Energy release · Q<sub>EC</sub> '+energy(q)
      if(q>1021.9979)info+='<br>Q<sub>β+</sub> '+energy(q-1021.9979)
    }
  }else if(child)info=unavailable
  const full=branchShare(e,true)
  if(full!==branchShare(e))info+='<br>With uncertainty · '+escaped(full)
  const concept=branchConcept(e)
  const title=concept?concepts[concept].title:''
  const arrow=routeLine(e)
  const symbol=`<span style="color:${color}">${decayLabel(mode)}</span>`
  const about=concept?`<button class="concept" data-concept="${concept}" data-parent="${node.id}" data-branch="${node.out.indexOf(e)}"
    aria-haspopup="dialog" title="Explain ${title.toLowerCase()}"
    aria-label="Explain ${title.toLowerCase()} · ${node.label}${child?' to '+child.label:''}">${symbol}<i data-icon="Info"></i></button>`:''
  const modeLabel=concept?'':symbol
  const route=incoming?`<strong>${dest}</strong><span>${arrow}${modeLabel}</span>`:
    `${modeLabel}<strong>${other?arrow:''}${dest}</strong>`
  const percentage=`<span class="share">${prob}${e.p==null?' %':''}${conditional&&!incoming?'<sup aria-hidden="true">*</sup>':''}</span>`
  const id=(incoming?'parent':'decay')+index
  const label=[incoming?dest+' via '+decayLabel(mode):decayLabel(mode)+' '+dest,prob+(e.p==null?' percentage':''),
    ...labels,conditional&&conditionalNote].filter(Boolean).join(' · ')
  const wide=prob.length>14||prob.length+decayLabel(mode).length+dest.length>23
  const visible=labels.filter(s=>!shared.includes(s))
  if(conditional)visible.push((incoming?'':'* ')+conditionalNote)
  const heading=title||possibleName(mode)
  return `<div class="branch${wide?' wideShare':''}">
    ${incoming?'':about}
    ${other?`<button class="edge" data-id="${other.id}" aria-label="${incoming?'View parent':isBound(e.op)?'View daughter':'Follow'} ${label}">${route}</button>`:`<div class="edge">${route}</div>`}
    ${incoming?about:''}${percentage}
    <button class="expand" aria-expanded="false" aria-controls="${id}" aria-label="Branch details · ${label}" title="Branch details"><i data-icon="ChevronDown"></i></button>
    ${visible.length?`<small class="branchLabel">${visible.join(' · ')}</small>`:''}
    <div id="${id}" hidden>
      ${heading?`<strong>${heading}</strong>`:''}
      <div class="numbers">${[counts,info].filter(Boolean).join('<br>')}</div>
      ${plain.map(t=>'<p>'+t+'</p>').join('')}
      <details class="evidence"><summary>Sources and method</summary>
        <p>${citation} · ${note==='capture'?'Decay identification':'Decay mode'+(e.p==null&&!e.source?.value?'':isBound(e.op)?' and percentage limit':' and reported percentage')}</p>
        ${technical.map(t=>'<p>'+t+'</p>').join('')}
      </details>
    </div>
  </div>`
}

function branchList(edges,incoming=false){
  const shared=[]
  const disclosures=edges.map(branchDisclosure)
  if(edges.length>1&&!incoming){
    const groups=disclosures.map(d=>d.labels)
    for(const text of groups[0])if(groups.every(labels=>labels.includes(text)))shared.push(text)
  }
  const common=shared.length?`<p class="branchNote">All branches · ${shared.join(' · ')}</p>`:''
  return common+edges.map((e,i)=>branch(e,i,incoming,shared,disclosures[i])).join('')
}

function lifeValue(n,full=false){
  if(n.t==null)return 'Unavailable'
  if(n.stable)return compactLife(n)
  return escaped(readableLife(n.life,n.lifeDetail,full).replace('(est.)','(estimated)').replace('(est. uncertainty)','(estimated uncertainty)'))
}

function comparison(n){
  return `<p>g is the ground state. Energy above it is in kiloelectronvolts (keV). Jπ gives spin and parity. Parentheses mark tentative assignments, ≈ marks estimates and a dash means data are missing. Select a row for uncertainties.</p>
  <div class="levels">
    <div class="level"><span>State</span><span>keV</span><span title="Spin and parity">Jπ</span><span>Half-life</span></div>
    ${n.levels.map(x=>`<button class="level" data-id="${x.id}" aria-pressed="${x===n}">
      <strong>${x.suffix||'g'}</strong><span><span class="srOnly">Excitation </span>${levelEnergy(x)}${x.excitation!=null?'<span class="srOnly"> keV</span>':''}</span>
      <span><span class="srOnly">Spin and parity ${x.spin?'':'not listed'}</span>${spin(x)}</span><span>${x.t!=null&&!x.stable?'<span class="srOnly">Half-life </span>':''}${escaped(compactLife(x))}</span>
      ${ordering(x)?`<small>${ordering(x)}</small>`:''}</button>`).join('')}
  </div>`
}

function nuclearProperties(n){
  const {limit,channel}=n.lifeDetail||{}
  const {liveTime,estimatedTime,level,measuredSpin}=n.provenance
  const full=lifeValue(n,true)
  const values=[
    ...(n.totals||[]).map(([mode,s])=>pair(decayLabel(mode)+' total',escaped(sourceShare(s)))),
    full!==lifeValue(n)&&pair('Half-life with uncertainty',full),
    limit&&pair('Half-life '+boundName(limit[0]).toLowerCase(),escaped(readableLife(limit))),
    pair('Spin &amp; parity (Jπ)',n.spin?spin(n):'Not listed'),
    pair('Binding energy',n.binding==null?'Calculation unavailable':(n.bindingEstimated?'≈':'')+n.binding+' MeV/nucleon'),
    n.abundance==null&&pair('Natural abundance','Not listed')
  ].filter(Boolean).join('')
  const notes=[]
  if(n.totals)notes.push('These totals include delayed emission. Adding them to the branch list would count some decays twice.')
  if(n.stable)notes.push('NUBASE2026 gives no finite half-life. Stable is the adopted classification even when a slow decay is possible.')
  if(channel){
    notes.push(channel==='combined'?'The '+reference('https://pubmed.ncbi.nlm.nih.gov/37897780/','Majorana search')+' combines several decay channels. The lower limit applies to those channels together.':
      'The search for '+possibleName(channel).toLowerCase()+' sets a lower limit only for the process studied. Other routes can have different limits.')
    if(n.label==='Te-123')notes.push(reference('https://www.nndc.bnl.gov/ensnds/123/Te/adopted.pdf','ENSDF Te-123')+' describes how a search involving a specific electron shell constrains electron capture.')
  }
  if(estimatedTime)notes.push('NUBASE2026 estimates the half-life from trends in nearby nuclei.'+(limit?' The experimental limit is separate.':''))
  if(isBound(n.life[0])||n.t==null&&limit)notes.push('A limit tells us only that the half-life lies above or below a value. No precise time is given.')
  if(n.t==null&&!limit)notes.push('Neither the adopted evaluation nor the fallback dataset supplies a half-life here.')
  if(liveTime)notes.push('NUBASE2026 lacks a primary time. The Atlas uses the '+reference('https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html','IAEA LiveChart')+
    ' fallback for display and filtering (18 October 2023). '+(limit?'The NUBASE2026 limit is listed separately.':'')+
    ' Converted time in seconds · '+(isBound(n.life[0])?escaped(n.life[0]):'')+liveTime+(typeof n.lifeDetail==='string'?' ± '+n.lifeDetail:'')+'.')
  if(measuredSpin)notes.push('NUBASE2026 marks the spin assignment as directly measured.')
  if(n.spin.includes('#'))notes.push('≈ marks a spin or parity estimate from trends in nearby nuclei.')
  if(n.spin.includes('('))notes.push('Parentheses mark tentative spin or parity assignments.')
  if(n.m){
    if(n.flags.includes('#'))notes.push('NUBASE2026 estimates the excitation energy from nearby nuclei.')
    if(level?.[1].endsWith('#'))notes.push('The excitation uncertainty is itself an estimate.')
    if(n.excitation==null&&level)notes.push('NUBASE2026 excitation entry · '+level[0]+(level[1]?' ± '+level[1]:'')+' keV. A nonpositive central value cannot establish the energy above ground.')
    if(n.label==='Th-229m')notes.push('The source file truncates the excitation uncertainty to zero. The precision is limited.')
  }
  if(n.binding==null)notes.push('The Atlas cannot reliably adjust the binding energy for this state because the level energy or ordering is unresolved.')
  else notes.push((n.m?'The Atlas subtracts the NUBASE2026 excitation divided by the mass number from the AME2026 ground-state binding per nucleon.':'Binding per nucleon comes from AME2026, converted from keV to MeV.')+
    (n.bindingEstimated?' The result includes an estimated input.':''))
  if(n.abundance==null)notes.push('A missing abundance entry does not establish zero abundance.')
  return '<dl>'+values+'</dl>'+notes.map(t=>'<p>'+t+'</p>').join('')
}

export function recordMarkup(n,scheme,open=new Set(),possibleOpen){
  const group=(key,title,body)=>`<details data-section="${key}" ${open.has(key)?'open':''}>
    <summary>${title}</summary><div class="content">${body}</div></details>`
  const hasLevels=n.levels.length>1, insight=insights[n.label]
  const early=['Cd-129','Ni-48'].includes(n.label)
  const ground=n.levels[0]
  // Put likely routes first without ranking limits as measured probabilities.
  const priority=e=>isTransition(e)?e.p??-1:-2
  const outgoing=[...n.out].sort((a,b)=>priority(b)-priority(a))
  const parents=new Set(n.parents.map(e=>e.node)).size
  const closed=[closures.proton.includes(n.z)&&'Z = '+n.z,closures.neutron.includes(n.n)&&'N = '+n.n].filter(Boolean)
  const names={orbital:'Electron block',proton:'Proton shell',neutron:'Neutron shell',binding:'Binding energy',parity:'Even–odd',index:'Isomer index'}
  const tint=scaleValue(scheme,n)
  // An omitted superscript in the source means one electron.
  const config=n.e.config.replace(/(\d[spdf])(\d*)/g,(_,orbital,count)=>orbital+'<sup>'+(count||1)+'</sup>')
  const qualification=ordering(n)
  const {limit,channel}=n.lifeDetail||{}
  const limitLabel=channel==='combined'?'Combined search':channel==='A'?'Alpha search':channel==='EC'?'Capture search':channel?'Double-beta search':'NUBASE2026 limit'
  const sources=`<p>${nubase} · Stability, half-lives, levels, spin, abundance and decay modes. <a href="https://www.nndc.bnl.gov/nudat3/getdataset.jsp?nucleus=${n.a}${n.e.symbol.toUpperCase()}" target="_blank" rel="noopener">Explore NuDat</a></p>
    <p>${ame} · Atomic masses and binding energies.${n.out.length||parents?' Open a branch for the sources of its percentage and destination.':''}</p>
    ${n.t!=null&&!n.stable?`<p>Compact half-life · ${escaped(compactLife(n))}.${n.life.includes('yr')?' Filters use a 365.25-day year. NUBASE2026 defines a year as 365.2422 days.':''}</p>`:''}
    ${n.discoveryYear?`<p>${n.m?'Isomer':'Isotope'} discovery · ${n.discoveryYear} · <a href="https://people.frib.msu.edu/~chenj/isotope-discovery/${n.m?'isomers/':''}archived.html" target="_blank" rel="noopener">FRIB</a></p>`:''}
    ${n.provenance.liveTime?'<p>Half-life · IAEA LiveChart (2023) fallback</p>':''}
    ${n.abundance!=null?`<p>Natural abundance · ${reference('https://amdc.impcas.ac.cn/masstables/Ame2026/nubase_1.mas26','NUBASE2026 source entry')} <code>IS=${n.provenance.is??n.abundance}</code></p>`:''}
    ${n.label==='Te-123'?'<p>Research note · A <a href="https://arxiv.org/abs/2612.07411" target="_blank" rel="noopener">CUORE preprint</a> reports electron capture after the evaluation. The Atlas retains NUBASE2026.</p>':''}
    <p>± gives the reported uncertainty. Separate + and − values show unequal uncertainties. For branches these are percentage points. Uncertainties below 0.5% of the value appear in branch details or Nuclear properties. A missing uncertainty does not mean an exact value.</p>
    <p>≈ means approximate. Estimates use trends, calculated shares use arithmetic and inferred shares use the balance of the other routes. &lt; means less than an upper limit and &gt; means greater than a lower limit. # in a source entry marks an estimate.</p>
    <p>${reference('https://github.com/caleb-the-crab/nuclide-atlas/blob/main/docs/data.md#which-nuclei-appear','Selection rules and data methods')}</p>
    <p><a href="${reportLink(n.label).replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">Report a problem with this record<span class="srOnly"> (opens GitHub in a new tab)</span></a></p>
    <button class="help" id="dataHelp">About the data</button>`
  return `<div class="recordHead">
    <div class="tile" style="color:${tint.color}"><sup>${n.a}</sup>${n.e.symbol}</div>
    <div><h2 id="recordName" tabindex="-1">${n.e.name}-${n.a}${n.suffix}</h2><small class="${n.m?'isomer':''}">${n.m?'Metastable · '+n.suffix:'Ground state'}</small></div>
    ${icon('focus','Centre on '+n.label,'LocateFixed')}
    ${icon('minimise','Collapse details','ChevronDown')}
    ${icon('close','Close selection','X')}
  </div>
  <div id="recordBody">
    ${n.visible===false?'<p class="warning">Hidden by the current filters</p>':''}
    <dl class="highlights">
      ${pair(n.stable?'Stability':isBound(n.life[0])?'Half-life · '+boundName(n.life[0]).toLowerCase():'Half-life',`<b title="${n.life}">${lifeValue(n)}</b>`)}
      ${limit?pair(limitLabel+(channel?' limit':''),escaped(readableLife(limit))):''}
      ${n.m?pair(n.flags.includes('#')?'Excitation (estimate)':'Excitation',n.excitation==null?'Unresolved':levelEnergy(n)+(n.uncertainty?' ± '+n.uncertainty:'')+' keV')+pair(ground.stable?'Ground state':'Ground state half-life',lifeValue(ground)):''}
      ${n.abundance!=null?pair('Natural abundance',n.abundance+'%'):''}
    </dl>
    ${qualification?`<p class="warning">${qualification}</p>`:''}
    <dl class="composition" aria-label="Nuclear composition">
      ${pair('Protons · Z',n.z)}${pair('Neutrons · N',n.n)}${pair('Mass number · A',n.a)}
    </dl>
    <dl>
      ${tint.label?pair(names[scheme],`<span class="scaleValue"><i style="background:${tint.color}"></i>${tint.label}</span>`):''}
      ${closed.length?pair(closed.length===2?'Closed shells':'Closed shell',closed.join(' · ')):''}
    </dl>
    ${n.out.length?`<div class="decays"><div class="sectionTitle"><h3>${n.stable?'Reported decay':'Decay branches'}</h3>${icon('explainDecays','How to read decay arrows','CircleHelp')}</div>
      ${branchList(outgoing)}${early?`<p class="insight">${insight}</p>`:''}</div>`:n.stable?'':n.possible?'<p>Only unobserved modes are listed.</p>':'<p>No decay information available in this evaluation.</p>'}
    <p id="chainNote" class="branchNote" hidden>† At least one highlighted path uses the ground state as a reference.</p>
    ${possibilities(n,possibleOpen)}
    ${hasLevels?`<div class="switcher" role="group" aria-label="Nuclear states">
      <span>States</span>${n.levels.map(x=>`<button data-id="${x.id}" aria-pressed="${x===n}" aria-label="${x.label} · ${escaped(compactLife(x))}" title="${x.label} · ${escaped(compactLife(x))}">${x.suffix||(n.levels.length<5?'Ground':'g')}</button>`).join('')}
      ${icon('explainIsomers','How nuclear isomers work','CircleHelp')}</div>`:''}
    ${insight&&!early?`<p class="insight">${insight}</p>`:''}
    <div class="secondary">
    ${parents?group('parents','Parent states <span>'+parents+'</span>',branchList(n.parents,true)+
      (!n.out.length?'<button class="help" id="explainDecays">How to read decay arrows</button>':'')):''}
    ${hasLevels?group('levels','Compare states',comparison(n)):''}
    ${group('nuclear','Nuclear properties',nuclearProperties(n))}
    ${group('electrons','Electronic structure',`<dl>${pair('Period',n.e.period)}${scheme==='orbital'?'':pair('Electron block',n.e.block+'-block')}${pair('Neutral atom',config)}</dl><p>${reference('https://github.com/lmmentel/mendeleev-data','mendeleev-data')} supplies neutral atom configurations. Some heavy-element entries are predictions.</p>`)}
    ${group('sources','Data sources and notes',sources)}
    </div>
  </div>`
}
