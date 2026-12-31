import {isTransition} from './decay.js'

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
  if(note==='endf'||note==='cascade')return true
  if(child.m)return false
  if(!note)return true
  if(mode!=='B-'&&mode!=='B+')return false
  return note==='residual'?p!=null:note.startsWith('inclusive ')&&p==null
}

function qualification({node,child,p,op,note}){
  const notes=[]
  if(node.stable)notes.push('The Atlas classifies this parent as stable. The percentage describes the reported decay path. It gives no decay rate.')
  if(note==='residual')notes.push('This estimate excludes decays followed by delayed particle emission.')
  else if(note?.startsWith('inclusive '))notes.push('The total includes decays followed by delayed particle emission. The share for this daughter alone is unknown.')
  else if(p==null)notes.push('This decay has been reported, but its share of decays is unknown.')
  else if(op==='≈')notes.push('The percentage for this branch is an estimate.')
  else if(p===100&&node.out?.length>1)notes.push('The percentage rounds to 100%. Other branches are also listed.')
  if(note==='cascade')notes.push('The arrow includes rapid changes in energy that lead to the state shown.')
  else if(note==='endf')notes.push('The Atlas uses ENDF/B-VIII.0 to identify the daughter state shown here.')
  else if(child.levels?.length>1)notes.push('The arrow represents the isotope total. It does not tell us which energy level was reached first.')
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
    mode,title,lesson:'beta-decay',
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
  detail({p,op=''}){
    const total=p==null?'The Atlas groups these routes together':`The ${op}${p}% shown here is the combined share for both routes`
    return `${total}. This entry doesn’t tell us how many decays emit a positron.`
  }
})

export const concepts={alpha,betaMinus,positronEmission,electronCapture,captureOrPositron}
export function branchConcept(edge){
  return Object.keys(concepts).find(key=>concepts[key].mode===edge.mode&&concepts[key].matches(edge))
}
