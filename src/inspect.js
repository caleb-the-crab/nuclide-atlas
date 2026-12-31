import {isTransition} from './decay.js'
import {assigned,branchConcept,concepts} from './concepts.js'
import {closures} from './layout.js'
import {scaleValue} from './scales.js'

export const decayLabel=m=>({'A':'α','B+':'EC / β+','e+':'β+','SF':'Spontaneous fission',
  '2B+':'2EC','2G':'2γ','B+3Ap':'β+3αp'}[m]||m.replace('B-','β−').replace('B+','EC/β+').replace('A','α'))
const energy=q=>q<1?+(1000*q).toPrecision(5)+' eV':q<1000?+q.toPrecision(5)+' keV':+(q/1000).toPrecision(5)+' MeV'
const spin=x=>(x.spin.includes('#')?'≈':'')+(x.spin.replaceAll('-','−').replaceAll('#','')||'—')
const excitation=x=>x.excitation==null?'?':(x.flags.includes('#')?'≈':'')+x.excitation

export function arrowTooltip({node,child,mode,q,color}){
  const label=mode.startsWith('B+')?'Q<sub>EC</sub>':'Q'
  const value=q==null?'unknown':energy(q)
  return `${node.label} <strong style="color:${color}">${decayLabel(mode)} →</strong> ${child.label} <span>[${label} ${value}]</span>`
}

const insights={
  'Ni-48':'The two delayed proton branches each have large uncertainties. Together with direct two-proton emission, the quoted central values add to 115%. A separate share for beta decay without particle emission cannot be determined.',
  'Tc-99m':'The nucleus usually sheds 142.68 keV in stages. A conversion electron takes energy in the first step. The familiar 140.5 keV gamma ray comes from the next step.',
  'Tc-99':'Compare the 211,500 years here with six hours in Tc-99m. Both states can reach Ru-99 by β− decay.',
  'Mo-99':'About 88 in 100 decays reach Tc-99m. Follow that branch, then IT, to see where the remaining excitation goes.',
  'Ta-180m':'A large change in spin, a change in parity and little energy to release make the return to 1+ extremely slow. No decay has been observed. Compare the 8.154-hour ground state.',
  'Ta-180':'Naturally occurring Ta-180 is in the 9− isomer. This 1+ ground state decays in hours.',
  'Hf-180m':'A rare β− branch links two isomers. The change from 8− to 9− leaves the daughter in the long-lived Ta-180m state.',
  'Hf-178m2':'Follow the main cascade from 16+ to the 8− isomer. The nucleus can wait years at the first level and seconds at the next.',
  'Al-26m':'The 0+ isomer can decay by a weak interaction before it makes the large spin change to the 5+ ground state.'
}

// Expand common units without rounding the source value or losing its qualifiers.
export function readableLife(life){
  const units={yr:'year',Myr:'million years',Gyr:'billion years',d:'day',h:'hour',min:'minute',s:'second'}
  return life.replace(/(\d+(?:\.\d+)?(?:e[+-]?\d+)?) (kyr|Myr|Gyr|yr|d|h|min|s)\b/,(match,value,unit)=>{
    if(unit==='kyr')return (Number(value)*1000).toLocaleString('en-US')+' years'
    const name=units[unit]
    return value+' '+name+(name.endsWith('s')||Number(value)===1?'':'s')
  })
}

const icon=(id,title,name)=>`<button id="${id}" title="${title}" aria-label="${title}"><i data-icon="${name}"></i></button>`
const pair=(label,value)=>`<dt>${label}</dt><dd>${value}</dd>`
const warnings=x=>[
  x.flags.includes('*')&&'Ground state and isomer ordering is uncertain.',
  x.flags.includes('&')&&'ENSDF and NUBASE order these states differently.'
].filter(Boolean).join(' ')

