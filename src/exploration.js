// Version 1. An exploration contains only values, never controls, scene objects
// or indices into a particular data release.
import {shells,viewAt} from './layout.js'

const year=31557600
export const lifetimes={
  '1ns':1e-9,'1us':1e-6,'1ms':.001,'1s':1,'1min':60,'1h':3600,'1d':86400,
  '1yr':year,'1kyr':1e3*year,'1Myr':1e6*year,'1Gyr':1e9*year,stable:Infinity
}
export const decayModes={
  alpha:'α','beta-minus':'β−','ec-beta-plus':'EC / β+','beta-plus':'β+',ec:'EC',it:'IT',other:'Other'
}
export const layers=['cubes','arrows','symbols','grid']
// Minimum, maximum, increment and default, in the atlas's own units.
export const ranges={
  branch:[0,100,.1,0],size:[.5,1.25,.05,1],spacing:[.6,2,.05,1],
  width:[.4,3,.1,1],opacity:[.1,1,.05,.35]
}
const options={
  colour:['orbital','proton','neutron','parity','binding','index','neutral'],
  states:['all','ground','isomers','multiple','abundance'],
  from:['any',...Object.keys(lifetimes)],to:['any',...Object.keys(lifetimes)],
  depth:['count','excess'],projection:['orthographic','perspective']
}
const modes=Object.keys(decayModes)
const axes=['chart',...shells]
const choose=(value,allowed)=>allowed.includes(value)?value:allowed[0]
function subset(values,allowed){
  if(!Array.isArray(values)||!values.every(v=>allowed.includes(v)))return [...allowed]
  return allowed.filter(v=>values.includes(v))
}
function number(value,min,max){
  if(typeof value==='string'&&/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value))value=Number(value)
  return Number.isFinite(value)&&value>=min&&value<=max?value:null
}
function identifier(value){
  if(typeof value!=='string')return null
  const match=/^([a-z]{1,2})-?([1-9]\d{0,2})(g|m[1-9]?)?$/i.exec(value)
  if(!match)return null
  const [,symbol,mass,suffix='']=match
  const level=suffix.toLowerCase().replace(/^g$/,'').replace(/^m1$/,'m')
  return symbol[0].toUpperCase()+symbol.slice(1).toLowerCase()+'-'+mass+level
}
function cameraState(camera){
  if(!Array.isArray(camera?.target)||camera.target.length!==3)return null
  const target=Array.from(camera.target,x=>number(x,-10000,10000))
  const yaw=number(camera.yaw,-Math.PI,Math.PI),polar=number(camera.polar,0,Math.PI)
  const width=number(camera.width,.001,50000),height=number(camera.height,.001,1500)
  if([...target,yaw,polar,width,height].includes(null))return null
  return {target,yaw,polar,width,height}
}

export function normalizeExploration(input={}){
  const s=input??{}
  const layout=choose(s.layout,[...shells,'triple'])
  const triple=layout==='triple'
  const position=s.layout==='chart'?0:number(s.position,0,triple?360:100)??(triple?0:100)
  const result={nucleus:identifier(s.nucleus),layout,position,camera:cameraState(s.camera),
    modes:subset(s.modes,modes),layers:subset(s.layers,layers)}
  for(const [key,allowed] of Object.entries(options))result[key]=choose(s[key],allowed)
  if((lifetimes[result.from]??0)>(lifetimes[result.to]??Infinity))result.from=result.to='any'
  for(const [key,[min,max,step,fallback]] of Object.entries(ranges)){
    const value=number(s[key],min,max)
    const steps=Math.round(value/step)
    result[key]=value!==null&&Math.abs(value/step-steps)<1e-8?Number((steps*step).toFixed(2)):fallback
  }
  // While switching layout buttons, the pose can be between two different
  // slider paths. Only that brief transition needs explicit layout weights.
  if(s.blend){
    const weights=axes.map(key=>number(s.blend[key],0,1))
    const sum=weights.reduce((a,b)=>a+b,0)
    if(!weights.includes(null)&&Math.abs(sum-1)<.000001){
      const pose=viewAt(triple?'cycle':layout,position)
      if(axes.some((key,i)=>Math.abs(pose[key]-weights[i])>1e-8))
        result.blend=Object.fromEntries(axes.map((key,i)=>[key,weights[i]/sum]))
    }
  }
  return result
}

