import {isTransition} from './decay.js'

export const blocks={s:'#ff8068',p:'#ffcf73',d:'#83bff1',f:'#90d3a8'}
export const isomerColor='#54e5cc'
export const levelColors=['#adaba5',isomerColor,'#75bdff','#c5a0ff','#ff91b4','#ff9764','#ffdf79']
export const modes={'α':'#ffd05b','β−':'#76caff','EC / β+':'#ee95b7','β+':'#ff795c','EC':'#bcadff',IT:isomerColor,Other:'#a5d78d'}
const group=m=>({A:'α','B-':'β−','B+':'EC / β+','e+':'β+',EC:'EC',IT:'IT','2G':'IT'}[m]||'Other')

export function createNetwork({elements,rows,properties={}}){
  const families=new Map()
  const nodes=rows.map(([z,n,t,life,abundance,discoveryYear,decays,m,spin,excitation,uncertainty,flags,binding,bindingEstimated,lifeDetail,possible,totals],id)=>{
    const e=elements[z],a=z+n,stable=t==='stable'
    const suffix=m===0?'':m===1?'m':'m'+m
    const key=z+','+n
    if(!families.has(key))families.set(key,[])
    const levels=families.get(key)
    const node={id,z,n,a,e,m,suffix,levels,spin,excitation,uncertainty,flags,binding,bindingEstimated,
      stable,t:stable?Infinity:t,life,lifeDetail,possible,totals,abundance,discoveryYear,decays,
      provenance:properties[id]??{},label:e.symbol+'-'+a+suffix,parents:[],out:[]}
    levels.push(node)
    return node
  })
  const edges=[]
  for(const node of nodes)for(const [mode,to,p,q,op,note,inferred,source] of node.decays){
    const child=nodes[to], kind=group(mode)
    const edge={node,child,mode,p,q,op,note,inferred,source,kind,color:modes[kind]}
    node.out.push(edge)
    if(isTransition(edge)){
      edges.push(edge)
      child.parents.push(edge)
    }
  }
  return {nodes,edges}
}

export function searchStates(input,nodes,representatives){
  const s=input.toLowerCase().replace(/[\s−–‑-]/g,'')
  if(!s)return {matches:['Tc-99m','Ta-180m','Hf-178m2','Mo-99','K-40','U-238','C-14','Fe-56'].map(label=>nodes.find(n=>n.label===label))}
  // Parse suffixes separately from the mass. Accept both Tc-99m and 99mTc,
  // while keeping mass-first names like 99Mo and 25Mg unambiguous.
  const normal=s.match(/^([a-z]*)(\d+)(m\d*|g)?$/)
  const reverse=s.match(/^(\d+)(m\d*)?([a-z]+)$/)
  const mass=normal?.[2]||reverse?.[1]||''
  let token=normal?.[1]??reverse?.[3]??s
  let suffix=normal?.[3]??reverse?.[2]
  if(reverse?.[2]==='m'&&representatives.some(n=>n.e.symbol.toLowerCase()==='m'+token||n.e.name.toLowerCase()==='m'+token)){
    token='m'+token
    suffix=undefined
  }
  const score=n=>[n.e.symbol.toLowerCase(),n.e.name.toLowerCase()].reduce((best,part)=>Math.min(best,part===token?0:part.startsWith(token)?1:9),9)
  const index=suffix==='g'?0:suffix==='m'?1:suffix?Number(suffix.slice(1)):null
  const matches=(mass?nodes:representatives).filter(n=>score(n)<9&&String(n.a).startsWith(mass)&&
    (index===null||n.m===index||suffix==='m'&&n.m>0)).sort((a,b)=>
    score(a)-score(b)||(mass?a.a-b.a:a.z-b.z)||a.z-b.z||a.m-b.m).slice(0,8)
  const first=matches[0]
  if(suffix==='m'&&first&&String(first.a)===mass&&score(first)===0&&first.levels.length>2){
    return {matches:first.levels.slice(1),ambiguous:true}
  }
  return {matches}
}

export function findStates(...args){
  return searchStates(...args).matches
}

export function matchesState(n,filter){
  if(filter==='abundance')return n.abundance!=null
  return filter==='ground'?!n.m:filter==='isomers'?!!n.m:filter==='multiple'?n.levels.length>2:true
}

// Show all indexed states when their colours are the subject of the view.
// Otherwise a table can fold an isomer only into a visible ground cube.
export function expanded(n,s){
  return s.scheme==='index'||!n.levels[0].visible||n.levels===s.selected?.levels||!!s.chain?.nodes.has(n)
}

export function matchesPopulation(node,filter,min,max){
  if(!matchesState(node,filter))return false
  if(min===0&&max===Infinity)return true
  return node.t!=null&&node.t>=min&&node.t<=max
}

export function activePreset(filter,min,max,arrowsFiltered){
  if(arrowsFiltered||max!==Infinity)return null
  if(filter==='all'&&min===Infinity)return 'stable'
  return min===0&&['ground','isomers','abundance'].includes(filter)?filter:null
}
