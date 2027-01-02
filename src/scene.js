import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {makeArrows} from './arrows.js'
import {isotopeTotal} from './decay.js'
import {compactLife,escaped,ordering} from './disclosures.js'
import {arrowTooltip} from './inspect.js'
import {makeOutlines} from './outlines.js'
import {scaleReadout} from './legend.js'
import {expanded,isomerColor} from './nuclides.js'
import {closures,createLayouts,positionAt,shells,stackGeometry,indexSpacing} from './layout.js'

const $=id=>document.getElementById(id)
const {min,max,abs,log10}=Math
const v=(...a)=>new T.Vector3(...a)
const clamp=T.MathUtils.clamp
const mix=T.MathUtils.lerp

function basis(dir){
  const right=v().crossVectors(v(0,1,0),dir).normalize()
  return [right,v().crossVectors(dir,right).normalize()]
}

// Keep the rectangle of the target plane visible between the controls. An
// inspector on the right can become a bottom sheet on the receiving device.
function offset(dir,height,area){
  const [right,up]=basis(dir)
  return right.multiplyScalar((area.right-area.left)*height/(2*area.h))
    .addScaledVector(up,(area.top-area.bottom)*height/(2*area.h))
}
export function captureFraming(center,dir,height,area){
  const {theta:yaw,phi:polar}=new T.Spherical().setFromVector3(dir)
  const target=center.clone().sub(offset(dir,height,area)).toArray()
  return {target,yaw,polar,width:area.width*height/area.h,height:area.height*height/area.h}
}
export function restoreFraming(saved,area,minHeight=0,maxHeight=Infinity){
  const dir=v().setFromSpherical(new T.Spherical(1,saved.polar,saved.yaw).makeSafe())
  const height=clamp(max(saved.width/area.width,saved.height/area.height)*area.h,minHeight,maxHeight)
  const center=v(...saved.target).add(offset(dir,height,area))
  return {center,dir,height}
}

// OrbitControls measures azimuth and polar angle around the Y axis.
export function createCameraDirection(){
  let previous,expected,azimuth=0,polar=0
  return (view,current,tilted=false)=>{
    if(!current){
      azimuth=polar=0
    }else if(previous&&current.distanceToSquared(expected)>1e-16){
      // Only a change from the last requested direction is a new user orbit.
      // This keeps a temporarily clamped tilt intact when reversing a fold.
      const actual=new T.Spherical().setFromVector3(current)
      azimuth=actual.theta-previous.theta
      polar=actual.phi-previous.phi
    }
    const fold=1-view.chart
    // Look across the isomer axis so a stack is visible on first arrival.
    previous=new T.Spherical().setFromCartesianCoords(mix(tilted?-.32:0,-.87,fold),mix(tilted?-.65:0,.43,fold),1)
    const orbit=new T.Spherical(1,previous.phi+polar,previous.theta+azimuth)
    expected=v().setFromSpherical(orbit.makeSafe())
    return expected
  }
}

