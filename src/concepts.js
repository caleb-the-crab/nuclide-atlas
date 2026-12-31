import {isTransition,assigned,isotopeTotal} from './decay.js'
import {branchShare} from './quantities.js'
import {reference} from './lessons/format.js'

// A concept describes a record in the loaded network. The inspector may be
// showing either endpoint, but the edge always carries the physical direction.
const name=n=>n.e.name.toLowerCase()+'-'+n.a+(n.suffix||'')
const complete=n=>n?.e?.name&&Number.isInteger(n.z)&&n.z>0&&Number.isInteger(n.n)&&n.n>=0&&n.a===n.z+n.n
const count=(value,particle)=>`${value} ${particle}${value===1?'':'s'}`
const composition=n=>`${count(n.z,'proton')} and ${count(n.n,'neutron')}`

// The particle change can be known even when the share or energy level isn't.
// Only a state-specific assignment can identify an isomer as the daughter.
function matchesChange(edge,mode,dz,dn){
  const {node,child,op,note,p}=edge
  if(edge.mode!==mode||!isTransition(edge)||!complete(node)||!complete(child)||
    child.z-node.z!==dz||child.n-node.n!==dn||(op&&op!=='≈'))return false
  if(assigned.includes(note))return true
  if(child.m)return false
  if(!note)return true
  if(note==='capture')return mode==='2B+'
  if(note==='breakup')return mode==='B+p'&&p!=null
  if(mode!=='B-'&&mode!=='B+')return false
  return note==='residual'?p!=null:note.startsWith('inclusive ')&&p==null
}

function qualification(edge){
  const {node,p,op,note,mode,inferred,source}=edge
  const notes=[]
  if(node.stable)notes.push('The Atlas classifies this parent as stable. The percentage describes the reported decay path. It gives no decay rate.')
  if(note==='residual'||note?.startsWith('inclusive ')){
    const process=node.out.some(e=>e.mode===mode+'SF')?'fission':'delayed particle emission'
    notes.push(note==='residual'?`This estimate excludes decays followed by ${process}.`:
      `The total includes decays followed by ${process}. The share for this daughter alone is unknown.`)
  }
  else if(p==null)notes.push('This decay has been reported, but its share of decays is unknown.')
  else if(note==='breakup')notes.push('This share excludes the rarer decays in which the whole nucleus breaks up.')
  else if(op==='≈'&&!inferred)notes.push('The percentage for this branch is an estimate.')
  else if(p===100&&node.out?.length>1)notes.push('The percentage rounds to 100%. Other branches are also listed.')
  if(inferred&&(p!=null||note))notes.push('This decay has been observed, but its share wasn’t measured directly. NUBASE2026 inferred the total by making the main branches add up to 100%.')
  if(mode==='IT'&&op==='≈'&&p===100&&node.out?.length>1)notes.push('Other branches are possible even though this one is shown as ≈100%.')
  if(note==='cascade')notes.push('The arrow includes rapid changes in energy that lead to the state shown.')
  else if(note==='endf')notes.push('The Atlas uses ENDF/B-VIII.0 to identify the daughter state shown here.')
  else if(note==='nubase')notes.push('NUBASE2026 gives a separate share for the daughter state shown here.')
  else if(isotopeTotal(edge))notes.push('The arrow represents the isotope total. Following the ground cube continues one route. We don’t know which state the decay populated.')
  if(source?.conditional)notes.push('This calculation leaves out unobserved delayed modes. If any occur, fewer decays may end here.')
  if(mode==='B-p'&&node.label==='Be-11')notes.push('Experiments disagree about this branch. The Atlas uses the share listed in NUBASE2026. A later study reported an upper limit below that value.')
  return notes.length?`<p class="qualification">${notes.join(' ')}</p>`:''
}

const alpha={
  mode:'A',title:'Alpha decay',lesson:'alpha-decay',
  matches(edge){
    return matchesChange(edge,this.mode,-2,-2)
  },
  explain(edge){
    const {node,child}=edge
    return `<p>In alpha decay a nucleus releases two protons and two neutrons together. This <strong>alpha particle</strong> is itself the nucleus of a helium-4 atom.</p>
      <p>When <strong>${name(node)}</strong> decays this way, it loses two of its ${node.z} protons and two of its ${node.n} neutrons.</p>
      <p>That leaves <strong>${name(child)}</strong> with ${composition(child)}. The mass number falls from ${node.a} to ${child.a}.</p>
      <p>On the Segrè chart, two fewer protons take you two places down and two fewer neutrons take you two places to the left.</p>
      ${qualification(edge)}`
  }
}

