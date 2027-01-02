import {assigned,isotopeTotal,isTransition,dashed} from './decay.js'
import {branchShare,sourceShare} from './quantities.js'
import {reference} from './lessons/format.js'

export const decayLabel=m=>({'A':'α','B+':'EC / β+','e+':'β+','SF':'Spontaneous fission',
  '2B+':'2EC','2G':'2γ'}[m]||m.replace('B-','β−').replace('B+','EC/β+').replace('A','α'))
export const routeLine=edge=>isTransition(edge)?`<i class="line${dashed(edge)?' dashed':''}" style="color:${edge.color}"></i>`:''
export const escaped=value=>value.replaceAll('<','&lt;')
export const nubase=reference('https://doi.org/10.1088/1674-1137/aebced','NUBASE2026')
export const ame=reference('https://doi.org/10.1088/1674-1137/aebceb','AME2026')
export const table=page=>reference('https://amdc.impcas.ac.cn/masstables/Ame2026/Kondev_2026_Chinese_Phys._C_50_120001.pdf#page='+page,'Table I · p. '+page)
const methods=anchor=>reference('https://github.com/caleb-the-crab/nuclide-atlas/blob/main/docs/data.md#'+anchor,'Mapping rules and exceptions')
export const unknownState='Exact energy state unknown'
export const unresolved='Final energy state unknown'
export const unavailable='Energy release unavailable'
export const conditionalNote='Assumes unobserved routes contribute nothing.'
export const ordering=n=>[
  (n.flags.includes('*')||!n.m&&n.levels.some(x=>x.flags.includes('*')))&&'Scientists are unsure which state has the lowest energy.',
  n.flags.includes('&')&&'Two evaluations, ENSDF and NUBASE2026, reverse the order of these states.'
].filter(Boolean).join(' ')
export const compactLife=n=>n.stable&&!n.m?'Classified as stable':n.t==null?'Half-life unavailable':n.life.replace('(est.)','(estimated)')
export const levelEnergy=n=>n.excitation==null?'Unresolved':(n.flags.includes('#')?'≈':'')+(n.provenance?.level?.[0].replace('#','')||n.excitation)
export const isBound=op=>op==='<'||op==='>'
export const boundName=op=>op==='<'?'Upper limit':'Lower limit'

const schemes={
  'Mo-93':reference('https://doi.org/10.1038/s41598-021-99253-5','Direct Mo-93 measurement'),
  'Mo-99':reference('https://www-pub.iaea.org/MTCD/Publications/PDF/P1743_web.pdf#page=16','IAEA Mo-99 scheme'),
  'Cs-137':reference('https://www.lnhb.fr/nuclides/Cs-137_tables.pdf','DDEP Cs-137 evaluation'),
  'Ta-180m2':reference('https://www.nndc.bnl.gov/ensnds/180/Ta/adopted.pdf','ENSDF Ta-180 levels')+' · '+
    reference('https://doi.org/10.1103/PhysRevC.53.1205','15− isomer study')
}

function missingEnergy({node,child,mode}){
  const internal=mode==='IT'||mode==='2G'
  if(!internal){
    const grounds=[node,child].map(n=>n.levels[0])
    const estimates=grounds.filter(g=>g.provenance?.mass==='estimated')
    if(estimates.length)return 'The Atlas needs measured masses for this calculation. '+(estimates.length===2?
      'Both masses are estimates.':'The mass of '+estimates[0].label+' is an estimate.')
    if(grounds.some(g=>g.provenance?.mass==='missing'))return 'A required mass is missing from the mass table.'
  }
  if([node,child].some(n=>n.flags?.includes('*')||n.excitation==null))return 'The relative energies of the states are uncertain.'
  if([node,child].some(n=>n.flags?.includes('#')))return 'The calculation would need an estimated energy for an excited state.'
  return 'The available data do not establish a positive energy release for this path.'
}

