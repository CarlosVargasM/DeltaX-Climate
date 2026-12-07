import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate} from '../advanced-analysis.mjs';
const r=(modelo,fecha,observado,predicho)=>({estacion:'A',variable:'lluvia',unidad:'mm',fuente:'fixture',modelo,fecha,observado:String(observado),predicho:String(predicho)});
test('common sample, exclusions and reference consistency',()=>{const data=[r('PARDIG','2026-01-01',10,12),r('PARDIG','2026-01-02',5,99),r('SatWeave','2026-01-01',10,9)];const x=evaluate(data);assert.equal(x[0].commonPairs,1);assert.equal(x[0].excludedPairs,1);assert.equal(x[0].mae,2);assert.equal(x[1].bias,-1);assert.throws(()=>evaluate([...data,r('B','2026-01-01',11,12)]),/contradictoria/);assert.equal(evaluate([data[0]])[0].mae,null);});