function branch(e,index,incoming=false){
  const {mode,child,node,op,p,q,note,color}=e
  const other=incoming?node:child
  const internal=mode==='IT'||mode==='2G'
  // These entries have several products or none, so they never have a daughter.
  const products=mode.includes('SF')?'Multiple fission products':mode==='B+3Ap'?'Three alpha particles and a proton · No residual nucleus':
    /^\d+[A-Z][a-z]?\+\d/.test(mode)?'Combined share for two possible clusters':''
  const dest=other?.label||(mode==='B+3Ap'?'Breakup':products?'':internal?'Level unresolved':'Daughter unavailable')
  const prob=p==null?'Unknown':op.replace('<','&lt;')+p+'%'
  // Always read counts from parent to daughter, including incoming branches.
  const counts=internal?'Z and N unchanged<br>':child?'Z '+node.z+' → '+child.z+' · N '+node.n+' → '+child.n+'<br>':''
  let info=products||(q==null?'Q unknown':'Q '+energy(q))
  if(internal)info=q==null?'Energy drop unknown':'Energy drop '+q+' keV'
  if(mode.startsWith('B+')&&q!=null){
    info='Q<sub>EC</sub> '+energy(q)
    if(q>1021.9979)info+=' · Q<sub>β+</sub> '+energy(q-1021.9979)
  }
  if(note==='unresolved')info='Total IT · final level unresolved'
  else if(note==='nubase')info+='<br>State feeding · NUBASE2026'
  else if(note==='endf')info+='<br>State feeding · ENDF/B-VIII.0'
  else if(note==='cascade')info+='<br>Includes prompt cascades'
  else if(note==='breakup')info+='<br>Excludes the three-alpha breakup counted in the proton total'
  else if(note==='residual')info+='<br>Share excludes delayed branches'
  else if(note.startsWith('inclusive '))info+='<br>'+note.replace('inclusive ','Including delayed branches · ')
  if(e.inferred)info+='<br>Observed mode · intensity inferred by NUBASE normalization'
  if(!internal&&child?.levels.length>1&&!assigned.includes(note))info+='<br>Isotope total · state feeding unknown'
  if(op==='>'||op==='<')info+='<br>Limit on branch percentage'
  if(!child&&!products&&!internal)info+=' · daughter unavailable'
  const arrow=`<i class="line" style="color:${color}"></i>`
  const symbol=`<span style="color:${color}">${decayLabel(mode)}</span>`
  const concept=branchConcept(e)
  const about=concept?`<button class="concept" data-concept="${concept}" data-parent="${node.id}" data-branch="${node.out.indexOf(e)}"
    aria-haspopup="dialog" title="Explain ${concepts[concept].title.toLowerCase()}"
    aria-label="Explain ${concepts[concept].title.toLowerCase()} · ${node.label}${child?' to '+child.label:''}">${symbol}<i data-icon="Info"></i></button>`:''
  const modeLabel=concept?'':symbol
  const route=incoming?`<strong>${dest}</strong><span>${arrow}${modeLabel}</span>`:
    `${modeLabel}<strong>${other?arrow:''}${dest}</strong>`
  const percentage='<span>'+prob+'</span>'
  const row=route+(incoming&&concept?'':percentage)
  const id=(incoming?'parent':'decay')+index
  const label=(incoming?dest+' via '+decayLabel(mode):decayLabel(mode)+' '+dest)+' · '+prob
  return `<div class="branch">
    ${incoming?'':about}
    ${other?`<button class="edge" data-id="${other.id}" aria-label="${incoming?'View parent':'Follow'} ${label}">${row}</button>`:`<div class="edge">${row}</div>`}
    ${incoming&&concept?about+percentage:''}
    <button class="expand" aria-expanded="false" aria-controls="${id}" aria-label="Branch details · ${label}" title="Branch details"><i data-icon="ChevronDown"></i></button>
    <div id="${id}" hidden>${counts}${info}</div>
  </div>`
}

function comparison(n){
  return `<div class="levels">
    <div class="level"><span>State</span><span>keV</span><span title="Spin and parity">Jπ</span><span>Half-life</span></div>
    ${n.levels.map(x=>`<button class="level" data-id="${x.id}" aria-pressed="${x===n}">
      <strong>${x.suffix||'g'}</strong><span>${excitation(x)}</span><span>${spin(x)}</span><span>${x.stable&&x.m?'Obs. stable':x.life}</span>
      ${warnings(x)?`<small>${warnings(x)}</small>`:''}</button>`).join('')}
  </div>`
}