function stateEvidence(edge,labels,plain,technical){
  const {node,child,mode,note,q,p,op}=edge
  if(note==='unresolved'){
    plain.push('In an isomeric transition (IT), the nucleus loses energy without changing its proton or neutron counts. '+
      (p==null?'The percentage is unknown.':'The '+(isBound(op)?'limit':'percentage')+' covers all such transitions together.')+
      ' The data do not identify a single lower state, so the Atlas draws no arrow.')
    technical.push('Total IT. The Atlas requires a resolved endpoint for higher isomers or uncertain level ordering.')
  }else if(isotopeTotal(edge)){
    labels.push(unknownState)
    const isotope=child.e.name.toLowerCase()+'-'+child.a
    const onward=isTransition(edge)&&child.out?.some(isTransition)
    const uses=[q!=null&&'calculate the energy release',onward&&'show one possible next step'].filter(Boolean)
    plain.push('This route leads to '+isotope+'. The data here do not tell us how often it forms in each energy state.'+
      ' The Atlas uses its lowest energy state (the ground state)'+(uses.length?' to '+uses.join(' and '):' as a reference')+'.')
    technical.push('The isotope total leaves daughter-state feeding unresolved. Direct ground-state population is not established.'+
      (q!=null?' Q uses the daughter ground state as a reference.':''))
    if(node.label==='Po-210'&&mode==='A')technical.push(reference('https://www.nndc.bnl.gov/ensnds/206/Pb/a_decay.pdf','ENSDF Pb-206')+
      ' reports 0.001233(21)% feeding to the 803.043(25) keV level within this total.')
  }else if(note==='cascade'){
    labels.push('May include several rapid steps')
    plain.push('The percentage counts decays that reach '+child.label+', including any rapid changes in energy along the way.'+(child.m?'':' It counts paths that bypass the listed isomer.'))
    technical.push('Cumulative feeding after prompt cascades. '+schemes[node.label]+(child.m?'.':'. This share is the remainder after removing the isomer branch.'))
  }else if(note==='endf'){
    labels.push('Calculated share by state')
    plain.push('The Atlas estimates how many decays reach '+child.label+' using the relative shares in ENDF/B-VIII.0. The nucleus may pass through other states first.')
    technical.push(reference('https://www.nndc.bnl.gov/endf-b8.0/download.html','ENDF/B-VIII.0')+
      ' identifies the destination. Its relative feeding fractions divide the NUBASE total. The Atlas requires a unique match by state type, excitation and half-life. It rejects a split if any endpoint fails.')
    technical.push('Matching tolerances are 0.5 keV or 0.5% for excitation, 15% for half-life and 10% for mode totals, with four documented revisions. These tolerances are separate from experimental uncertainties.')
    if(node.label==='Fe-60')technical.push(reference('https://www.nndc.bnl.gov/ensnds/60/Co/beta_decay.pdf','ENSDF Co-60')+
      ' confirms 100% feeding to the 58.603 keV isomer despite the older ENDF parent half-life. The Atlas uses 58.59 keV from NUBASE2026.')
  }else if(note==='nubase'){
    plain.push('NUBASE2026 gives a separate share for the state shown here, '+child.label+'.')
    technical.push('Explicit daughter-state feeding takes priority over library matches.')
  }else if(mode==='IT'&&child){
    if(isTransition(edge))plain.push('The arrow shows the return to the ground state. It can include several steps.')
    technical.push('For a first isomer with an unambiguous lower state the Atlas maps the net IT to ground.')
  }
  if(assigned.includes(note)||note==='unresolved'||isotopeTotal(edge))technical.push(methods('which-state-does-a-decay-reach'))
}