function beta({mode,title,change,what,detail}){
  const move=change===1?'one place up and one to the left':'one place down and one to the right'
  return {
    mode,title,change,what,lesson:'beta-decay',
    matches(edge){
      return matchesChange(edge,mode,change,-change)
    },
    explain(edge){
      const {node,child}=edge
      return `<p>${what(`<strong>${name(node)}</strong>`)}</p>
        <p>On the Segrè chart, move ${move}. That takes you to <strong>${name(child)}</strong> with ${composition(child)}. The mass number stays at ${node.a}.</p>
        ${detail?`<p>${detail(edge)}</p>`:''}
        ${qualification(edge)}`
    }
  }
}

const betaMinus=beta({
  mode:'B-',title:'Beta minus decay',change:1,
  what:parent=>`A neutron in ${parent} becomes a proton. An electron and an electron antineutrino leave the nucleus.`
})
const positronEmission=beta({
  mode:'e+',title:'Positron emission',change:-1,
  what:parent=>`A proton in ${parent} becomes a neutron. A positron and an electron neutrino leave the nucleus. The positron has the same mass as an electron but a positive charge.`
})
const electronCapture=beta({
  mode:'EC',title:'Electron capture',change:-1,
  what:parent=>`A proton in ${parent} captures an atomic electron and becomes a neutron. An electron neutrino leaves the nucleus.`
})
// The source's B+ is the total for both routes. Its e+ is the positron branch alone.
const captureOrPositron=beta({
  mode:'B+',title:'Electron capture or positron emission',change:-1,
  what:parent=>`In ${parent}, a proton becomes a neutron. The nucleus either captures an atomic electron (EC) or emits a positron (β+). Both processes release an electron neutrino.`,
  detail(edge){
    const total=edge.p==null?'The Atlas groups these routes together':`The ${branchShare(edge)} shown here is the combined share for both routes`
    return `${total}. This entry doesn’t tell us how many decays emit a positron.`
  }
})

const isomericTransition={
  mode:'IT',title:'Isomeric transition',lesson:'isomeric-transition',
  matches(edge){
    const {node,child,q,note}=edge
    if(!matchesChange(edge,this.mode,0,0))return false
    // Only the first isomer has an implicit ground-state destination.
    return Number.isInteger(node.m)&&Number.isInteger(child.m)&&node.m>child.m&&child.m>=0&&
      (node.m===1||assigned.includes(note))&&
      Number.isFinite(node.excitation)&&Number.isFinite(child.excitation)&&node.excitation>child.excitation&&
      (q==null||q>0&&Math.abs(node.excitation-child.excitation-q)<1e-6)
  },
  explain(edge){
    const {node,child,q}=edge
    const destination=child.m?'another excited state':'the ground state'
    const drop=q==null?'The Atlas has no reliable value for the energy drop.':
      `The total energy drop along this arrow is <strong>${q} keV</strong>.`
    return `<p>In an <strong>isomeric transition (IT)</strong>, a long-lived excited nucleus releases energy. Here <strong>${name(node)}</strong> reaches ${destination}, <strong>${name(child)}</strong>.</p>
      <p>Both states have ${composition(node)}. The mass number stays at ${node.a}. On the Segrè chart the arrow stays within one stack because both particle counts stay the same.</p>
      <p>${drop} One arrow can include several steps. At each step the nucleus can emit a gamma ray or transfer energy directly to one of the atom’s electrons, ejecting it by <strong>internal conversion</strong>.</p>
      ${qualification(edge)}`
  }
}

// Two photons link the same pair of states as the ordinary transition.
const twoPhoton={
  ...isomericTransition,mode:'2G',title:'Two-photon emission',
  explain(edge){
    const {node,child,q}=edge
    const total=q==null?'the same total energy':`<strong>${q} keV</strong>`
    return `<p>In <strong>two-photon emission (2γ)</strong>, a nucleus releases its energy as two gamma rays at once. Here <strong>${name(node)}</strong> reaches <strong>${name(child)}</strong> in a single step.</p>
      <p>The two photons share almost all of the energy drop of ${total}. One can take more and the other less. The recoiling nucleus can take a little energy too.</p>
      <p>Both states have ${composition(node)}. The mass number stays at ${node.a}, so the arrow stays within one stack on the Segrè chart. The <strong>IT</strong> arrow beside it joins the same two states. That route usually sends out a single gamma ray or ejects one of the atom’s electrons.</p>
      ${qualification(edge)}
      <p>${reference('https://www.nature.com/articles/s41467-020-16787-4','Two photons from barium-137m · Nature Communications')}</p>`
  }
}

