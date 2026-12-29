import {Vector3} from 'three'

export const shells=['electron','proton','neutron']
export const indexSpacing=2.6
export const closures={
  proton:[2,8,20,28,50,82],
  neutron:[2,8,20,28,50,82,126]
}

export function shellRows(kind){
  const ends=closures[kind]
  const starts=[kind==='neutron'?0:1,...ends.map(n=>n+1)]
  return starts.map((n,i)=>ends[i]?`${n}–${ends[i]}`:`${n}+`)
}

export function shellIndex(kind,count){
  const ends=closures[kind]
  const index=ends.findIndex(end=>count<=end)
  return index<0?ends.length:index
}

// Each closed row ends in the same column. Reserve a gap on the right
// of the unfinished row so the last observed count never looks magic.
function nuclearTable(kind,maxCount){
  const ends=closures[kind]
  const width=Math.max(maxCount-ends.at(-1)+2,...ends.map((n,i)=>n-(ends[i-1]??0)))
  const rows=shellRows(kind)
  const cells=Array.from({length:maxCount+1},(_,count)=>{
    const index=shellIndex(kind,count)
    const col=index===ends.length?count-ends.at(-1):width-(ends[index]-count)
    return {period:index+1,col}
  })
  return {width,rows,cells}
}

export function createLayouts(nodes){
  const tables={
    electron:{width:32,rows:[1,2,3,4,5,6,7]},
    proton:nuclearTable('proton',Math.max(...nodes.map(n=>n.z))),
    neutron:nuclearTable('neutron',Math.max(...nodes.map(n=>n.n)))
  }
  for(const n of nodes){
    n.points={chart:new Vector3(n.n-90,n.z-59,indexSpacing*(n.m||0))}
    for(const kind of shells)n.points[kind]=new Vector3()
  }
  // Recompute the endpoints only for changes to spacing or depth.
  function configure(spacing,excess){
    for(const kind of shells){
      const table=tables[kind], neutron=kind==='neutron'
      table.dx=2.85*spacing
      table.dy=(neutron?10:6.5)*spacing
      table.depth=excess?'N − Z':neutron?'Protons · Z':'Neutrons · N'
      table.min=excess?-10:0
      table.max=excess?80:neutron?120:180
      // Reverse Z so a swap of N and Z doesn't flatten isobars at mid-fold.
      table.depthAt=excess?x=>(x-30)*1.33:neutron?x=>59-x:x=>x-89
      for(const n of nodes){
        const cell=kind==='electron'?n.e:table.cells[neutron?n.n:n.z]
        n.points[kind].set(
          (cell.col-(table.width+1)/2)*table.dx,
          ((table.rows.length+1)/2-cell.period)*table.dy,
          table.depthAt(excess?n.n-n.z:neutron?n.z:n.n)
        )
      }
    }
  }
  return {tables,configure}
}

// The same points drive direct folds, the three segments of the loop,
// and transitions between modes (including partially folded tables).
export function viewAt(mode,value){
  const view={chart:0,electron:0,proton:0,neutron:0}
  if(mode!=='cycle'){
    view[mode]=value/100
    view.chart=1-view[mode]
    return view
  }
  const phase=(value%360)/120, i=Math.floor(phase)
  const t=.5-.5*Math.cos(Math.PI*(phase-i))
  view[shells[i]]=1-t
  view[shells[(i+1)%3]]=t
  return view
}

export function blendViews(a,b,t){
  const view={}
  for(const key of ['chart',...shells])view[key]=a[key]+(b[key]-a[key])*t
  return view
}

export function positionAt(target,points,view){
  target.copy(points.chart).multiplyScalar(view.chart)
  for(const kind of shells)if(view[kind])target.addScaledVector(points[kind],view[kind])
  return target
}

// Reserve half a maximum ground cube at either end of the period gap.
// Keep the index (including any gaps in the source), even under filtering.
export function stackGeometry(n,s,open){
  const {view,size,spacing}=s
  const gap=(6.5+3.5*view.neutron)*spacing
  const margin=.49*size
  const step=Math.min(1.65,(gap-2*margin)/n.levels.at(-1).m)
  const lift=step*n.m+Math.max(0,margin-step/2)
  const height=lift*open*(1-view.chart)
  const side=Math.min(n.unit*size,.8*step)
  // The chart contracts along depth, the open table extends along Y.
  const scale=view.chart*n.unit*size+(1-view.chart)*open*side
  return {height,scale}
}
