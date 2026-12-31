import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createNetwork} from '../src/nuclides.js'

const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8')
const {rows,elements}=JSON.parse(read('data.json'))
const labels=createNetwork({rows,elements}).nodes.map(n=>n.label)
const record=label=>rows[labels.indexOf(label)]

test('each Guide example opens a nuclide in the bundled snapshot',()=>{
  const examples=[...read('index.html').matchAll(/<button class="example">([^<]+)<\/button>/g)]
  assert.ok(examples.length)
  for(const [,label] of examples)assert.ok(record(label),label)
})

test('the carbon lesson follows beta minus decay at constant mass number',()=>{
  assert.deepEqual(record('C-12').slice(0,3),[6,6,'stable'])
  const [z,n,seconds,,,,decays]=record('C-14')
  assert.deepEqual([z,n],[6,8])
  assert.equal(seconds,5697*365.25*86400)
  const [mode,to,pct,q]=decays[0]
  assert.deepEqual([mode,labels[to],pct],['B-','N-14',100])
  assert.deepEqual(rows[to].slice(0,2),[z+1,n-1])
  assert.equal(q.toFixed(1),'156.5')
})
