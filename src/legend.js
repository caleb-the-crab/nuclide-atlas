import {blocks,levelColors} from './nuclides.js'
import {shellRows} from './layout.js'
import {bindingStops,missingColor,parities,shellColors} from './scales.js'

const $=id=>document.getElementById(id)
const swatch=color=>'<i style="background:'+color+'"></i>'

export function scaleReadout({color,label}){
  return label?'<div class="scaleValue">'+swatch(color)+label+'</div>':''
}

export function createScaleKey(elements){
  // Use the same 32-column coordinates as the electron view.
  const cells=elements.map(e=>{
    if(!e)return null
    const cell=document.createElement('i')
    cell.style.gridArea=e.period+' / '+e.col
    cell.style.backgroundColor=blocks[e.block]
    $('keyTable').append(cell)
    return cell
  })
  $('blockKey').innerHTML=Object.entries(blocks).map(([k,c])=>'<span>'+swatch(c)+k+'</span>').join('')
  $('levelKey').innerHTML=levelColors.map((color,i)=>'<span style="color:'+color+'">'+(i===0?'g':i===1?'m':'m'+i)+'</span>').join('')
  const body=$('parityKey').tBodies[0]
  body.innerHTML=parities.map(({color,z,n})=>'<tr><td>'+swatch(color)+z+'</td><td>'+n+'</td><td></td></tr>').join('')
  $('bindingBar').style.background='linear-gradient(90deg,'+bindingStops.map(([,c])=>c).join(',')+')'
  $('bindingTicks').innerHTML=bindingStops.map(([v])=>'<span>'+v+'</span>').join('')
  $('bindingNotes').querySelector('i').style.background=missingColor
  const marker=$('bindingBar').firstElementChild

  let scheme,marked
  function locate(node){
    const index=node?.tint.index
    let next
    if(scheme==='orbital'){
      next=cells[node?.z]
      if(next!==marked)$('keyTable').dataset.label=node?node.z+' '+node.e.symbol:''
    }else if(scheme==='binding'){
      const pos=node?.tint.position
      marker.hidden=pos==null
      if(pos!=null)marker.style.left=pos*100+'%'
    }else if(scheme==='parity')next=body.rows[index]
    else if(scheme==='index')next=$('levelKey').children[index]
    else if(scheme==='proton'||scheme==='neutron')next=$('shellKey').children[index]
    if(next===marked)return
    marked?.classList.remove('marked')
    next?.classList.add('marked')
    marked=next
  }
  function update(state,nodes){
    $('scale').hidden=!state.cubes||state.scheme==='neutral'
    if(scheme!==state.scheme){
      scheme=state.scheme
      const nuclear=scheme==='proton'||scheme==='neutron'
      const title=$('scheme').selectedOptions[0].text
      $('scaleTitle').textContent=scheme==='binding'?'Binding · MeV/nucleon':
        nuclear?title+(scheme==='proton'?' · Z':' · N'):title
      $('keyTable').hidden=$('blockKey').hidden=scheme!=='orbital'
      $('shellKey').hidden=!nuclear
      $('parityKey').hidden=scheme!=='parity'
      $('bindingKey').hidden=scheme!=='binding'
      $('levelKey').hidden=scheme!=='index'
      if(nuclear)$('shellKey').innerHTML=shellRows(scheme).map((range,i)=>'<span>'+swatch(shellColors[i])+range+'</span>').join('')
    }
    if(scheme==='parity'){
      const counts=parities.map(()=>0)
      for(const n of nodes)if(n.visible)counts[n.tint.index]++
      counts.forEach((count,i)=>body.rows[i].cells[2].textContent=count.toLocaleString('en-US'))
    }
    locate(state.selected)
  }
  return {locate,update}
}
