import {shareLinks} from './exploration.js'

const $=id=>document.getElementById(id)

export function setupShare(capture){
  const dialog=$('shareDialog'),status=$('shareStatus')
  dialog.querySelector('.close').onclick=()=>dialog.close()
  dialog.onclick=event=>{
    if(event.target!==dialog)return
    const {left,right,top,bottom}=dialog.getBoundingClientRect()
    if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)dialog.close()
  }
  function showLink(row,url,title){
    const input=row.querySelector('input'),native=row.querySelector('.native')
    input.value=url||''
    row.hidden=!url
    if(!url)return
    input.scrollLeft=0
    input.onclick=input.onfocus=()=>input.select()
    async function copy(){
      status.textContent=''
      try{
        await navigator.clipboard.writeText(url)
      }catch{
        // Insecure local origins and restricted frames can lack Clipboard API access.
        input.focus()
        input.select()
        let copied=false
        try{copied=document.execCommand('copy')}catch{}
        if(!copied){
          status.textContent='Link selected. Use Copy on your device or press Ctrl+C or ⌘C.'
          return
        }
      }
      status.textContent=title+' link copied.'
    }
    row.querySelector('.copy').onclick=copy
    const data={title:'Nuclide Atlas · '+title,url}
    try{native.hidden=!navigator.share||navigator.canShare?.(data)===false}
    catch{native.hidden=true}
    native.onclick=async()=>{
      status.textContent=''
      try{await navigator.share(data)}
      catch(error){if(error?.name!=='AbortError')await copy()}
    }
  }
  $('share').onclick=()=>{
    // Freeze the link at the instant Share opens, even during playback.
    const view=capture()
    const {current,permanent}=shareLinks(location.href,view)
    status.textContent=''
    showLink($('shareView'),current,'Current view')
    if(permanent)$('shareState').querySelector('label').textContent=view.nucleus+' only'
    showLink($('shareState'),permanent,view.nucleus)
    dialog.showModal()
  }
  $('share').disabled=false
}