export function createAtlas({nodes,edges,families,isotones,state:s,select,locate}){
  const canvas=$('world'), overlay=$('labels'), ctx=overlay.getContext('2d')
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  const scene=new T.Scene()
  const ortho=new T.OrthographicCamera(-1,1,1,-1,.05,4000)
  const perspective=new T.PerspectiveCamera(32,1,.05,4000)
  const slope=2*Math.tan(T.MathUtils.degToRad(perspective.fov/2))
  let camera=ortho,w=1,h=1,dpr,dirty=true,focused=null,tween=null,fitted=false
  let focusArea,savedCamera,manual=false
  const controls=new OrbitControls(camera,canvas)
  controls.enableDamping=true
  controls.dampingFactor=.17
  controls.minDistance=3
  controls.maxDistance=1500
  controls.minZoom=.002
  controls.maxZoom=1
  controls.zoomSpeed=1.25
  controls.addEventListener('change',()=>{dirty=true})
  function takeControl(){manual=true;savedCamera=null;fitted=false;tween=null;hideTip()}
  controls.addEventListener('start',takeControl)
  const geometry=new T.BoxGeometry()
  const solid=new T.MeshLambertMaterial()
  const wire=new T.MeshBasicMaterial({wireframe:true})
  function cubeLayer(scene){
    const cubes=new T.InstancedMesh(geometry,solid,nodes.length)
    const hollow=new T.InstancedMesh(geometry,wire,nodes.length)
    const outlines=makeOutlines(geometry,nodes.length)
    for(const mesh of [cubes,hollow]){
      mesh.frustumCulled=false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(mesh)
    }
    const key=new T.DirectionalLight(0xfff6e8,3.6)
    key.position.set(-1,10,6)
    scene.add(new T.HemisphereLight(0xfff9f3,0xbab7b4,1.48),key,outlines.mesh)
    return {scene,cubes,hollow,outlines}
  }
  // Nearby unselected states must not bury a stack or part of a decay path.
  const backdrop=cubeLayer(scene),foreground=cubeLayer(new T.Scene())
  renderer.autoClear=false
  // Three clears to opaque black until the first render unless this is set.
  renderer.setClearAlpha(0)
  const arrows=makeArrows(edges.length)
  foreground.scene.add(arrows.mesh)
  const grid=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({
    color:0xb6a88d,transparent:true,opacity:.22,depthWrite:false
  }))
  scene.add(grid)
  const ticks=[]
  const layouts=createLayouts(nodes)
  let spacing,excess,active,gridStrength,groundOnly,scheme
  for(const n of nodes){
    n.pos=v()
    n.open=0
    n.target=0
    n.shade=new T.Color()
    n.unit=n.stable?.98:n.t==null?.38:clamp(.44+.45*(log10(n.t)+5)/23,.34,.89)
    n.screen=new T.Vector4()
  }
  const matrix=new T.Matrix4(), ink=new T.Color(), white=new T.Color()
  let animating=false, lastFrame=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function updatePositions(step=0){
    const changed=spacing!==s.spacing||excess!==s.excess
    if(changed){
      spacing=s.spacing
      excess=s.excess
      layouts.configure(spacing,excess)
    }
    animating=false
    for(const n of nodes){
      positionAt(n.pos,n.points,s.view)
      n.highlight=!!s.selected&&(s.chain.nodes.has(n)||s.selected.levels===n.levels)
      n.size=n.unit*s.size
      if(!n.m)continue
      n.target=expanded(n,s)?1:0
      if(reduced.matches||s.view.chart===1||!n.levels[0].visible)n.open=n.target
      else n.open+=clamp(n.target-n.open,-step,step)
      if(n.open!==n.target)animating=true
      const stack=stackGeometry(n,s,n.open*n.open*(3-2*n.open))
      n.pos.y+=stack.height
      n.size=stack.scale
    }
    const prev=active
    active=shells.reduce((a,b)=>s.view[b]>s.view[a]?b:a,'chart')
    gridStrength=max(0,2*s.view[active]-1)
    grid.visible=s.grid
    grid.material.opacity=.22*Math.pow(gridStrength,.7)
    if(changed||prev!==active||groundOnly!==s.groundOnly){
      groundOnly=s.groundOnly
      buildGrid()
    }
  }
  function buildGrid(){
    ticks.length=0
    const points=[]
    const line=(a,b)=>points.push(a,b)
    const tick=(p,text,offset=0)=>ticks.push({p,text,offset})
    if(active==='chart'){
      const z=-.9
      for(let x=0;x<=180;x+=10){
        line(v(x-90,-59,z),v(x-90,61,z))
        if(x%20===0)tick(v(x-90,-62,z),x)
      }
      for(let y=0;y<=120;y+=10){
        line(v(-90,y-59,z),v(90,y-59,z))
        if(y%20===0)tick(v(-94,y-59,z),y)
      }
      tick(v(78,-62,z),'Neutrons · N',21)
      tick(v(-90,61,z),'Protons · Z',-21)
      if(!groundOnly){
        const end=max(...nodes.map(n=>n.points.chart.z))
        line(v(90,-59,0),v(90,-59,end))
        for(let i=1;i*indexSpacing<=end;i++)line(v(90,-59,i*indexSpacing),v(92,-59,i*indexSpacing))
        tick(v(90,-59,end),'Isomer · m',-15)
      }
    }else{
      const {width,rows,dx,dy,depth,depthAt,min:lo,max:hi}=layouts.tables[active]
      const left=-width*dx/2,right=-left, y=-(rows.length/2+.1)*dy
      const zmin=min(depthAt(lo),depthAt(hi)), zmax=max(depthAt(lo),depthAt(hi))
      for(let i=0;i<=width;i+=2)line(v(left+i*dx,y,zmin),v(left+i*dx,y,zmax))
      for(let i=lo;i<=hi;i+=10){
        const z=depthAt(i)
        line(v(left,y,z),v(right,y,z))
        if(i%20===0)tick(v(left-3,y,z),i)
      }
      tick(v(left-11,y,(zmin+zmax)/2),depth,20)
      const title={electron:'Period',proton:'Protons · Z',neutron:'Neutrons · N'}[active]
      for(const [i,text] of rows.entries()){
        const ypos=((rows.length-1)/2-i)*dy
        line(v(left,ypos,zmin),v(left+1.5,ypos,zmin))
        tick(v(left-(active==='electron'?2.5:5),ypos,zmin),text)
      }
      line(v(left,-y-.2*dy,zmin),v(left,y,zmin))
      tick(v(left,-y+.3*dy,zmin),title,-18)
    }
    grid.geometry.dispose()
    grid.geometry=new T.BufferGeometry().setFromPoints(points)
  }
  const references=new Set()
  function update(step=0){
    if(scheme!==s.scheme){
      scheme=s.scheme
      for(const n of nodes)n.shade.set(n.tint.color)
      hideTip()
    }
    updatePositions(step)
    for(const layer of [backdrop,foreground]){
      layer.cubes.count=layer.hollow.count=0
      layer.outlines.reset()
    }
    for(const n of nodes){
      n.drawn=n.visible&&n.size>.001
      if(!s.cubes||!n.drawn)continue
      const {hollow,cubes,outlines}=n.highlight?foreground:backdrop
      const mesh=n.t==null?hollow:cubes
      const i=mesh.count++
      matrix.makeScale(n.size,n.size,n.size).setPosition(n.pos)
      mesh.setMatrixAt(i,matrix)
      ink.copy(n.shade)
      if(n===s.selected)ink.set('#ffffff')
      else if(s.chain&&!n.highlight)ink.multiplyScalar(.045)
      else if(s.chain&&!s.chain.nodes.has(n))ink.multiplyScalar(.48)
      else if(scheme==='orbital'||scheme==='neutral'){
        if(n.stable)ink.lerp(white,.28)
        else ink.multiplyScalar(.53+.51*n.unit)
      }
      mesh.setColorAt(i,ink)
      const marked=n.m?1:n.levels.some(x=>x.m&&x.visible)?1-s.view.chart:0
      if(marked)outlines.add(n,marked*(s.selected&&!n.highlight?.04:n.highlight?1:.8))
    }
    for(const layer of [backdrop,foreground]){
      layer.outlines.commit()
      for(const mesh of [layer.cubes,layer.hollow]){
        mesh.instanceMatrix.needsUpdate=true
        if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
      }
    }
    const count=arrows.update(edges,s,w,h)
    references.clear()
    if(s.chain){
      for(const edge of s.chain.edges)if(edge.drawn&&isotopeTotal(edge))references.add(edge.child)
      const note=$('chainNote')
      if(note)note.hidden=!references.size
    }
    if(count!==s.pathCount){
      s.pathCount=count
      $('acount').textContent=count.toLocaleString('en-US')
    }
    dirty=true
  }
  function viewHeight(){
    return camera===ortho?2/camera.zoom:camera.position.distanceTo(controls.target)*slope
  }
  function setHeight(height){
    if(camera===ortho){
      camera.zoom=clamp(2/height,controls.minZoom,controls.maxZoom)
      camera.updateProjectionMatrix()
    }else{
      const distance=clamp(height/slope,controls.minDistance,controls.maxDistance)
      camera.position.sub(controls.target).setLength(distance).add(controls.target)
    }
    dirty=true
  }
  const cameraDir=createCameraDirection()
  const direction=()=>camera.position.clone().sub(controls.target).normalize()
  function place(center,dir,height){
    controls.target.copy(center)
    camera.position.copy(center).addScaledVector(dir,400)
    setHeight(height)
    controls.update()
    dirty=true
  }
  function fit(dir=direction()){
    manual=false
    savedCamera=tween=focused=null
    const [right,up]=basis(dir)
    // Keep a useful frame when an empty population is later unfiltered.
    const empty=!nodes.some(n=>n.visible)
    let l=Infinity,r=-Infinity,b=Infinity,top=-Infinity
    for(const n of nodes){
      if(!empty&&!n.visible)continue
      const x=n.pos.dot(right),y=n.pos.dot(up)
      l=min(l,x);r=max(r,x);b=min(b,y);top=max(top,y)
    }
    if(!isFinite(l))return place(controls.target,dir,viewHeight())
    // Include the grid as it fades in, unless fitting a filtered subset.
    if(grid.visible&&nodes.every(n=>n.visible)){
      const weight=clamp((gridStrength-.25)*2,0,1)
      const bounds=[l,r,b,top]
      for(const {p} of ticks){
        const x=p.dot(right),y=p.dot(up)
        l=min(l,x);r=max(r,x);b=min(b,y);top=max(top,y)
      }
      l=mix(bounds[0],l,weight);r=mix(bounds[1],r,weight)
      b=mix(bounds[2],b,weight);top=mix(bounds[3],top,weight)
    }
    const {left:ml,right:mr,top:mt,bottom:mb,width:widthPx}=focusArea
    const heightPx=max(s.selected?1:h*.36,focusArea.height)
    const cx=(l+r)/2,cy=(b+top)/2,offsetX=(ml-mr)/2,offsetY=(mb-mt)/2
    let height=max((r-l+11)*h/widthPx,(top-b+10)*h/heightPx,9)
    if(camera===perspective){
      // The visible height at each point is reduced by its depth toward
      // the camera. Allow for the off-centre viewport around the controls.
      for(const {pos,visible} of nodes){
        if(!empty&&!visible)continue
        const depth=pos.dot(dir)*slope
        const x=abs((pos.dot(right)-cx)*h+offsetX*depth)
        const y=abs((pos.dot(up)-cy)*h+offsetY*depth)
        height=max(height,depth+2*max((x+5*h)/widthPx,(y+5*h)/heightPx))
      }
    }
    const center=right.clone().multiplyScalar(cx-offsetX*height/h)
      .addScaledVector(up,cy-offsetY*height/h)
    place(center,dir,height)
    fitted=true
  }
  function stopMotion(){
    // Clear any remaining drag momentum before restoring the default orbit.
    controls.enableDamping=false
    controls.update()
    controls.enableDamping=true
    tween=null
  }
  function reset(){
    stopMotion()
    fit(cameraDir(s.view,null,!s.groundOnly))
  }
  // Measure on selection, capture and resize, never on each fold frame.
  function measureFocusArea(){
    const view=$('view')
    const panel=$('inspect'),drawer=$('lesson'),record=$('lessonRecord')
    const top=max(view.offsetTop+view.offsetHeight,record.offsetTop+record.offsetHeight)+10
    let bottomInset=h-$('fold').offsetTop+14
    if($('legend').classList.contains('pinned'))bottomInset+=230
    const below=panel.offsetWidth&&matchMedia('(max-width: 700px) and (orientation: portrait) and (min-height: 491px)').matches
    const sheet=drawer.offsetWidth>w/2?drawer:below?panel:null
    const side=drawer.offsetWidth&&!sheet
    const labelLeft=side?drawer.offsetLeft+drawer.offsetWidth+3:0
    const labelTop=drawer.offsetWidth?view.offsetTop+view.offsetHeight+3:0
    const labelRight=!panel.offsetWidth||below?w:panel.offsetLeft-3
    const labelBottom=(sheet||$('fold')).offsetTop-3
    const left=side?labelLeft+15:panel.offsetWidth?34:w<540?17:42
    const right=labelRight<w?w-panel.offsetLeft+24:side?20:sheet?34:w<540?17:68
    const bottom=sheet?h-sheet.offsetTop+12:bottomInset
    focusArea={left,right,bottom,top,h,labelLeft,labelRight,labelTop,labelBottom,
      width:max(1,w-left-right),height:max(1,h-top-bottom)}
  }
  function panelChanged(move=false){
    const previous=focusArea
    measureFocusArea()
    dirty=true
    if(!move)return
    if(!manual&&!savedCamera){
      if(focused)return localView(focused,true)
      if(fitted)return fit()
    }
    // Keep the reader's pan, orbit and scale when they make room to read.
    const dir=direction(),height=viewHeight()
    const shift=offset(dir,height,focusArea).sub(offset(dir,height,previous))
    controls.target.add(shift)
    camera.position.add(shift)
  }
  function localView(n,instant,dir=direction()){
    manual=false
    savedCamera=null
    fitted=false
    focused=n
    const [right,up]=basis(dir)
    let l=0,r=0,b=0,top=0
    const anchor=n.levels[0].pos
    const near=new Set([...n.levels,...s.chain.nodes])
    const projected=[]
    for(const other of near){
      if(!other.visible)continue
      const delta=positionAt(v(),other.points,s.view).sub(anchor)
      if(other.m)delta.y+=stackGeometry(other,s,other.target).height
      const x=delta.dot(right),y=delta.dot(up)
      if(camera===perspective)projected.push({x,y,depth:delta.dot(dir)*slope})
      l=min(l,x);r=max(r,x);b=min(b,y);top=max(top,y)
    }
    const width=max(100,focusArea.width),available=max(100,focusArea.height)
    const cx=(l+r)/2,cy=(b+top)/2
    let height=max(9,(r-l+7)*h/width,(top-b+6)*h/available)
    // As in fit(), allow for depth, especially across shell boundaries.
    for(const point of projected){
      const x=abs((point.x-cx)*h+(focusArea.left-focusArea.right)*point.depth/2)
      const y=abs((point.y-cy)*h+(focusArea.bottom-focusArea.top)*point.depth/2)
      height=max(height,point.depth+2*max((x+3.5*h)/width,(y+3*h)/available))
    }
    const center=anchor.clone().addScaledVector(right,cx)
      .addScaledVector(up,cy).add(offset(dir,height,focusArea))
    if(instant||reduced.matches){tween=null;place(center,dir,height);return}
    tween={start:performance.now(),origin:controls.target.clone(),center,initial:viewHeight(),height,dir}
  }
  function fold(){
    tween=null
    hideTip()
    update()
    const dir=cameraDir(s.view,direction(),!s.groundOnly)
    if(focused)localView(focused,true,dir)
    else fit(dir)
  }
  function capture(){
    measureFocusArea()
    return {projection:camera===ortho?'orthographic':'perspective',
      camera:captureFraming(controls.target,direction(),viewHeight(),focusArea)}
  }
  // Use the logical key (including keypad arrows). Orbit and zoom around
  // the visible target plane even when a drawer covers half the canvas.
  canvas.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const x=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
    const y=Number(e.key==='ArrowUp')-Number(e.key==='ArrowDown')
    const zoom=['+','=','-'].includes(e.key)
    if(!x&&!y&&!zoom)return
    e.preventDefault()
    takeControl()
    stopMotion()
    const view=capture().camera
    if(zoom){
      const factor=e.key==='-'?1.35:1/1.35
      view.width*=factor
      view.height*=factor
    }else if(e.shiftKey){
      view.yaw+=x*Math.PI/36
      view.polar=clamp(view.polar-y*Math.PI/36,0,Math.PI)
    }else{
      const [right,up]=basis(direction())
      const step=16*viewHeight()/h
      view.target=v(...view.target).addScaledVector(right,x*step).addScaledVector(up,y*step).toArray()
    }
    applyCamera(view)
  })
  function applyCamera(view=savedCamera){
    const limits=camera===ortho?[2/controls.maxZoom,2/controls.minZoom]:
      [controls.minDistance*slope,controls.maxDistance*slope]
    const {center,dir,height}=restoreFraming(view,focusArea,...limits)
    place(center,dir,height)
  }
  function restore(projection,saved){
    stopMotion()
    hideTip()
    // Entering or leaving a lesson can replace the desktop control column.
    if(w!==canvas.clientWidth||h!==canvas.clientHeight)resize(false)
    camera=controls.object=projection==='perspective'?perspective:ortho
    measureFocusArea()
    update(1) // Settle stacks before framing the selected path.
    const dir=cameraDir(s.view,null,!s.groundOnly)
    fitted=false
    focused=s.selected?.visible?s.selected:null
    savedCamera=saved
    if(savedCamera)applyCamera()
    else if(focused)localView(focused,true,dir)
    else fit(dir)
  }
  function resize(reframe=true){
    w=max(1,canvas.clientWidth);h=max(1,canvas.clientHeight)
    measureFocusArea()
    dpr=min(devicePixelRatio,2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w,h,false)
    for(const layer of [backdrop,foreground])layer.outlines.resize(h)
    overlay.width=w*dpr;overlay.height=h*dpr
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ortho.left=-w/h;ortho.right=w/h
    perspective.aspect=w/h
    ortho.updateProjectionMatrix();perspective.updateProjectionMatrix()
    if(s.size&&reframe){
      arrows.update(edges,s,w,h)
      if(savedCamera)applyCamera()
      else if(focused)localView(focused,true)
      else fit()
    }
  }
  resize()
  // Let media-query handlers move the inspector and pinned legend first.
  window.addEventListener('resize',()=>requestAnimationFrame(resize))
  const proj=new T.Vector4(),viewProjection=new T.Matrix4()
  function project(p,dest=proj){
    // Keep clip W for perspective-correct arrow widths and offsets.
    dest.copy(p).applyMatrix4(viewProjection)
    dest.x=(dest.x/dest.w+1)*w*.5
    dest.y=(1-dest.y/dest.w)*h*.5
    dest.z/=dest.w
    return dest
  }
  function axis(){
    const c=$('axes').getContext('2d')
    c.setTransform(2,0,0,2,0,0)
    c.clearRect(0,0,108,100)
    const inv=camera.quaternion.clone().invert()
    // Proton count decreases along positive depth. Keep the basis fixed.
    const depth=s.excess?'Δ':active==='neutron'?'−Z':'N'
    const axes=active==='chart'?['N','Z',groundOnly?'':'m']:['X','Y',depth]
    const dirs=[v(1,0,0),v(0,1,0),v(0,0,1)].map((p,i)=>({p:p.applyQuaternion(inv),i})).sort((a,b)=>a.p.z-b.p.z)
    c.translate(54,50)
    c.lineWidth=1.5;c.textAlign='center';c.textBaseline='middle';c.font='500 12px "IBM Plex Mono",monospace'
    for(const {p,i} of dirs){
      if(abs(p.z)>.995||!axes[i])continue
      const col=['#ff8965','#a6d6a5',active==='chart'?isomerColor:'#91c4eb'][i]
      const x=p.x*33,y=-p.y*33
      c.strokeStyle=col;c.fillStyle=col
      c.globalAlpha=.3;c.beginPath();c.moveTo(-x,-y);c.lineTo(0,0);c.stroke()
      c.fillRect(-x-2,-y-2,4,4)
      c.globalAlpha=1;c.beginPath();c.moveTo(0,0);c.lineTo(x,y);c.stroke()
      c.fillRect(x-8,y-8,16,16)
      c.fillStyle='#181715'
      c.fillText(axes[i],x,y+.5)
    }
  }
  const used=[]
  function drawLabels(){
    ctx.clearRect(0,0,w,h)
    ctx.textAlign='center';ctx.textBaseline='middle'
    const scale=h/viewHeight()
    viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    for(const n of nodes)project(n.pos,n.screen)
    ctx.lineWidth=3.2;ctx.strokeStyle='#141412';ctx.lineJoin='round'
    used.length=0
    function label(n,text,focus,closed=false){
      if(!n.drawn)return
      if(focus&&references.has(n))text+='†'
      const p=n.screen
      if(abs(p.z)>1||p.x<6||p.x>w-6||p.y<5||p.y>h-5)return
      const half=focus?max(30,text.length*4+6):text.length*3.6
      let x=clamp(p.x,half+3,w-half-3)
      const offset=scale*n.size*.62+(focus?19:11)
      const gap=focus?half*2+4:closed?66:clamp(280/scale,active==='neutron'?42:29,70)
      function crowded(y){
        if(used.some(q=>abs(q.x-x)<max(gap,q.gap)&&abs(q.y-y)<(focus?26:closed?18:gap*.73)))return true
        if(!focus)return false
        // Keep other highlighted cubes and arrow endpoints clear in dense chains.
        for(const other of focusNodes){
          if(other===n||!other.drawn)continue
          const radius=max(8,scale*other.size*.62)
          if(abs(other.screen.x-x)<half+radius&&abs(other.screen.y-y)<11+radius)return true
        }
        // Project the portion of each path inside the label's horizontal
        // span. A label should not hide the middle of a highlighted arrow.
        for(const edge of s.chain.edges){
          if(!edge.drawn)continue
          const a=edge.node.screen,b=edge.child.screen,dx=b.x-a.x
          if(min(a.x,b.x)>x+half+3||max(a.x,b.x)<x-half-3)continue
          const y1=dx?mix(a.y,b.y,clamp((x-half-3-a.x)/dx,0,1)):a.y
          const y2=dx?mix(a.y,b.y,clamp((x+half+3-a.x)/dx,0,1)):b.y
          if(min(y1,y2)<y+15&&max(y1,y2)>y-15)return true
        }
        return false
      }
      const side=scale*n.size*.74+half+8
      const vertical=[[x,p.y-offset],[x,p.y+offset]]
      const lateral=[[p.x+side,p.y],[p.x-side,p.y]]
      const positions=n.levels.length>1&&focus?lateral.concat(vertical):vertical.concat(lateral)
      // A shallow viewport can leave room only beside the path. Try the
      // corners and stagger adjacent labels before covering an arrow.
      if(focus&&focusArea.labelTop){
        for(const [cx] of lateral){
          positions.push([cx,p.y-offset],[cx,p.y+offset])
          const outer=cx+Math.sign(cx-p.x)*18
          positions.push([outer,p.y+8],[outer,p.y-8])
        }
      }
      // Do not put a selected state's label behind the record or bottom sheet.
      const left=focus?focusArea.labelLeft:0,right=focus?focusArea.labelRight:w
      const top=focus?focusArea.labelTop:0,bottom=focus?focusArea.labelBottom:h
      if(focus&&(p.x<left||p.x>right||p.y<top||p.y>bottom))return
      const fits=([cx,cy])=>cx>left+half&&cx<right-half&&cy>top+11&&cy<bottom-11
      let y=null
      for(const candidate of positions){
        x=candidate[0]
        if(fits(candidate)&&!crowded(candidate[1])){y=candidate[1];break}
        if(!focus)break
      }
      if(y===null&&n===s.selected){
        const [cx,cy]=positions.find(fits)||vertical[0]
        x=clamp(cx,left+half+3,right-half-3)
        y=clamp(cy,top+12,bottom-12)
      }
      if(y===null)return
      used.push({x,y,gap,half,node:focus?n:null})
      ctx.font='500 '+(focus?'13px':'12px')+' "IBM Plex Mono",monospace'
      if(focus){
        ctx.fillStyle=n===s.selected?'#ff7845':n.m?isomerColor:'#ede6d8'
        ctx.fillRect(x-half,y-11,half*2,22)
        ctx.fillStyle='#181715'
      }else{
        ctx.strokeText(text,x,y)
        ctx.fillStyle=closed?'#ff9864':'#f4eee1'
      }
      ctx.fillText(text,x,y)
    }
    let focusNodes
    if(s.selected){
      const p=s.selected.screen
      if(s.selected.drawn&&abs(p.z)<=1){
        const r=max(8,scale*s.selected.size*.84)
        ctx.save()
        ctx.strokeStyle='#ff7845';ctx.lineWidth=2
        ctx.beginPath()
        for(const dx of [-r,r])for(const dy of [-r,r]){
          ctx.moveTo(p.x+dx*.55,p.y+dy)
          ctx.lineTo(p.x+dx,p.y+dy)
          ctx.lineTo(p.x+dx,p.y+dy*.55)
        }
        ctx.stroke()
        ctx.restore()
      }
      if(s.symbols){
        // Give visible paths first choice of label space when arrows are filtered.
        focusNodes=new Set(s.selected.levels)
        for(const edge of s.chain.edges)if(edge.drawn)focusNodes.add(edge.node).add(edge.child)
        for(const n of s.chain.nodes)focusNodes.add(n)
        label(s.selected,s.selected.label,true)
        for(const n of focusNodes)if(n!==s.selected)label(n,n.label,true)
      }
    }else if(s.symbols){
      const kind=active==='chart'&&closures[scheme]?scheme:active
      const neutron=kind==='neutron', key=neutron?'n':'z'
      const groups=neutron?isotones:families
      function stackLabel(n,closed){
        const anchor=n.drawn?n:nodes.find(x=>x[key]===n[key]&&x.drawn)
        if(!anchor)return
        const text=neutron?'N='+n.n:closed?n.e.symbol+' · Z='+n.z:n.e.symbol
        label(anchor,text,false,closed)
      }
      // Give conventional closures first choice of label space.
      const ends=closures[kind]||[]
      for(const n of groups)if(ends.includes(n[key]))stackLabel(n,true)
      for(const n of groups)if(!ends.includes(n[key]))stackLabel(n,false)
    }
    // Give element labels priority when the projected axes get crowded.
    if(s.grid&&gridStrength>.45){
      ctx.globalAlpha=min(1,(gridStrength-.45)*3)
      for(const {p,text,offset} of ticks){
        const point=project(p)
        const half=String(text).length*(offset?3.6:3.3)
        if(point.x<0||point.x>w||abs(point.z)>1)continue
        const x=clamp(point.x,half+3,w-half-3),y=point.y+offset
        if(used.some(q=>abs(q.x-x)<q.half+half+4&&abs(q.y-y)<14))continue
        used.push({x,y,half})
        ctx.fillStyle=offset?'#e3dacc':'#aea597'
        ctx.font='500 '+(offset?'12px':'11px')+' "IBM Plex Mono",monospace'
        ctx.strokeText(text,x,y)
        ctx.fillText(text,x,y)
      }
      ctx.globalAlpha=1
    }
    axis()
  }
  // Screen-space picking uses the same projections as the text layer.
  function pick(evt,hover=false){
    const {offsetX:x,offsetY:y}=evt
    const scale=h/viewHeight()
    const projectionScale=camera.projectionMatrix.elements[5]*h
    let found=null,best=Infinity
    if(s.cubes){
      for(const label of used){
        if(label.node&&abs(label.x-x)<=label.half&&abs(label.y-y)<=11)return {node:label.node}
      }
      for(const n of nodes){
        const p=n.screen
        if(!n.drawn||abs(p.z)>1)continue
        const dist=Math.hypot(p.x-x,p.y-y)
        if(dist>max(4,scale*n.size*.72))continue
        if(!found||n.highlight&&!found.highlight||n.highlight===found.highlight&&dist<best){found=n;best=dist}
      }
    }
    if(s.arrows&&(hover||!s.cubes)){
      const edge=arrows.pick(x,y,projectionScale)
      // Don't let the cube's extra click padding swallow a short arrow.
      // Highlighted paths also render over unrelated background cubes.
      if(edge&&(!found||best>found.size*projectionScale/(4*found.screen.w)||
        !found.highlight&&s.chain?.edges.has(edge)))return {node:edge.node,edge}
    }
    return found?{node:found}:null
  }
  let down
  const tip=$('tooltip')
  function hideTip(){tip.hidden=true;canvas.style.cursor='';locate(s.selected)}
  canvas.addEventListener('pointerdown',e=>{hideTip();down=[e.clientX,e.clientY]})
  canvas.addEventListener('pointerup',e=>{
    if(!down||e.button!==0||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return
    const n=pick(e)?.node??null
    if(n||s.selected)select(n,!!n&&n.levels.length>1)
  })
  canvas.addEventListener('pointerleave',hideTip)
  canvas.addEventListener('pointermove',e=>{
    if(e.buttons||e.pointerType==='touch')return
    const hit=pick(e,true)
    if(!hit)return hideTip()
    const {node:n,edge}=hit
    locate(n)
    canvas.style.cursor=edge&&s.cubes?'':'pointer'
    const count=n.levels.length-1
    tip.innerHTML=edge?arrowTooltip(edge):'<strong style="color:'+n.tint.color+'">'+n.label+'</strong><span>'+escaped(compactLife(n))+'</span>'+
      (count&&!n.m&&scheme!=='index'?'<span class="isomer">'+count+' isomer'+(count>1?'s':'')+'</span>':'')+
      (s.cubes?scaleReadout(n.tint):'')+
      (ordering(n)?'<small>'+ordering(n)+'</small>':'')+
      (references.has(n)?'<small>† Ground state used as a reference</small>':'')
    tip.hidden=false
    tip.style.left=clamp(e.offsetX+15,2,w-tip.offsetWidth-6)+'px'
    tip.style.top=clamp(e.offsetY-tip.offsetHeight-6,6,h-tip.offsetHeight-6)+'px'
  })
  function frame(now){
    requestAnimationFrame(frame)
    if(animating)update(min(1,(now-lastFrame)/340))
    lastFrame=now
    if(tween){
      const {origin,center,initial,height,dir,start}=tween
      const t=clamp((now-start)/620,0,1), f=t*t*(3-2*t)
      place(origin.clone().lerp(center,f),dir,mix(initial,height,f))
      if(t===1)tween=null
    }
    controls.update()
    if(!dirty)return
    renderer.clear()
    renderer.render(scene,camera)
    if(s.selected)renderer.clearDepth()
    renderer.render(foreground.scene,camera)
    drawLabels()
    dirty=false
  }
  document.fonts.ready.then(()=>{dirty=true})
  requestAnimationFrame(frame)
  return {update,fold,capture,restore,fit:()=>fit(),reset,focus(n){measureFocusArea();localView(n,false)},
    panelChanged,
    reframe(){if(focused)localView(focused,true);else fit()},
    unfocus(){savedCamera=focused=tween=null;measureFocusArea()},
    zoom(k){manual=true;savedCamera=null;fitted=false;tween=null;setHeight(viewHeight()/k)},
    camera(p){
      savedCamera=null
      const height=viewHeight(), dir=direction()
      camera=p?perspective:ortho
      controls.object=camera
      if(fitted)fit(dir)
      else place(controls.target,dir,height)
    }
  }
}
