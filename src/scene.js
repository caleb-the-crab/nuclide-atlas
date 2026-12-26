import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {makeArrows} from './arrows.js'
import {closures,createLayouts,positionAt,shells} from './layout.js'

const $=id=>document.getElementById(id)
const {min,max,abs,log10}=Math
const v=(...a)=>new T.Vector3(...a)
const clamp=T.MathUtils.clamp
const mix=T.MathUtils.lerp

// OrbitControls measures azimuth and polar angle around the Y axis.
export function createCameraDirection(){
  let previous,expected,azimuth=0,polar=0
  return (view,current)=>{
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
    previous=new T.Spherical().setFromCartesianCoords(-.87*fold,.43*fold,1)
    previous.theta+=view.angle
    const orbit=new T.Spherical(1,previous.phi+polar,previous.theta+azimuth)
    expected=v().setFromSpherical(orbit.makeSafe())
    return expected
  }
}

export function createAtlas({nodes,edges,families,isotones,state:s,select}){
  const canvas=$('world'), overlay=$('labels'), ctx=overlay.getContext('2d')
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  const scene=new T.Scene()
  const ortho=new T.OrthographicCamera(-1,1,1,-1,.05,4000)
  const perspective=new T.PerspectiveCamera(32,1,.05,4000)
  let camera=ortho,w=1,h=1,dpr,dirty=true,focused=null,tween=null,fitted=false
  const controls=new OrbitControls(camera,canvas)
  controls.enableDamping=true
  controls.dampingFactor=.17
  controls.minDistance=3
  controls.maxDistance=1500
  controls.minZoom=.002
  controls.maxZoom=1
  controls.zoomSpeed=1.25
  controls.addEventListener('change',()=>{dirty=true})
  controls.addEventListener('start',()=>{fitted=false;tween=null;hideTip()})
  const geometry=new T.BoxGeometry()
  const solid=new T.MeshLambertMaterial()
  const cubes=new T.InstancedMesh(geometry,solid,nodes.length)
  const hollow=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({wireframe:true}),nodes.length)
  for(const mesh of [cubes,hollow]){
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
  }
  const key=new T.DirectionalLight(0xffffff,3.4)
  key.position.set(-1,10,6)
  scene.add(new T.HemisphereLight(0xf2f8ff,0xa7b4d4,1.35),key)
  const arrows=makeArrows(edges.length)
  scene.add(arrows.mesh)
  const grid=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({
    color:0x66829d,transparent:true,opacity:.21,depthWrite:false
  }))
  scene.add(grid)
  const ticks=[]
  const layouts=createLayouts(nodes)
  let spacing,excess,active,gridStrength
  for(const n of nodes){
    n.pos=v()
    n.shade=new T.Color(n.color)
    n.unit=n.stable?.98:n.t==null?.38:clamp(.44+.45*(log10(n.t)+5)/23,.34,.89)
    n.screen=v()
  }
  const matrix=new T.Matrix4(), ink=new T.Color(), neutral=new T.Color('#b4c6dd')
  function updatePositions(){
    const changed=spacing!==s.spacing||excess!==s.excess
    if(changed){
      spacing=s.spacing
      excess=s.excess
      layouts.configure(spacing,excess)
    }
    for(const n of nodes)positionAt(n.pos,n.points,s.view)
    const prev=active
    active=shells.reduce((a,b)=>s.view[b]>s.view[a]?b:a,'chart')
    gridStrength=max(0,2*s.view[active]-1)
    grid.visible=s.grid
    grid.material.opacity=.22*Math.pow(gridStrength,.7)
    if(changed||prev!==active)buildGrid()
  }
  function buildGrid(){
    ticks.length=0
    const points=[]
    const line=(a,b)=>points.push(a,b)
    const tick=(p,text,title=false)=>ticks.push({p,text,title})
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
      tick(v(78,-66,z),'Neutrons · N',true)
      tick(v(-90,66,z),'Protons · Z',true)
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
      tick(v(left-11,y,(zmin+zmax)/2),depth,true)
      const title={electron:'Period',proton:'Protons · Z',neutron:'Neutrons · N'}[active]
      for(const [i,text] of rows.entries()){
        const ypos=((rows.length-1)/2-i)*dy
        line(v(left,ypos,zmin),v(left+1.5,ypos,zmin))
        tick(v(left-(active==='electron'?2.5:5),ypos,zmin),text)
      }
      line(v(left,-y-.2*dy,zmin),v(left,y,zmin))
      tick(v(left,-y+.3*dy,zmin),title,true)
    }
    grid.geometry.dispose()
    grid.geometry=new T.BufferGeometry().setFromPoints(points)
  }
  function update(){
    updatePositions()
    for(const n of nodes)n.related=false
    if(s.selected){
      s.selected.related=true
      for(const e of s.selected.parents)e.node.related=true
      for(const e of s.selected.out)if(e.child)e.child.related=true
    }
    cubes.count=hollow.count=0
    for(const n of nodes){
      n.size=n.unit*s.size
      if(!s.cubes||!n.visible)continue
      const mesh=n.t==null?hollow:cubes
      const i=mesh.count++
      matrix.makeScale(n.size,n.size,n.size).setPosition(n.pos)
      mesh.setMatrixAt(i,matrix)
      ink.copy(s.neutral?neutral:n.shade)
      if(n===s.selected)ink.set('#ffffff')
      else if(s.selected&&!n.related)ink.multiplyScalar(.06)
      else if(n.stable)ink.lerp(new T.Color(1,1,1),.28)
      else ink.multiplyScalar(.53+.51*n.unit)
      mesh.setColorAt(i,ink)
    }
    for(const mesh of [cubes,hollow]){
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    }
    arrows.update(edges,s,w,h)
    dirty=true
  }
  function viewHeight(){
    return camera===ortho?2/camera.zoom:camera.position.distanceTo(controls.target)*2*Math.tan(T.MathUtils.degToRad(camera.fov*.5))
  }
  function setHeight(height){
    height=clamp(height,2,1500)
    if(camera===ortho){
      camera.zoom=2/height
      camera.updateProjectionMatrix()
    }else camera.position.sub(controls.target).setLength(height/(2*Math.tan(T.MathUtils.degToRad(camera.fov*.5)))).add(controls.target)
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
  function basis(dir){
    const right=v().crossVectors(camera.up,dir).normalize()
    return [right,v().crossVectors(dir,right).normalize()]
  }
  function fit(dir=direction()){
    tween=focused=null
    const [right,up]=basis(dir)
    let l=Infinity,r=-Infinity,b=Infinity,top=-Infinity
    for(const n of nodes){
      if(!n.visible)continue
      const x=n.pos.dot(right),y=n.pos.dot(up)
      l=min(l,x);r=max(r,x);b=min(b,y);top=max(top,y)
    }
    if(!isFinite(l))return place(controls.target,dir,viewHeight())
    // A right-aligned shell table can leave the far corner of the grid
    // well outside the data. Bring its labels into frame as the grid fades in.
    if(grid.visible&&closures[active]&&nodes.every(n=>n.visible)){
      const weight=clamp((gridStrength-.25)*2,0,1)
      const bounds=[l,r,b,top]
      for(const {p} of ticks){
        const x=p.dot(right),y=p.dot(up)
        l=min(l,x);r=max(r,x);b=min(b,y);top=max(top,y)
      }
      l=mix(bounds[0],l,weight);r=mix(bounds[1],r,weight)
      b=mix(bounds[2],b,weight);top=mix(bounds[3],top,weight)
    }
    const small=innerWidth<=760
    const ml=small?30:innerWidth<=1000?217:268, mr=small?30:85
    const mt=small?90:70, mb=small?184:158
    const widthPx=max(1,w-ml-mr),heightPx=max(h*.52,h-mt-mb)
    const cx=(l+r)/2,cy=(b+top)/2,offsetX=(ml-mr)/2,offsetY=(mb-mt)/2
    let height=max((r-l+11)*h/widthPx,(top-b+10)*h/heightPx,9)
    if(camera===perspective){
      // The visible height at each point is reduced by its depth toward
      // the camera. Allow for the off-centre viewport around the controls.
      const slope=2*Math.tan(T.MathUtils.degToRad(camera.fov/2))
      for(const {pos,visible} of nodes){
        if(!visible)continue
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
  function reset(){
    // Clear any remaining drag momentum before restoring the default orbit.
    controls.enableDamping=false
    controls.update()
    controls.enableDamping=true
    fit(cameraDir(s.view))
  }
  function localView(n,instant,dir=direction()){
    fitted=false
    focused=n
    const [right,up]=basis(dir)
    let l=0,r=0,b=0,top=0
    for(const e of [...n.out,...n.parents]){
      if(!e.child||e.p!=null&&e.p<.01)continue
      const offset=(e.node===n?e.child:e.node).pos.clone().sub(n.pos)
      const x=offset.dot(right),y=offset.dot(up)
      l=min(l,x);r=max(r,x);b=min(b,y);top=max(top,y)
    }
    const small=w<=760
    const left=small?24:w<1050?55:275, rightMargin=small?24:353
    const height=max(9,(r-l+7)*h/max(190,w-left-rightMargin),(top-b+7)*h/max(h*.35,h-(small?450:275)))*
      (camera===ortho?1:1.18)
    const center=n.pos.clone().addScaledVector(right,(l+r)/2+(rightMargin-left)*height/(2*h))
      .addScaledVector(up,(b+top)/2-height*(small?.225:.055))
    if(instant){place(center,dir,height);return}
    tween={start:performance.now(),origin:controls.target.clone(),center,initial:viewHeight(),height,dir}
  }
  function fold(){
    tween=null
    hideTip()
    update()
    const dir=cameraDir(s.view,direction())
    if(focused)localView(focused,true,dir)
    else fit(dir)
  }
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight
    dpr=min(devicePixelRatio,2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w,h,false)
    overlay.width=w*dpr;overlay.height=h*dpr
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ortho.left=-w/h;ortho.right=w/h
    perspective.aspect=w/h
    ortho.updateProjectionMatrix();perspective.updateProjectionMatrix()
    if(s.size){
      arrows.update(edges,s,w,h)
      if(focused)localView(focused,true)
      else fit()
    }
  }
  resize()
  window.addEventListener('resize',resize)
  const proj=v()
  function project(p,dest=proj){
    dest.copy(p).project(camera)
    dest.x=(dest.x+1)*w*.5
    dest.y=(1-dest.y)*h*.5
    return dest
  }
  function axis(){
    const c=$('axes').getContext('2d')
    c.setTransform(2,0,0,2,0,0)
    c.clearRect(0,0,108,100)
    const inv=camera.quaternion.clone().invert()
    const protons=active==='neutron'&&!s.excess
    const axes=active==='chart'?['N','Z','']:['X','Y',s.excess?'Δ':protons?'Z':'N']
    const dirs=[v(1,0,0),v(0,1,0),v(0,0,protons?-1:1)].map((p,i)=>({p:p.applyQuaternion(inv),i})).sort((a,b)=>a.p.z-b.p.z)
    c.translate(54,50)
    c.lineWidth=1.6;c.textAlign='center';c.textBaseline='middle';c.font='bold 10px Inter'
    for(const {p,i} of dirs){
      if(abs(p.z)>.995)continue
      const col=['#f28886','#75e3aa','#77aafa'][i]
      const x=p.x*33,y=-p.y*33
      c.strokeStyle=col;c.fillStyle=col
      c.globalAlpha=.3;c.beginPath();c.moveTo(-x,-y);c.lineTo(0,0);c.stroke()
      c.beginPath();c.arc(-x,-y,3,0,7);c.fill()
      c.globalAlpha=1;c.beginPath();c.moveTo(0,0);c.lineTo(x,y);c.stroke()
      c.beginPath();c.arc(x,y,9,0,7);c.fill()
      c.fillStyle='#0c1521'
      c.fillText(axes[i],x,y)
    }
  }
  const used=[]
  function drawLabels(){
    ctx.clearRect(0,0,w,h)
    ctx.textAlign='center';ctx.textBaseline='middle'
    const scale=h/viewHeight()
    for(const n of nodes)project(n.pos,n.screen)
    if(s.grid&&gridStrength>.45){
      ctx.globalAlpha=min(1,(gridStrength-.45)*3)
      for(const {p,text,title} of ticks){
        const {x,y}=project(p)
        ctx.fillStyle=title?'#b1c0d2':'#8295ab'
        ctx.font=(title?'550 11px':'10px')+' Inter'
        ctx.fillText(text,x,y)
      }
      ctx.globalAlpha=1
    }
    used.length=0
    function label(n,text,focus,closed=false){
      if(!n.visible&&!focus)return
      const p=n.screen
      if(abs(p.z)>1||p.x<6||p.x>w-6||p.y<5||p.y>h-5)return
      const x=p.x,y=p.y-scale*n.size*.62-(focus?16:11)
      const gap=focus?58:closed?50:clamp(280/scale,active==='neutron'?42:29,70)
      if(used.some(q=>abs(q.x-x)<max(gap,q.gap)&&abs(q.y-y)<(focus||closed?18:gap*.73)))return
      used.push({x,y,gap})
      ctx.font=focus?'600 12px Inter':'550 11px Inter'
      if(focus){
        ctx.fillStyle='#0d1624ef'
        ctx.beginPath();ctx.roundRect(x-29,y-10,58,20,5);ctx.fill()
      }
      ctx.lineWidth=3.2;ctx.strokeStyle='#0a111def';ctx.lineJoin='round'
      ctx.strokeText(text,x,y)
      ctx.fillStyle=focus?'#fff':closed?'#67e5d4':'#d0dbea'
      ctx.fillText(text,x,y)
    }
    if(s.selected){
      const p=s.selected.screen
      if(abs(p.z)<=1){
        ctx.strokeStyle='#e6ffff';ctx.lineWidth=1.5
        ctx.beginPath();ctx.arc(p.x,p.y,max(7,scale*s.selected.size*.84),0,7);ctx.stroke()
      }
      if(s.symbols){
        label(s.selected,s.selected.label,true)
        for(const n of nodes)if(n.related&&n!==s.selected)label(n,n.label,true)
      }
    }else if(s.symbols){
      const neutron=active==='neutron', key=neutron?'n':'z'
      const groups=neutron?isotones:families
      function stackLabel(n,closed){
        const anchor=n.visible?n:nodes.find(x=>x[key]===n[key]&&x.visible)
        if(!anchor)return
        const text=neutron?'N='+n.n:closed?n.e.symbol+' · Z='+n.z:n.e.symbol
        label(anchor,text,false,closed)
      }
      // Give conventional closures first choice of label space.
      const ends=closures[active]||[]
      for(const n of groups)if(ends.includes(n[key]))stackLabel(n,true)
      for(const n of groups)if(!ends.includes(n[key]))stackLabel(n,false)
    }
    axis()
  }
  // Screen-space picking uses the same projections as the text layer.
  function pick(evt){
    const {offsetX:x,offsetY:y}=evt
    const scale=h/viewHeight()
    let found=null,best=Infinity
    if(s.cubes){
      for(const n of nodes){
        const p=n.screen
        if(!n.visible||abs(p.z)>1)continue
        const dist=Math.hypot(p.x-x,p.y-y)
        if(dist<=max(4,scale*n.size*.72)&&dist<best){found=n;best=dist}
      }
    }else if(s.arrows){
      for(const e of edges){
        if(!e.visible)continue
        const a=e.node.screen,b=e.child.screen
        const dx=b.x-a.x,dy=b.y-a.y
        const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1)
        const dist=Math.hypot(x-a.x-t*dx,y-a.y-t*dy)
        if(dist<5&&dist<best){found=e.node;best=dist}
      }
    }
    return found
  }
  let down
  const tip=$('tooltip')
  function hideTip(){tip.hidden=true;canvas.style.cursor=''}
  canvas.addEventListener('pointerdown',e=>{hideTip();down=[e.clientX,e.clientY]})
  canvas.addEventListener('pointerup',e=>{
    if(!down||e.button!==0||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return
    const n=pick(e)
    if(n||s.selected)select(n)
  })
  canvas.addEventListener('pointerleave',hideTip)
  canvas.addEventListener('pointermove',e=>{
    if(e.buttons||e.pointerType==='touch')return
    const n=pick(e)
    if(!n)return hideTip()
    canvas.style.cursor='pointer'
    tip.innerHTML='<strong style="color:'+n.color+'">'+n.label+'</strong><span>'+n.life+'</span>'
    tip.hidden=false
    tip.style.left=clamp(e.offsetX+15,2,w-tip.offsetWidth-6)+'px'
    tip.style.top=max(6,e.offsetY-46)+'px'
  })
  function frame(now){
    requestAnimationFrame(frame)
    if(tween){
      const {origin,center,initial,height,dir,start}=tween
      const t=clamp((now-start)/620,0,1), f=t*t*(3-2*t)
      place(origin.clone().lerp(center,f),dir,mix(initial,height,f))
      if(t===1)tween=null
    }
    controls.update()
    if(!dirty)return
    renderer.render(scene,camera)
    drawLabels()
    dirty=false
  }
  requestAnimationFrame(frame)
  return {update,fold,fit:()=>fit(),reset,focus:n=>localView(n,false),
    reframe(){if(focused)localView(focused,true);else fit()},
    unfocus(){focused=tween=null},
    zoom(k){fitted=false;tween=null;setHeight(viewHeight()/k)},
    camera(p){
      const height=viewHeight(), dir=direction()
      camera=p?perspective:ortho
      controls.object=camera
      if(fitted)fit(dir)
      else place(controls.target,dir,height)
    }
  }
}
