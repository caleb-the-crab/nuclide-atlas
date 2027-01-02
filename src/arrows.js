import * as T from 'three'
import {dashed} from './decay.js'

// One instanced, camera-facing ribbon and triangle per transition.
// Trim in view space so even short, edge-on paths keep a visible head.
export function makeArrows(max) {
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([
    0,-1,0, 0,1,0, 1,1,0, 1,-1,0, 1,-1,1, 1,1,1, 2,0,1
  ],3))
  geo.setIndex([0,1,2,2,3,0,4,5,6])
  for(const key of ['tail','tip','tint','params'])
    geo.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(max*4),4).setUsage(T.DynamicDrawUsage))
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{viewport:{value:new T.Vector2()}},
    vertexShader:`
      attribute vec4 tail,tip,tint,params;
      uniform vec2 viewport;
      varying vec4 color;
      varying float distanceAlong, dashed;
      void main(){
        vec4 a=projectionMatrix*modelViewMatrix*vec4(tail.xyz,1.);
        vec4 b=projectionMatrix*modelViewMatrix*vec4(tip.xyz,1.);
        if(min(a.w,b.w)<0.01){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec2 line=(b.xy/b.w-a.xy/a.w)*viewport*.5;
        float len=max(length(line),.001);
        vec2 normal=vec2(-line.y,line.x)/len;
        float scale=projectionMatrix[1][1]*viewport.y/(a.w+b.w);
        float start=min(len*.31,tail.w*scale*.55);
        float end=len-min(len*.31,tip.w*scale*.55);
        float span=end-start;
        float radius=params.x*max(7.5,scale)*abs(params.z);
        float head=min(span*.43, max(2.8,radius*5.));
        float along=position.x==0.?start:(position.x==1.?end-head:end);
        float width=position.z==0.?min(radius,span*.12):min(head*.57,radius*3.);
        float offset=params.w*min(span*.17,scale*.18);
        vec4 clip=mix(a,b,along/len);
        clip.xy=(a.xy/a.w+(line*along/len+normal*(position.y*width+offset))*2./viewport)*clip.w;
        if(params.z<0.)clip.z=-.98*clip.w;
        gl_Position=clip;
        color=tint;
        distanceAlong=along;
        dashed=params.y*(1.-position.z);
      }`,
    fragmentShader:`
      varying vec4 color;
      varying float distanceAlong, dashed;
      void main(){
        if(dashed>.5 && mod(distanceAlong,5.)>2.6)discard;
        gl_FragColor=color;
      }`
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.frustumCulled=false
  mesh.renderOrder=3
  const rgb=new T.Color()
  const drawn=[]
  function update(edges,s,w,h){
    mat.uniforms.viewport.value.set(w,h)
    const {tail,tip,tint,params}=geo.attributes
    let count=0
    for(const e of edges){
      const {node:a,child:b,p,q}=e
      // Folded states have no independent endpoints. A hidden daughter
      // due to a lifetime filter still has a position, as in the chart.
      e.drawn=e.visible&&a.size>.001&&b.size>.001
      if(!e.drawn)continue
      drawn[count]=e
      const focus=s.chain?.edges.has(e)
      const side=n=>s.cubes&&n.visible?n.size:0
      tail.setXYZW(count,a.pos.x,a.pos.y,a.pos.z,side(a))
      tip.setXYZW(count,b.pos.x,b.pos.y,b.pos.z,side(b))
      rgb.set(e.color).convertLinearToSRGB()
      const floor=focus?.52:.13
      const alpha=p==null?(focus?.72:.35):floor+(1-floor)*Math.sqrt(p/100)
      const strength=focus?1:s.selected?.045:s.cubes?s.opacity:Math.min(1,2.15*s.opacity)
      tint.setXYZW(count,rgb.r,rgb.g,rgb.b,alpha*strength)
      const split=a.out.some(x=>x!==e&&x.child===b)
      const bypass=e.mode==='IT'&&a.m-b.m>1
      params.setXYZW(count,.024+.019*Math.sqrt(Math.min(25,(q||0)/1000)),dashed(e)?1:0,
        s.width*(focus?-1.65:1),bypass?2.8:split?(e.mode==='EC'||e.mode==='2G'?1:-1):0)
      count++
    }
    geo.instanceCount=count
    for(const attr of [tail,tip,tint,params])attr.needsUpdate=true
    return count
  }
  // Match the shader's trimmed, offset ribbon and tapered head in CSS pixels.
  // Screen Y points down, so the shader's positive normal points to (dy,-dx).
  function pick(x,y,projectionScale){
    const {tail,tip,params}=geo.attributes
    let found=null,best=Infinity,highlighted=false
    for(let i=0;i<geo.instanceCount;i++){
      const edge=drawn[i],a=edge.node.screen,b=edge.child.screen
      const width=params.getZ(i),focus=width<0
      if(Math.min(a.w,b.w)<.01)continue
      if(!focus&&(highlighted||Math.min(a.z,b.z)>1||Math.max(a.z,b.z)<-1))continue
      const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)
      if(len<.001)continue
      const scale=projectionScale/(a.w+b.w)
      const start=Math.min(len*.31,tail.getW(i)*scale*.55)
      const end=len-Math.min(len*.31,tip.getW(i)*scale*.55)
      const along=((x-a.x)*dx+(y-a.y)*dy)/len
      if(along<start-4||along>end+4)continue
      const span=end-start,offset=params.getW(i)*Math.min(span*.17,scale*.18)
      const across=Math.abs(((x-a.x)*dy-(y-a.y)*dx)/len-offset)
      const radius=params.getX(i)*Math.max(7.5,scale)*Math.abs(width)
      const head=Math.min(span*.43,Math.max(2.8,radius*5))
      const half=along<end-head?Math.min(radius,span*.12):
        Math.min(head*.57,radius*3)*Math.max(0,(end-along)/head)
      const dist=Math.hypot(across,Math.max(0,start-along,along-end))
      if(dist>half+4)continue
      if(focus&&!highlighted||dist<best){
        found=edge
        highlighted=focus
        best=dist
      }
    }
    return found
  }
  return {mesh,update,pick}
}
