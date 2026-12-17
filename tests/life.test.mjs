import test from 'node:test';
import assert from 'node:assert/strict';
import {wealth,interval} from '../lib/life-math.mjs';
test('separate currencies and avoid counting savings earmarks twice',()=>{
 const a=(kind,amount,currency='QAR')=>({kind,amount,currency});
 assert.equal(wealth([a('asset',500),a('saving',200),a('debt',100),a('investment',10),a('asset',900,'TND')],'QAR').net,410);
});
test('calendar handles leap years, cross-year weeks and month ends',()=>{
 assert.deepEqual(interval('2028-02-29','Month'),['2028-02-01','2028-03-01']);
 assert.deepEqual(interval('2027-01-01','Week'),['2026-12-28','2027-01-04']);
 assert.deepEqual(interval('2026-12-31','Month',1),['2027-01-01','2027-02-01']);
});