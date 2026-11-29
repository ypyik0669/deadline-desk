'use strict';
const C=window.DeadlineDesk,$=id=>document.getElementById(id);
const ids=['name','a','alink','b','blink','cash','credit','zone'];
const example={
  name:'GenHacks',a:'2026-12-26 17:00 -05:00',alink:'https://genhacks-open.devpost.com/details/dates',
  b:'2026-12-26 05:00 Z',blink:'https://www.launchpanda.dev/vibe-jams/genhacks',
  cash:'CA$500 cash · 1st place',credit:'1st place also includes compute credits and memberships',zone:'Asia/Kuala_Lumpur'
};
let rows=[], selected=null, uid='';
function element(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e}
function invalidate(message='Your comparison will appear here.'){
  rows=[];selected=null;$('result').hidden=true;$('status').textContent=message;
  $('download').disabled=$('copy').disabled=true;$('fallback').hidden=true;
  $('error').hidden=true;ids.forEach(k=>{$(k).removeAttribute('aria-invalid');});
}
function invalid(id,message){
  const input=$(id);input.setAttribute('aria-invalid','true');$('error').hidden=false;
  $('error').textContent=(input.labels?.[0]?.textContent||'Input').replace(/\s*optional$/,'')+': '+message;input.focus();
}
function read(id,fn){
  try{return fn($(id).value);}catch(e){invalid(id,e.message);throw e;}
}
function status(){
  $('download').disabled=$('copy').disabled=selected===null;$('fallback').hidden=true;
  const {conflict,gapHours}=C.planner(rows[0],rows[1]);
  if (selected!==null) $('status').textContent=rows[selected].label+' selected. You can now copy the deadline or download an event.';
  else if(conflict) $('status').textContent='Dates disagree by '+Number(gapHours.toFixed(2))+' hours. Check both sources. Prefer the organizer if it controls the deadline, then select a source to export.';
  else $('status').textContent='Select the source you want to use.';
}
function compare(focus=true){
  invalidate();
  try {
    read('name',v=>{if(!v.trim())throw Error('Enter the event or opportunity name.');return v;});
    const primary={label:'Organizer',ms:read('a',C.parse),url:read('alink',C.safeUrl),raw:$('a').value.trim()};
    const second=$('b').value.trim();
    if(!second&&$('blink').value.trim())return invalid('b','Enter the date from your second source or remove its link.');
    const secondary=second?{label:'Second source',ms:read('b',C.parse),url:read('blink',C.safeUrl),raw:second}:null;
    rows=secondary?[primary,secondary]:[primary];
  } catch {return}
  const zone=$('zone').value;
  uid=(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2))+'@deadline-desk.local';
  const conflict=C.planner(rows[0],rows[1]).conflict;
  const nodes=rows.map((row,i)=>{
    const div=element('div');div.className='card';
    const label=element('label');const radio=element('input');radio.type='radio';radio.name='source';radio.value=String(i);
    radio.checked=!conflict&&i===0;radio.addEventListener('change',()=>{selected=i;status();});
    label.append(radio,document.createTextNode(row.label+(i===0?' · primary':'')));
    const time=element('time',C.format(row.ms,zone));time.dateTime=new Date(row.ms).toISOString();
    div.append(label,time,element('p','As entered: '+row.raw));
    if(row.url){const link=element('a','Open '+row.label.toLowerCase());link.href=row.url;link.target='_blank';link.rel='noopener noreferrer';div.append(link);}
    return div;
  });
  $('cards').replaceChildren(...nodes);
  $('awards').replaceChildren(...[['Cash award','cash'],['Credits & perks','credit']].map(([label,id])=>{
    const box=element('div');box.append(element('b',label),document.createTextNode($(id).value.trim()||'Not recorded'));return box;
  }));
  $('result').hidden=false;selected=conflict?null:0;status();if(focus)$('resultTitle').focus();
}
$('checker').addEventListener('submit',e=>{e.preventDefault();compare();});
ids.forEach(id=>$(id).addEventListener('input',()=>invalidate('Inputs changed. Compare again to refresh the result.')));
$('sample').addEventListener('click',()=>{
  if(!Object.entries(example).every(([id,value])=>$(id).value===value) &&
     ids.filter(id=>id!=='zone').some(id=>$(id).value.trim()) &&
     !window.confirm('Replace the current inputs with the GenHacks example?')) return;
  Object.entries(example).forEach(([id,v])=>{$(id).value=v;}); compare();
});
$('clear').addEventListener('click',()=>{$('checker').reset();invalidate();$('name').focus();});
$('download').addEventListener('click',()=>{
  if(selected===null)return;
  const row=rows[selected];
  const data=C.calendar({title:$('name').value.trim(),source:row.label,ms:row.ms,url:row.url,uid});
  const object=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));
  const link=element('a');link.href=object;link.download='deadline.ics';document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(object),2000);
  $('status').textContent='Calendar file downloaded. Import it in your calendar app and check the time there.';
});
$('copy').addEventListener('click',async()=>{
  if(selected===null)return;
  const row=rows[selected],zone=$('zone').value;
  const copy=$('name').value.trim()+' — '+C.format(row.ms,zone)+' ('+zone+')'+(row.url?'\n'+row.url:'');
  try{await navigator.clipboard.writeText(copy);$('status').textContent='Deadline and source copied.';}
  catch {$('fallback').value=copy;$('fallback').hidden=false;$('fallback').focus();$('fallback').select();$('status').textContent='Clipboard unavailable. Copy the selected text manually.';}
});
