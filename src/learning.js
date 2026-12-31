import {alphaDecay} from './lessons/alpha-decay.js'
import {betaDecay} from './lessons/beta-decay.js'
import {isomericTransition} from './lessons/isomeric-transition.js'
import {protonNeutronEmission} from './lessons/proton-neutron-emission.js'
import {betaDelayedParticleEmission} from './lessons/beta-delayed-particle-emission.js'

export const lessons=[alphaDecay,betaDecay,isomericTransition,protonNeutronEmission,betaDelayedParticleEmission]
const progressKey='nuclide-atlas.lesson.v1'

// Render the drawer before framing an example or restoring the checkpoint.
// Changing ordinary passages never reads or writes the scientific controls.
export function createLearning(explorations,present,catalogue=lessons,storage=()=>globalThis.localStorage){
  function resolve(id,step){
    const lesson=catalogue.find(entry=>entry.id===id)
    if(!lesson||!Number.isInteger(step)||step<0||step>=lesson.passages.length)return null
    return {lesson,step}
  }
  function read(){
    try{
      const saved=JSON.parse(storage().getItem(progressKey))
      return resolve(saved.id,saved.step)
    }catch{return null}
  }
  let recent=read(),current=null,restore=null
  function prepared({lesson,step}){
    // Resuming in the middle also picks up the last explicit view change.
    return lesson.passages.slice(0,step+1).findLast(p=>p.view)?.view??lesson.view
  }
  function visit(next,starting){
    const apply=starting||prepared(next)!==prepared(current)
    current=recent=next
    try{storage().setItem(progressKey,JSON.stringify({id:next.lesson.id,step:next.step}))}catch{}
    present(current,starting)
    if(apply)explorations.apply(prepared(current))
  }
  function start(id,step=0){
    const next=resolve(id,step)
    if(!next)return
    restore??=explorations.checkpoint()
    visit(next,true)
  }
  function move(delta){
    if(!current||Math.abs(delta)!==1)return
    const next=resolve(current.lesson.id,current.step+delta)
    if(next)visit(next,false)
  }
  function example(){
    if(current)explorations.apply(prepared(current))
  }
  function close(){
    if(!current)return
    current=null
    present(null)
    restore()
    restore=null
  }
  return {start,move,example,close,get current(){return current},get recent(){return recent}}
}