function shareEvidence(edge,labels,plain,technical){
  const {node,mode,p,note,source,op,inferred}=edge
  const inclusive=note.startsWith('inclusive ')
  const adjusted=note==='residual'||note==='breakup'
  const total=source?.value!=null?escaped(sourceShare(source)):'unknown'
  const delayed=node.out.filter(e=>e.mode.startsWith(mode)&&e.mode!==mode&&e.mode!=='B+3Ap')
  if(node.stable){
    labels.push('Share if decay occurs · No rate established')
    plain.push('NUBASE2026 classifies '+node.label+' as stable because it gives no finite half-life. The '+branchShare(edge)+' describes which route a decay would take. It gives no decay rate.')
    if(node.label==='Te-123')technical.push('The later '+reference('https://arxiv.org/abs/2612.07411','CUORE preprint')+' reports electron capture. The Atlas retains the adopted evaluation.')
  }
  if(isBound(op)){
    labels.push(boundName(op))
    plain.push('The percentage is '+(op==='<'?'below':'above')+' the stated limit. The exact share is unknown, so there is no arrow.')
  }
  if(inferred){
    labels.push(adjusted||inclusive?'Inferred total':'Observed · Inferred share')
    plain.push('This mode was observed. Its '+(adjusted||inclusive?'total ':'')+'share wasn’t measured directly. NUBASE2026 inferred it from the other main routes.')
    technical.push('Table I marks the mode =? (observed, intensity unknown). The machine-readable table assigns the balance of 100% by normalization.')
  }
  if(source?.systematic){
    labels.push('Estimated from trends')
    plain.push('NUBASE2026 estimated this percentage from patterns in nearby nuclei.')
  }
  if(note==='residual'||inclusive||source?.conditional){
    const process=delayed.some(e=>e.mode===mode+'SF')?'fission':'delayed particle emission'
    if(inclusive){
      const gaps=delayed.filter(e=>e.p==null||isBound(e.op)).map(e=>
        e.p==null?'The percentage for '+decayLabel(e.mode)+' is unknown.':
          'For '+decayLabel(e.mode)+' the source gives only '+(e.op==='<'?'an upper limit':'a lower limit')+' ('+escaped(branchShare(e,true))+').')
      if(source?.zero)gaps.push('The source says only that the '+decayLabel(source.zero[0])+' percentage exceeds zero.')
      if(source?.value==null)gaps.push('The total is unknown.')
      plain.push('The beta total'+(source?.value?' ('+total+')':'')+' includes decays followed by '+
        (process==='fission'?'fission':'the release of particles')+'. '+gaps.join(' ')+
        ' The share for this daughter alone is unknown.')
    }else if(delayed.length||source?.zero){
      if(!source?.conditional)labels.push('Calculated share')
      plain.push('The beta total counts decays even when '+(process==='fission'?'the nucleus then splits':'particles escape afterwards')+'. The Atlas subtracts those routes to find the share left here.')
    }
    technical.push('Including delayed branches · '+total)
    if(source?.zero)technical.push(decayLabel(source.zero[0])+' · '+escaped(sourceShare(source.zero[1])))
    if(!inclusive&&delayed.length)technical.push('Subtract '+delayed.map(e=>decayLabel(e.mode)+' '+escaped(sourceShare(e.source??{value:e.p}))).join(' and ')+'.')
    if(source?.conditional){
      const emitted={n:'one neutron','2n':'two neutrons','3n':'three neutrons',p:'one proton','2p':'two protons',A:'an alpha particle'}
      const omitted=node.possible.filter(([m])=>m!==mode&&m.startsWith(mode)).map(([m])=>{
        const suffix=m.slice(mode.length)
        return (suffix==='SF'?'fission':emitted[suffix]?'emission of '+emitted[suffix]:'delayed emission')+' ('+decayLabel(m)+')'
      })
      plain.push('The estimate assumes no '+omitted.join(' or ')+' after the beta step in '+node.label+'. There is no reported observation of '+(omitted.length===1?'this route. If it occurs':'these routes. If any occur')+', fewer decays may end here.')
      technical.push('The calculation assigns zero to unobserved delayed modes. This assumption does not rule them out.')
    }
  }else if(note==='breakup'){
    labels.push('Calculated share')
    plain.push('This share excludes the rarer decays in which the whole nucleus breaks up.')
    technical.push('Proton total '+total+' minus the three-alpha breakup share of '+sourceShare(node.out.find(e=>e.mode==='B+3Ap').source)+'.')
  }else if(assigned.includes(note)){
    technical.push('NUBASE mode total · '+total)
    if(source?.unc)technical.push('The uncertainty applies to the total across daughter states.')
  }else if(p==null&&note!=='unresolved'){
    plain.push('This decay has been reported, but its share of decays is unknown.')
  }else if(source?.op==='~'){
    plain.push('The source gives an approximate percentage.')
  }
  if(node.label==='Cd-129'&&mode==='B-n')plain.push('The 100% beta total also includes decays without neutron emission. The data give no split between the two routes.')
  if(node.label==='Ni-48')technical.push('The three central values add to 115%. The two delayed proton shares exceed the inclusive beta total of 45 ± 13%. No positive residual is available. '+table(40))
  if(adjusted)technical.push('The Atlas keeps input uncertainties separate because their correlations are unknown.')
  if((adjusted||note==='endf')&&!isBound(op)&&p!=null)technical.push('Filter value before display rounding · '+p+'%')
  if(note==='capture')technical.push('NUBASE2026 reports double capture in the half-life notes ('+table({'Kr-78':58,'Xe-124':95,'Ba-130':101}[node.label])+'). A partial half-life gives no branch percentage here.')
  if(p===100&&node.out.length>1&&!source?.conditional){
    const rare=node.out.some(e=>e!==edge&&e.p>0&&!isBound(e.op))
    labels.push(rare?'Rounded to 100%':'Other routes listed')
    plain.push(rare?'The source rounds to 100%. Rare alternatives are still listed. The Atlas keeps the reported percentages as given.':
      'A quoted '+branchShare(edge)+' does not rule out the other listed routes.')
  }
  if(node.label==='Be-11'&&mode==='B-p'){
    labels.push('Experiments disagree')
    plain.push('NUBASE2026 gives the share from the earlier report. A later search set an upper limit below that value.')
    technical.push(reference('https://arxiv.org/abs/1907.00114','Proton emission report')+' · 0.0013 ± 0.0003% adopted. '+
      reference('https://arxiv.org/abs/2407.09846','Later search')+' · upper limit about 0.00022%.')
  }
}

