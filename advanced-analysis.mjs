// Fair comparison: only dates observed by all models, with identical reference values.
import {label,number} from './csv.mjs';
export function evaluate(input){
 const groups=new Map();
 input.forEach((r,i)=>{
  const station=label(r,'estacion',i),variable=label(r,'variable',i),unit=label(r,'unidad',i),model=label(r,'modelo',i),date=label(r,'fecha',i),source=label(r,'fuente',i);
  const observed=number(r,'observado',i,{min:-Infinity}),predicted=number(r,'predicho',i,{min:-Infinity});
  const key=JSON.stringify([station,variable,unit]),g=groups.get(key)??{station,variable,unit,models:new Map(),references:new Map()};
  if(g.references.has(date)&&g.references.get(date)!==observed)throw Error('Observación de referencia contradictoria para '+station+' '+date);
  g.references.set(date,observed);
  const series=g.models.get(model)??new Map();if(series.has(date))throw Error('Predicción duplicada');
  series.set(date,{error:predicted-observed,source});g.models.set(model,series);groups.set(key,g);
 });
 return [...groups.values()].flatMap(g=>{
  const models=[...g.models.entries()],common=models.length<2?[]:[...g.references.keys()].filter(d=>models.every(([,s])=>s.has(d))).sort();
  return models.map(([model,series])=>{
   const errors=common.map(d=>series.get(d).error),n=errors.length;
   return {station:g.station,variable:g.variable,unit:g.unit,model,availablePairs:series.size,commonPairs:n,excludedPairs:series.size-n,dates:common.join(' / '),mae:n?errors.reduce((s,x)=>s+Math.abs(x),0)/n:null,rmse:n?Math.sqrt(errors.reduce((s,x)=>s+x*x,0)/n):null,bias:n?errors.reduce((s,x)=>s+x,0)/n:null,sources:[...new Set(common.map(d=>series.get(d).source))].join(' | '),status:n?'Comparable en muestra común':'Sin muestra común'};
  });
 });
}
