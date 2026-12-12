import {queryRegional} from '../docs/regional-climate.mjs';
import {writeFile} from 'node:fs/promises';
const points={SLV:[-88.79,13.64],PER:[-79.84,-6.77],DOM:[-71.23,18.81],PAN:[-80.43,7.96]},results=[];
for(const [country,[x,y]] of Object.entries(points)){
 try{let r=await queryRegional('rain',[x-.5,y-.5,x+.5,y+.5],{year:2024,month:4});if(!r.rows.some(p=>Number.isFinite(p.value)))throw Error('No valid grid cell');results.push({country,...r})}catch(e){results.push({country,error:String(e)})}
}
await writeFile('regional-live.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));if(results.some(r=>r.error))process.exitCode=1;