function emission(mode,title,dz,dn){
  const amount=-(dz+dn)
  const move=dz?count(amount,'row')+' down':count(amount,'column')+' left'
  const emitted=count(amount,dz?'proton':'neutron')
  return {
    mode,title,lesson:'proton-neutron-emission',
    matches(edge){
      return matchesChange(edge,mode,dz,dn)
    },
    explain(edge){
      const {node,child}=edge
      const unchanged=dz?'The neutron count stays at '+node.n:
        'The proton count stays at '+node.z+', so the daughter is another isotope of the same element'
      return `<p>In <strong>${title.toLowerCase()} (${mode})</strong>, the nucleus releases ${emitted}. Here <strong>${name(node)}</strong> starts with ${composition(node)}.</p>
        <p>That leaves <strong>${name(child)}</strong> with ${composition(child)}. ${unchanged}. The mass number falls from ${node.a} to ${child.a}.</p>
        <p>On the Segrè chart, move ${move}.${amount>1?' The label counts all the particles emitted along this arrow. It doesn’t tell us whether they left at the same time.':''}</p>
        ${qualification(edge)}`
    }
  }
}

// Count the beta change once, then subtract the contents of the emitted
// particles. The two steps needn't have separately mapped states.
function delayed(mode,title,protons,neutrons,particles,multiple=false){
  const first=mode.startsWith('B-')?betaMinus:captureOrPositron
  const dz=first.change-protons,dn=-first.change-neutrons
  const column=`${count(Math.abs(dn),'column')} ${dn>0?'right':'left'}`
  const move=dz===0?`move ${column} in the same row`:
    `move ${count(Math.abs(dz),'row')} ${dz>0?'up':'down'} and ${column}`
  const beta=first===betaMinus?'β−':'EC/β+'
  const symbol=mode.slice(2).replace('A','α')
  const grouped=first===captureOrPositron?' This label doesn’t tell us how often a positron comes out.':''
  const sequence=multiple?' The label alone can’t tell us whether the particles left together.':''
  return {
    mode,title,lesson:'beta-delayed-particle-emission',
    matches(edge){
      return matchesChange(edge,mode,dz,dn)
    },
    explain(edge){
      const {node,child}=edge
      const after={z:node.z+first.change,n:node.n-first.change}
      const pair=symbol==='α'&&child.label==='He-4'?' The remaining helium-4 nucleus is itself an alpha particle.':''
      return `<p><strong>Read ${beta} first.</strong> ${first.what(`<strong>${name(node)}</strong>`)}${grouped} After this change we count ${composition(after)}, still ${node.a} in all.</p>
        <p><strong>Now read ${symbol}.</strong> There’s enough energy after the beta step to release ${particles}. That leaves <strong>${name(child)}</strong> with ${composition(child)}.${pair}${sequence}</p>
        <p>The mass number falls from ${node.a} to ${child.a}.${dz===0?' The proton count returns to its starting value, so the element stays the same.':''} On the Segrè chart, ${move}.</p>
        <p>The delay comes from waiting for the parent to undergo beta decay. Particle emission can follow almost immediately.</p>
        ${qualification(edge)}`
    }
  }
}

const doubleBeta={
  mode:'2B-',title:'Double-beta decay',
  matches(edge){
    return matchesChange(edge,this.mode,2,-2)
  },
  explain(edge){
    const {node,child}=edge
    return `<p>In <strong>double-beta decay (2β−)</strong>, two neutrons in <strong>${name(node)}</strong> turn into two protons in a single decay. In the ordinary form, two electrons and two electron antineutrinos leave the nucleus.</p>
      <p>That gives <strong>${name(child)}</strong> with ${composition(child)}. The mass number stays at ${node.a}.</p>
      <p>On the Segrè chart, move two rows up and two columns left. The arrow crosses the intervening row in one step.</p>
      ${qualification(edge)}
      <p>${reference('https://neutrinos.fnal.gov/sources/beta-decay/','Neutrinos from beta decay · Fermilab')}</p>`
  }
}