// The same physical edge supplies incoming and outgoing rows, concepts and tips.
export function branchDisclosure(edge){
  const {node,child,q,mode,source}=edge
  const labels=[],plain=[],technical=[]
  shareEvidence(edge,labels,plain,technical)
  stateEvidence(edge,labels,plain,technical)
  if(child&&q==null){
    labels.push(unavailable)
    plain.push(missingEnergy(edge)+' A decay can be observed even when its energy release is unavailable.')
    if(!['IT','2G'].includes(mode))technical.push(ame+' · The Atlas omits unavailable or estimated masses, uncertain excitation inputs and nonpositive energy differences.')
  }else if(!child&&['A','B+'].includes(mode)){
    labels.push(unavailable)
    plain.push('The daughter is missing from the Atlas, so there is no arrow.'+(node.levels[0].provenance?.mass==='estimated'?' The parent mass is estimated, which prevents a reliable energy calculation.':''))
  }else if(q!=null){
    const internal=mode==='IT'||mode==='2G'
    technical.push('Atlas calculation · '+q+' keV. '+(internal?'Difference between NUBASE2026 excitation energies.':
      ame+' atomic mass excess difference, less any emitted nuclear products (neutral atoms for charged nuclei).'+
      (node.m?' Add parent excitation.':'')+(child?.m?' Subtract daughter excitation.':'')+
      (node.m||child?.m?' Excitations from NUBASE2026.':'')))
    if(mode.startsWith('B+')||mode==='e+'||mode==='EC'&&node.provenance?.combinedCapture)
      technical.push('Positron emission requires 1,021.9979 keV more than electron capture (two electron rest energies).'+
        (mode==='EC'?' Only electron capture is energetically allowed here.':mode==='e+'?' The cost is already subtracted.':' The displayed path uses Q for electron capture.'))
  }
  const citation=nubase+(source?.page?' · '+table(source.page):'')
  return {labels,plain,technical,citation}
}