export function recordMarkup(n,scheme,open=new Set()){
  const group=(key,title,body)=>`<details data-section="${key}" ${open.has(key)?'open':''}>
    <summary>${title}</summary><div class="content">${body}</div></details>`
  const hasLevels=n.levels.length>1, insight=insights[n.label]
  const ground=n.levels[0]
  // Put likely routes first without ranking limits as measured probabilities.
  const priority=e=>isTransition(e)?e.p??-1:-2
  const outgoing=[...n.out].sort((a,b)=>priority(b)-priority(a))
  const parents=new Set(n.parents.map(e=>e.node)).size
  const closed=[closures.proton.includes(n.z)&&'Z = '+n.z,closures.neutron.includes(n.n)&&'N = '+n.n].filter(Boolean)
  const names={orbital:'Electron block',proton:'Proton shell',neutron:'Neutron shell',binding:'Binding energy',parity:'Even–odd',index:'Isomer index'}
  const tint=scaleValue(scheme,n)
  const binding=scaleValue('binding',n)
  // An omitted superscript in the source means one electron.
  const config=n.e.config.replace(/(\d[spdf])(\d*)/g,(_,orbital,count)=>orbital+'<sup>'+(count||1)+'</sup>')
  const qualification=warnings(n)
  const lifetime=n.stable&&n.out.length?'Classified as stable':readableLife(n.life)
  const nuclear=[
    n.spin&&pair('Spin &amp; parity (Jπ)',spin(n)),
    scheme!=='binding'&&pair('Binding energy',binding.label)
  ].filter(Boolean).join('')
  const sources=`<p><a href="https://doi.org/10.1088/1674-1137/aebced" target="_blank" rel="noopener">NUBASE2026</a> · <a href="https://www.nndc.bnl.gov/nudat3/getdataset.jsp?nucleus=${n.a}${n.e.symbol.toUpperCase()}" target="_blank" rel="noopener">Explore NuDat</a></p>
    <p>Masses and binding · <a href="https://doi.org/10.1088/1674-1137/aebceb" target="_blank" rel="noopener">AME2026</a></p>
    ${n.discoveryYear?`<p>${n.m?'Isomer':'Isotope'} discovery · ${n.discoveryYear} · <a href="https://people.frib.msu.edu/~chenj/isotope-discovery/${n.m?'isomers/':''}archived.html" target="_blank" rel="noopener">FRIB</a></p>`:''}
    ${n.life.includes('(IAEA)')?'<p>Half-life · IAEA LiveChart (2023)</p>':''}
    ${n.abundance!=null?'<p>Natural abundance · NUBASE2026</p>':''}
    <p>≈ and (est.) mark estimates. Parentheses indicate tentative assignments. A dash or question mark indicates missing data.</p>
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
      ${pair(n.stable?'Stability':'Half-life',`<b title="${n.life}">${lifetime}</b>`)}
      ${n.m?pair('Excitation',n.excitation==null?'Unresolved':excitation(n)+(n.uncertainty?' ± '+n.uncertainty:'')+' keV')+pair('Ground state half-life',readableLife(ground.life)):''}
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
      ${outgoing.map((e,i)=>branch(e,i)).join('')}</div>`:n.stable?'':'<p>No branch listed in this dataset</p>'}
    ${hasLevels?`<div class="switcher" role="group" aria-label="Nuclear states">
      <span>States</span>${n.levels.map(x=>`<button data-id="${x.id}" aria-pressed="${x===n}" aria-label="${x.label} · ${x.life}" title="${x.label} · ${x.life}">${x.suffix||(n.levels.length<5?'Ground':'g')}</button>`).join('')}
      ${icon('explainIsomers','How nuclear isomers work','CircleHelp')}</div>`:''}
    ${insight?`<p class="insight">${insight}</p>`:''}
    <div class="secondary">
    ${parents?group('parents','Parent states <span>'+parents+'</span>',n.parents.map((e,i)=>branch(e,i,true)).join('')+
      (!n.out.length?'<button class="help" id="explainDecays">How to read decay arrows</button>':'')):''}
    ${hasLevels?group('levels','Compare states',comparison(n)):''}
    ${nuclear?group('nuclear','Nuclear properties','<dl>'+nuclear+'</dl>'):''}
    ${group('electrons','Electronic structure',`<dl>${pair('Period',n.e.period)}${scheme==='orbital'?'':pair('Electron block',n.e.block+'-block')}${pair('Neutral atom',config)}</dl>`)}
    ${group('sources','Data sources and notes',sources)}
    </div>
  </div>`
}
