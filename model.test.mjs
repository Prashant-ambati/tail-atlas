import {drawdowns} from './model.mjs'
import assert from 'node:assert/strict'
assert.deepEqual(drawdowns([-.5],2,3,1,3),[.875,.875,.875])
assert.deepEqual(drawdowns([.1],1,5,42,2),[0,0])
const sample=()=>drawdowns([.1,-.05,-.3],2,10,17,100)
assert.deepEqual(sample(),sample())
assert.ok(sample().every((v,i,a)=>v>=0&&v<=1&&(!i||a[i-1]<=v)))