// NUBASE groups several processes as 2B+. The importer admits only the paths
// whose half-life notes identify double capture.
const doubleCapture={
  mode:'2B+',title:'Double electron capture',
  matches(edge){
    return edge.note==='capture'&&matchesChange(edge,this.mode,-2,2)
  },
  explain(edge){
    const {node,child}=edge
    return `<p>In <strong>double electron capture (2EC)</strong>, two protons in <strong>${name(node)}</strong> each capture an atomic electron and become neutrons in a single decay. In the ordinary form, two electron neutrinos leave the nucleus.</p>
      <p>That gives <strong>${name(child)}</strong> with ${composition(child)}. The mass number stays at ${node.a}.</p>
      <p>On the Segrè chart, move two rows down and two columns right. The arrow crosses the intervening row in one step. Double-beta decay (2β−) goes the opposite way.</p>
      <p>This is one of the slowest processes ever measured. The ${node.label} half-life for double capture is measured in sextillions of years. One sextillion years is one zettayear (Zyr). The universe is only about 13.8 billion years old.</p>
      ${qualification(edge)}
      <p>${reference('https://www.nature.com/articles/s41586-019-1124-4','Watching xenon-124 capture two electrons · Nature')}</p>`
  }
}

// Fission and combined cluster shares describe several possible outcomes.
// Only explain those specific entries without an assigned daughter.
function matchesProducts(edge,mode){
  return edge.mode===mode&&complete(edge.node)&&edge.child==null&&edge.q==null&&
    !edge.note&&(!edge.op||edge.op==='≈')
}

function fission(mode,title,first){
  const reading=first?
    reference('https://fys.kuleuven.be/iks/ns/beta-delayed-fission','Beta-delayed fission in thallium-180 · KU Leuven'):
    reference('https://www.nndc.bnl.gov/nudat3/guide/spontaneousfission.html','Why heavy nuclei can split · NuDat')
  return {
    mode,title,
    matches(edge){
      return matchesProducts(edge,mode)
    },
    explain(edge){
      const {node}=edge
      const parent=`<strong>${name(node)}</strong>`
      const start=first?
        `${first.what(parent)} That leaves an excited nucleus with ${composition({z:node.z+first.change,n:node.n-first.change})}. When this nucleus splits, we call the sequence <strong>beta-delayed fission</strong>.`:
        `In <strong>spontaneous fission (SF)</strong>, ${parent} splits on its own, usually into two lighter nuclei. Free neutrons can escape as well.`
      return `<p>${start}</p>
        <p>Different decays can produce different pairs of fragments. The Atlas lists this branch under ${node.label} without drawing an arrow to any one daughter.</p>
        ${qualification(edge)}
        <p>${reading}</p>`
    }
  }
}

// All the protons and neutrons leave in the emitted particles, so there is
// nothing left to draw an arrow to.
const breakup={
  mode:'B+3Ap',title:'Breakup into three alpha particles and a proton',lesson:'beta-delayed-particle-emission',
  matches(edge){
    return matchesProducts(edge,this.mode)&&edge.node.z===8&&edge.node.n===5
  },
  explain(edge){
    const {node}=edge
    return `<p><strong>Read EC/β+ first.</strong> ${captureOrPositron.what(`<strong>${name(node)}</strong>`)} After this change we count ${composition({z:node.z-1,n:node.n+1})}, still ${node.a} in all.</p>
      <p><strong>Now read 3αp.</strong> The excited nucleus breaks up into <strong>three alpha particles and a proton</strong>. Each alpha particle has two protons and two neutrons, so three of them account for six of each. The last proton brings the count to seven protons and six neutrons.</p>
      <p>Nothing else remains. The Atlas lists this branch under ${node.label} without drawing an arrow because there is no nucleus left at the other end.</p>
      ${qualification(edge)}
      <p>${reference('https://www.osti.gov/servlets/purl/2419412','Observing the breakup after oxygen-13 decay · OSTI (PDF)')}</p>`
  }
}

