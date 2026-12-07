import {evaluate} from './advanced-analysis.mjs';
import {parseCsv,encodeCsv} from './csv.mjs';
const config={"title":"Comparación de modelos sobre muestra común","note":"Compara modelos únicamente para la misma estación, variable, unidad, fecha y valor observado. Utiliza el archivo de pares disponible en la sección anterior; no mezcla variables ni fechas.","fields":[],"labels":{"station":"Estación","variable":"Variable","unit":"Unidad","model":"Modelo","availablePairs":"Pares disponibles","commonPairs":"Pares comunes","excludedPairs":"Pares excluidos","dates":"Fechas comunes","mae":"MAE","rmse":"RMSE","bias":"Sesgo","sources":"Fuentes","status":"Estado"}};
const $=id=>document.getElementById(id),country=$('country'),status=$('advanced-status'),tbody=$('advanced-rows'),headers=$('advanced-head'),download=$('advanced-export');
let inputs=[],results=[],revision=0;
const keys=Object.keys(config.labels);
const columns=['País',...Object.values(config.labels)];
for(const label of columns){const th=document.createElement('th');th.textContent=label;headers.append(th);}
function render(){
 tbody.replaceChildren();
 for(const r of results.slice(0,500)){const tr=document.createElement('tr');for(const v of [country.value,...keys.map(k=>r[k])]){const td=document.createElement('td');td.textContent=v==null?'Sin dato':typeof v==='number'?v.toLocaleString('es',{maximumFractionDigits:4}):v;tr.append(td);}tbody.append(tr);}
 download.disabled=!results.length;
}
function clear(){revision++;inputs=[];results=[];status.textContent='';render();}
country.addEventListener('change',clear);$('advanced-clear').addEventListener('click',clear);
$('file').addEventListener('change',clear);
$('advanced-run').addEventListener('click',async()=>{
 const token=++revision;
 results=[];render();status.textContent='Procesando muestra común…';
 try{const file=$('file').files[0];if(!file||file.size>5_000_000)throw Error('Selecciona el CSV de pares de hasta 5 MB en la sección anterior.');
 const content=await file.text();if(token!==revision)return;
 const pairs=parseCsv(content,document.body.dataset.columns.split(','));
 results=evaluate(pairs);render();status.textContent=results.length+' resultados por modelo; se muestran únicamente métricas de fechas comunes.';
 }catch(e){if(token===revision)status.textContent=e.message;}
});
download.addEventListener('click',()=>{if(!results.length)return;const csv=encodeCsv([columns,...results.map(r=>[country.value,...keys.map(k=>r[k]??'')])]);const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='DeltaX-Climate-analisis-avanzado.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
