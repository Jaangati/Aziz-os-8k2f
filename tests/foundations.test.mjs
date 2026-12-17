import test from 'node:test';
import assert from 'node:assert/strict';
import {seal,openArchive} from '../lib/archive.mjs';
import {makeBackup} from '../lib/backup.mjs';
import {relationships} from '../lib/relationships.mjs';
const pass='example passphrase for tests';
const sample=await makeBackup({entries:[{id:crypto.randomUUID(),kind:'document',data:{size:3,title:'private sample'}}]},async()=>new Uint8Array([1,2,3]));
test('encrypted document round trip and randomized salt',async()=>{
 const file=await seal(sample,pass);
 assert.deepEqual((await openArchive(file,pass)).archive,sample);
 assert.notDeepEqual(await file.arrayBuffer(),await (await seal(sample,pass)).arrayBuffer());
 assert.equal((await file.text()).includes('private sample'),false);
});
test('wrong key, damaged ciphertext and short password fail',async()=>{
 const file=await seal(sample,pass);
 await assert.rejects(openArchive(file,pass+'!'));
 await assert.rejects(openArchive(file.slice(0,-1),pass));
 await assert.rejects(seal(sample,'short'));
});
test('legacy JSON remains readable and corrupt documents fail verification',async()=>{
 const read=a=>openArchive(new Blob([JSON.stringify(a)]),'');
 assert.equal((await read(sample)).encrypted,false);
 const broken=structuredClone(sample);broken.files[0].base64='AAAA';
 await assert.rejects(read(broken));
});
test('receipt pair counted once and missing introductions flagged',()=>{
 const graph=relationships([{id:'a',kind:'transaction',data:{receipt_id:'b'}},{id:'b',kind:'receipt',data:{transaction_id:'a'}},{id:'c',kind:'person',data:{introduced_by:['a','missing','d']}},{id:'d',kind:'person',data:{}}]);
 assert.equal(graph.edges.length,2);assert.equal(graph.unresolved.length,2);
});