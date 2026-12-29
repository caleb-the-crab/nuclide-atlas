import * as T from 'three'
import {isomerColor} from './nuclides.js'

// Draw only the twelve physical cube edges, with the same depth test as
// the faces. A single instanced draw covers all marked states.
export function makeOutlines(box,count){
  const geometry=new T.InstancedBufferGeometry()
  geometry.setAttribute('position',new T.EdgesGeometry(box).getAttribute('position'))
  const boxes=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
  const strengths=new T.InstancedBufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('box',boxes)
  geometry.setAttribute('strength',strengths)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{tint:{value:new T.Color(isomerColor).convertLinearToSRGB()},viewportHeight:{value:1}},
    vertexShader:`
      attribute vec4 box;
      attribute float strength;
      uniform float viewportHeight;
      varying float alpha;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(box.xyz+position*box.w*1.008,1.);
        // At overview scale the twelve edges can cover the whole face.
        float pixels=.5*viewportHeight*projectionMatrix[1][1]*box.w/max(gl_Position.w,.01);
        alpha=strength*mix(.1,1.,smoothstep(3.,12.,pixels));
      }`,
    fragmentShader:`
      uniform vec3 tint;
      varying float alpha;
      void main(){gl_FragColor=vec4(tint,alpha);}`
  })
  const mesh=new T.LineSegments(geometry,material)
  mesh.frustumCulled=false
  mesh.renderOrder=2
  return {
    mesh,
    resize(height){material.uniforms.viewportHeight.value=height},
    reset(){geometry.instanceCount=0},
    add(n,strength){
      const id=geometry.instanceCount++
      boxes.setXYZW(id,n.pos.x,n.pos.y,n.pos.z,n.size)
      strengths.setX(id,strength)
    },
    commit(){boxes.needsUpdate=strengths.needsUpdate=true}
  }
}
