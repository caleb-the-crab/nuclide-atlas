import {isTransition} from './decay.js'

// A concept describes a record in the loaded network. The inspector may be
// showing either endpoint, but the edge always carries the physical direction.
const name=n=>n.e.name.toLowerCase()+'-'+n.a+(n.suffix||'')
const complete=n=>n?.e?.name&&Number.isInteger(n.z)&&Number.isInteger(n.n)&&n.a===n.z+n.n

const alpha={
  mode:'A',title:'Alpha decay',lesson:'alpha-decay',
  matches(edge){
    const {node,child,mode,op,note}=edge
    return mode===this.mode&&isTransition(edge)&&(!op||op==='≈')&&(!note||note==='endf')&&
      complete(node)&&complete(child)&&node.z-child.z===2&&node.n-child.n===2
  },
  explain({node,child,p,op,note}){
    let caveat=''
    if(p==null)caveat='This decay has been reported, but its share of decays is unknown.'
    else if(op==='≈')caveat='The percentage for this branch is an estimate.'
    else if(p===100&&node.out?.length>1)caveat='The percentage rounds to 100%. Other branches are also listed.'
    if(note!=='endf'&&child.levels?.length>1)
      caveat+=' The arrow represents the isotope total. It does not tell us which energy level was reached first.'
    return `<p>In alpha decay a nucleus releases two protons and two neutrons together. This <strong>alpha particle</strong> is itself the nucleus of a helium-4 atom.</p>
      <p>When <strong>${name(node)}</strong> decays this way, it loses two of its ${node.z} protons and two of its ${node.n} neutrons.</p>
      <p>That leaves ${child.z} protons and ${child.n} neutrons. The proton count identifies the element, so we now have a different element altogether — <strong>${name(child)}</strong>.</p>
      <p>On the Segrè chart, two fewer protons take you two places down and two fewer neutrons take you two places to the left.</p>
      ${caveat?`<p class="qualification">${caveat.trim()}</p>`:''}`
  }
}

export const concepts={alpha}
export function branchConcept(edge){
  return Object.keys(concepts).find(key=>concepts[key].mode===edge.mode&&concepts[key].matches(edge))
}
