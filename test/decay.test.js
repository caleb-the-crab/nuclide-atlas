import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {isTransition,traceDecay} from '../src/decay.js'

test('U-238 highlights both parents and successive daughters on multiple branches',()=>{
  const {rows,elements}=JSON.parse(readFileSync(new URL('../public/data.json',import.meta.url)))
  const nodes=rows.map(([z,n])=>({label:elements[z].symbol+'-'+(z+n),out:[],parents:[]}))
  for(const [id,row] of rows.entries()){
    const node=nodes[id]
    for(const [,to,p,,op] of row[6]){
      const edge={node,child:nodes[to],p,op}
      node.out.push(edge)
      if(isTransition(edge))edge.child.parents.push(edge)
    }
  }
  const chain=traceDecay(nodes.find(n=>n.label==='U-238'))
  const labels=new Set([...chain.nodes].map(n=>n.label))
  for(const label of ['Pa-238','Pu-242','U-238','Th-234','Pa-234','U-234','Ra-226','Pb-206','Pb-208']){
    assert.ok(labels.has(label),label)
  }
  const incoming=[...chain.edges].filter(e=>e.child.label==='U-234')
  assert.deepEqual(incoming.map(e=>e.node.label).sort(),['Pa-234','Pu-238'])
})

test('a parent contributes only its edge to the selection, even for a stable selection',()=>{
  const stable={out:[],parents:[]},parent={out:[],parents:[]}
  const incoming={node:parent,child:stable}
  parent.out.push(incoming,{node:parent,child:{out:[]}})
  parent.parents.push({node:{out:[]},child:parent})
  stable.parents.push(incoming)
  const chain=traceDecay(stable)
  assert.deepEqual([...chain.nodes],[stable,parent])
  assert.deepEqual([...chain.edges],[incoming])
})

test('loops terminate, parallel transitions survive and limits and unmapped decays are skipped',()=>{
  const a={out:[],parents:[]},b={out:[],parents:[]},c={out:[]}
  const first={node:a,child:b},second={node:a,child:b},back={node:b,child:a}
  a.out.push(first,second,{node:a,child:c,op:'<'})
  b.out.push(back,{node:b,child:c,op:'>'},{node:b,child:undefined})
  const chain=traceDecay(a)
  assert.deepEqual([...chain.nodes],[a,b])
  assert.deepEqual([...chain.edges],[first,second,back])
})