function list(value){
  if(value==='none')return []
  return value?.split(',')
}
export function parseExploration(search){
  const p=new URLSearchParams(search)
  const nucleus=p.get('nucleus')
  if(p.has('v')&&p.get('v')!=='1')return normalizeExploration({nucleus})
  const layout=p.get('layout')
  const input={nucleus,layout,position:p.get(layout==='triple'?'angle':'fold'),
    layers:list(p.get('layers')),modes:list(p.get('modes'))}
  for(const key of [...Object.keys(options),...Object.keys(ranges)])input[key]=p.get(key)
  if(!p.has('from')&&p.get('stability')==='stable')input.from='stable'
  const camera=p.get('camera')?.split(',')
  if(camera?.length===7){
    const [x,y,z,yaw,polar,width,height]=camera
    input.camera={target:[x,y,z],yaw,polar,width,height}
  }
  const blend=p.get('blend')?.split(',')
  if(blend?.length===4)input.blend=Object.fromEntries(axes.map((key,i)=>[key,blend[i]]))
  return normalizeExploration(input)
}

// Keep decimal notation even for tiny blend weights. Round toward the
// interior at ±π so a valid rear-facing camera is still valid when parsed.
const rounded=(n,places)=>n.toFixed(places).replace(/\.?0+$/,'').replace(/^-0$/,'0')
const radians=n=>rounded(Math.max(-3.141592,Math.min(3.141592,n)),6)
export function serializeExploration(input){
  const s=normalizeExploration(input)
  const p=new URLSearchParams({v:'1'})
  if(s.nucleus)p.set('nucleus',s.nucleus)
  const chart=s.layout==='electron'&&s.position===0
  if(chart)p.set('layout','chart')
  else if(s.layout!=='electron')p.set('layout',s.layout)
  if(s.layout==='triple'){
    if(s.position!==0)p.set('angle',rounded(s.position,5))
  }else if(s.position!==100&&!chart)p.set('fold',rounded(s.position,5))
  if(s.blend)p.set('blend',axes.map(key=>rounded(s.blend[key],8)).join(','))
  for(const [key,allowed] of Object.entries(options))if(s[key]!==allowed[0])p.set(key,s[key])
  for(const [key,allowed] of Object.entries({modes,layers}))
    if(s[key].length!==allowed.length)p.set(key,s[key].join(',')||'none')
  for(const [key,range] of Object.entries(ranges))if(s[key]!==range[3])p.set(key,s[key])
  if(s.camera){
    const {target,yaw,polar,width,height}=s.camera
    p.set('camera',[...target.map(x=>rounded(x,5)),radians(yaw),radians(polar),
      rounded(width,5),rounded(height,5)].join(','))
  }
  return p.toString().replaceAll('%2C',',')
}

export function shareLinks(base,view){
  const url=new URL(base)
  url.hash=''
  url.search=serializeExploration(view)
  const current=url.href
  const label=identifier(view.nucleus)
  if(label)url.search='nucleus='+label
  return {current,permanent:label?url.href:null}
}

// The adapter owns UI and rendering. Resolve identifiers against the actual
// network, then apply in one direction so no intermediate fit can win.
export function createExplorations(nodes,{read,configure,select,frame}){
  const byLabel=new Map(nodes.map(n=>[n.label,n]))
  function capture(){return normalizeExploration(read())}
  function apply(input){
    const view=normalizeExploration(input)
    const node=byLabel.get(view.nucleus)??null
    configure(view)
    select(node)
    frame(view.projection,view.camera)
  }
  function checkpoint(){
    const previous=capture()
    return ()=>apply(previous)
  }
  return {capture,apply,checkpoint}
}