function cluster(mode,element,z){
  const [a,other]=mode.split('+').map(code=>parseInt(code,10))
  const n=a-z
  const reading=reference('https://www.nndc.bnl.gov/nudat3/guide/glossary.html#clusterdecay','Why cluster decay is rare · NuDat')
  return {
    mode,title:'Heavy cluster emission',
    matches(edge){
      return other?matchesProducts(edge,mode):matchesChange(edge,mode,-z,-n)
    },
    explain(edge){
      const {node,child}=edge
      const outcome=other?
        `<p>The <strong>+</strong> groups two possibilities. The cluster is either ${element}-${a} or ${element}-${other}. Both carry away ${z} protons, but one takes ${n} neutrons and the other ${other-z}.</p>
        <p>The percentage covers both possibilities. The remaining mass number could be ${node.a-a} or ${node.a-other}, so the Atlas draws no single arrow.</p>`:
        `<p>Here <strong>${mode}</strong> means one ${element}-${a} nucleus. Its ${composition({z,n})} leave together. That leaves <strong>${name(child)}</strong> with ${composition(child)}.</p>
        <p>The mass number falls from ${node.a} to ${child.a}. On the Segrè chart, move ${z} rows down and ${n} columns left.</p>`
      return `<p>In <strong>heavy cluster emission</strong>, <strong>${name(node)}</strong> releases a group of protons and neutrons bound together in a nucleus heavier than an alpha particle.</p>
        ${outcome}
        ${qualification(edge)}
        <p>${reading}</p>`
    }
  }
}

export const concepts={
  alpha,betaMinus,positronEmission,electronCapture,captureOrPositron,isomericTransition,twoPhoton,
  protonEmission:emission('p','Proton emission',-1,0),
  neutronEmission:emission('n','Neutron emission',0,-1),
  twoProtonEmission:emission('2p','Two-proton emission',-2,0),
  twoNeutronEmission:emission('2n','Two-neutron emission',0,-2),
  threeProtonEmission:emission('3p','Three-proton emission',-3,0),
  delayedNeutron:delayed('B-n','Beta-delayed neutron emission',0,1,'one neutron'),
  delayedTwoNeutrons:delayed('B-2n','Beta-delayed two-neutron emission',0,2,'two neutrons',true),
  delayedThreeNeutrons:delayed('B-3n','Beta-delayed three-neutron emission',0,3,'three neutrons',true),
  delayedFourNeutrons:delayed('B-4n','Beta-delayed four-neutron emission',0,4,'four neutrons',true),
  delayedProton:delayed('B+p','Beta-delayed proton emission',1,0,'one proton'),
  delayedTwoProtons:delayed('B+2p','Beta-delayed two-proton emission',2,0,'two protons',true),
  delayedThreeProtons:delayed('B+3p','Beta-delayed three-proton emission',3,0,'three protons',true),
  delayedAlphaMinus:delayed('B-A','Alpha emission after beta minus decay',2,2,'an alpha particle, two protons and two neutrons bound together'),
  delayedAlphaPlus:delayed('B+A','Alpha emission after electron capture or positron emission',2,2,'an alpha particle, two protons and two neutrons bound together'),
  delayedProtonAlpha:delayed('B+pA','Beta-delayed proton and alpha emission',3,2,'a proton and an alpha particle, a total of three protons and two neutrons',true),
  delayedProtonMinus:delayed('B-p','Proton emission after beta minus decay',1,0,'one proton'),
  delayedDeuteron:delayed('B-d','Beta-delayed deuteron emission',1,1,'a deuteron, one proton and one neutron bound together'),
  delayedTriton:delayed('B-t','Beta-delayed triton emission',1,2,'a triton, one proton and two neutrons bound together'),
  doubleBeta,doubleCapture,breakup,
  spontaneousFission:fission('SF','Spontaneous fission'),
  delayedFissionMinus:fission('B-SF','Fission after beta minus decay',betaMinus),
  delayedFissionPlus:fission('B+SF','Fission after electron capture or positron emission',captureOrPositron),
  carbon14:cluster('14C','carbon',6),
  oxygen20:cluster('20O','oxygen',8),
  fluorine23:cluster('23F','fluorine',9),
  neon20:cluster('20Ne','neon',10),
  neon22:cluster('22Ne','neon',10),
  neon24:cluster('24Ne','neon',10),
  neon25:cluster('25Ne','neon',10),
  neon24or26:cluster('24Ne+26Ne','neon',10),
  magnesium28:cluster('28Mg','magnesium',12),
  magnesium28or30:cluster('28Mg+30Mg','magnesium',12),
  silicon32:cluster('32Si','silicon',14),
  silicon34:cluster('34Si','silicon',14)
}
export function branchConcept(edge){
  return Object.keys(concepts).find(key=>concepts[key].mode===edge.mode&&concepts[key].matches(edge))
}
