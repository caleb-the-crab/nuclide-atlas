import {closures,shellIndex,shellRows} from './layout.js'
import {blocks,levelColors} from './nuclides.js'

// Matching rows use the same colours in both nuclear tables.
export const shellColors=['#ff8b78','#ffcf73','#80d9a0','#77bdff','#c49afa','#f887b4','#53d7ce','#ffa358']
const rows={proton:shellRows('proton'),neutron:shellRows('neutron')}
export const parities=[
  {z:'Even',n:'Even',color:'#6bd9b7'},
  {z:'Even',n:'Odd',color:'#ffcf73'},
  {z:'Odd',n:'Even',color:'#85afff'},
  {z:'Odd',n:'Odd',color:'#fc819c'}
]

// Equally spaced stops give the densely populated 7–8.8 MeV range
// more room. The legend and cubes interpolate the same sRGB channels.
export const bindingStops=[
  [0,'#738af6'],[7,'#a16add'],[8,'#ec6494'],[8.5,'#ff9953'],[8.8,'#fff47b']
]
export const missingColor='#969696'
const channels=bindingStops.map(([,hex])=>hex.slice(1).match(/../g).map(x=>parseInt(x,16)))

function bindingScale({binding,bindingEstimated}){
  if(binding==null)return {color:missingColor,label:'Binding unavailable'}
  const last=bindingStops.length-1
  let i=0
  while(i<last-1&&binding>bindingStops[i+1][0])i++
  const low=bindingStops[i][0],high=bindingStops[i+1][0]
  const t=Math.max(0,Math.min(1,(binding-low)/(high-low)))
  const rgb=channels[i].map((a,k)=>Math.round(a+(channels[i+1][k]-a)*t))
  const label=(bindingEstimated?'≈':'')+binding.toFixed(3)+' MeV/nucleon'+(bindingEstimated?' (estimated)':'')
  return {color:'rgb('+rgb.join(',')+')',label,position:(i+t)/last}
}

export function scaleValue(scheme,node){
  if(scheme==='orbital')return {color:blocks[node.e.block],label:node.e.block+'-block'}
  if(scheme==='proton'||scheme==='neutron'){
    const axis=scheme==='proton'?'Z':'N'
    const count=scheme==='proton'?node.z:node.n
    const index=shellIndex(scheme,count)
    const closed=count===closures[scheme][index]
    const label=axis+' = '+count+' · '+rows[scheme][index]+(closed?' · closed':'')
    return {color:shellColors[index],label,index}
  }
  if(scheme==='parity'){
    const index=2*(node.z%2)+node.n%2
    const {z,n,color}=parities[index]
    return {color,label:'Z '+node.z+' '+z.toLowerCase()+' · N '+node.n+' '+n.toLowerCase(),index}
  }
  if(scheme==='binding')return bindingScale(node)
  if(scheme==='index'){
    const count=node.levels.length-1
    const label=(node.suffix||'g')+' · '+count+' isomer'+(count===1?'':'s')
    return {color:levelColors[node.m],label,index:node.m}
  }
  return {color:'#d8d1c5',label:''}
}
