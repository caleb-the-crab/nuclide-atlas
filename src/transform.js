import {blendViews,shells,viewAt} from './layout.js'

// A direct fold takes six seconds. Each third of the loop gets the same time.
const legMs=6000
const ease=t=>.5-.5*Math.cos(Math.PI*t)

export function createTransform(render,reducedMotion=()=>false){
  let mode='electron',value=100,view=viewAt(mode,value)
  let frame=null,playing=false,goal=0

  function cancel(){
    if(frame!==null)cancelAnimationFrame(frame)
    frame=null
    playing=false
  }
  function draw(position,pose=viewAt(mode,position),restoring=false){
    value=position
    view=pose
    render({mode,value,view,playing},restoring)
  }
  function seek(position){
    cancel()
    draw(position)
  }
  function capture(){
    return {layout:mode==='cycle'?'triple':mode,position:value,blend:{...view}}
  }
  function restore({layout,position,blend}){
    cancel()
    mode=layout==='triple'?'cycle':layout
    goal=position===0?100:0
    draw(position,blend,true)
  }
  function run(step){
    const start=performance.now()
    function tick(now){
      step(Math.max(0,now-start))
      if(frame!==null)frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    step(0)
  }
  function choose(next){
    if(next===mode)return
    cancel()
    const origin=view
    // Keep the fold fraction between single tables. Enter the loop at
    // the chosen table, and leave it at the new table's full endpoint.
    if(next==='cycle')value=shells.indexOf(mode)*120
    else if(mode==='cycle')value=100
    mode=next
    if(reducedMotion())return seek(value)
    const destination=viewAt(mode,value)
    run(elapsed=>{
      if(elapsed>=750)return seek(value)
      draw(value,blendViews(origin,destination,ease(elapsed/750)))
    })
  }
  function go(target,ms=1100){
    cancel()
    if(value===target)return draw(target)
    const start=value
    const duration=Math.max(250,Math.abs(target-start)*ms/(mode==='cycle'?120:100))
    playing=true
    run(elapsed=>{
      if(elapsed>=duration)return seek(target)
      draw(start+(target-start)*ease(elapsed/duration))
    })
  }
  function toggle(){
    if(playing)return seek(value)
    if(mode==='cycle'){
      cancel()
      const start=value
      playing=true
      run(elapsed=>draw((start+elapsed*120/legMs)%360))
    }else{
      if(value===100)goal=0
      if(value===0)goal=100
      go(goal,legMs)
    }
  }
  // Jump to requested endpoints with reduced motion. Explicit Play still runs.
  return {choose,seek,go:target=>reducedMotion()?seek(target):go(target),toggle,stop:()=>seek(value),capture,restore}
}
