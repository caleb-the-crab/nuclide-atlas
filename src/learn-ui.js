import {createLearning,lessons} from './learning.js'
import {reference} from './lessons/format.js'
import {concepts} from './concepts.js'
import {decayLabel} from './inspect.js'

const $=id=>document.getElementById(id)
const position=({lesson,step})=>`${step+1} of ${lesson.passages.length}`
const last=({lesson,step})=>step===lesson.passages.length-1

export function passageMarkup(current){
  const {lesson,step}=current
  let html=lesson.passages[step].body
  if(!last(current))return html
  if(lesson.beyond)html+='<h4>Beyond the Atlas</h4>'+lesson.beyond
  if(lesson.reading?.length){
    html+='<h4>Further reading</h4><ul class="reading">'+lesson.reading.map(r=>
      `<li>${reference(r.url,r.title)}<small>${r.source} · ${r.level}</small></li>`).join('')+'</ul>'
  }
  return html+'<button class="help" id="browseLessons">Browse lessons</button>'
}

export function setupLearning(explorations,atlas,arrangeDock){
  const drawer=$('lesson'),learn=$('learn'),dialog=$('learnDialog'),content=$('learnContent')
  const reader=$('passage'),prompt=$('question'),title=$('passageTitle')
  const session=createLearning(explorations,present)
  let readingScroll=0
  function display(mode,reframe=true){
    if(document.body.dataset.lesson==='reading')readingScroll=reader.scrollTop
    const minimised=mode==='minimised'
    if(mode)document.body.dataset.lesson=mode
    else delete document.body.dataset.lesson
    drawer.hidden=!mode||minimised
    learn.querySelector('span').textContent=minimised?'Resume':'Learn'
    learn.setAttribute('aria-haspopup',minimised?'false':'dialog')
    learn.title=minimised?'Resume '+session.current.lesson.title+' · '+position(session.current):'Learn'
    const reading=mode==='reading'
    $('readingMode').setAttribute('aria-expanded',reading)
    $('readingMode').querySelector('span').textContent=reading?'Explore':'Read'
    if(reframe)atlas.panelChanged(true)
  }
  function present(current,starting){
    if(!current){
      display(null,false)
      arrangeDock()
      learn.focus()
      return
    }
    const {lesson,step}=current,passage=lesson.passages[step]
    if(starting){
      display('reading',false)
      arrangeDock()
    }
    $('lessonTitle').textContent=lesson.title
    $('lessonStep').textContent=position(current)
    title.textContent=passage.title
    $('prose').innerHTML=passageMarkup(current)
    if(last(current))$('browseLessons').onclick=catalogue
    prompt.textContent=passage.question||passage.prompt||passage.title
    prompt.classList.toggle('compactOnly',!passage.question)
    $('previous').disabled=step===0
    $('next').querySelector('span').textContent=last(current)?'Finish':'Next'
    $('next').title=last(current)?'Finish and return to your previous view':'Next passage'
    reader.scrollTop=readingScroll=0
    const focus=document.body.dataset.lesson==='exploring'?prompt:title
    focus.focus({preventScroll:true})
  }
  function minimise(){
    display('minimised')
    learn.focus({preventScroll:true})
  }
  function resume(){
    display('reading')
    reader.scrollTop=readingScroll
    reader.focus({preventScroll:true})
  }
  $('minimiseLesson').onclick=minimise
  drawer.onkeydown=e=>{
    if(e.key==='Escape'){
      e.stopPropagation()
      minimise()
    }
  }
  $('lessonRecord').onclick=()=>{
    display('minimised')
    $('recordName').focus({preventScroll:true})
  }
  $('readingMode').onclick=()=>{
    if(document.body.dataset.lesson==='reading'){
      display('exploring')
      reader.scrollTop=0
    }else resume()
  }
  $('exampleView').onclick=session.example
  $('previous').onclick=()=>session.move(-1)
  $('next').onclick=()=>last(session.current)?session.close():session.move(1)
  $('closeLesson').onclick=session.close

  function show(title,html){
    $('learnTitle').textContent=title
    content.innerHTML=html
    dialog.showModal()
    dialog.scrollTop=0
  }
  function action(parent,label,fn,primary=false){
    const button=document.createElement('button')
    button.className=primary?'primary':'secondaryAction'
    button.textContent=label
    button.onclick=()=>{dialog.close();fn?.()}
    parent.append(button)
  }
  function catalogue(){
    show('Learn','')
    const recent=session.recent
    const categoryOf=l=>l.category||'Lessons'
    for(const category of new Set(lessons.map(categoryOf))){
      const heading=document.createElement('h3')
      heading.textContent=category
      content.append(heading)
      for(const lesson of lessons.filter(l=>categoryOf(l)===category)){
        const entry=document.createElement('div')
        entry.className='lessonEntry'
        entry.innerHTML=`<h4>${lesson.title} <small>${lesson.passages.length} passages</small></h4><p>${lesson.description}</p>`
        const visited=recent?.lesson===lesson
        if(visited){
          action(entry,'Resume · '+position(recent)+' · '+lesson.passages[recent.step].title,
            session.current?resume:()=>session.start(lesson.id,recent.step),true)
        }
        action(entry,visited?'Start from the beginning':'Begin lesson',()=>session.start(lesson.id),!visited)
        content.append(entry)
      }
    }
    action(content,session.current?'Back to lesson':'Back to Atlas')
  }
  dialog.querySelector('.close').onclick=()=>dialog.close()
  dialog.onclick=e=>{
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  }
  learn.onclick=()=>document.body.dataset.lesson==='minimised'?resume():catalogue()
  learn.disabled=false
  return {
    explain(key,record){
      const concept=concepts[key]
      if(!concept?.matches(record))return
      const route=concept.mode?`<div class="route">${record.node.label}
        <span style="color:${record.color}">${decayLabel(record.mode)}${record.child?' <i class="line"></i>':''}</span> ${record.child?.label||''}</div>`:''
      show(concept.title,route+concept.explain(record))
      const lesson=lessons.find(entry=>entry.id===concept.lesson)
      if(!lesson)return
      if(session.current?.lesson===lesson)action(content,'Return to lesson',resume,true)
      else action(content,'Learn more about '+lesson.title.toLowerCase(),()=>session.start(lesson.id),true)
    },
    selection(node,independent){
      const button=$('lessonRecord')
      button.hidden=!node
      if(node){
        button.innerHTML='<span>Inspect</span> '+node.label
        button.setAttribute('aria-label','Inspect '+node.label)
      }
      if(independent&&node&&button.offsetWidth)display('minimised',false)
    }
  }
}
