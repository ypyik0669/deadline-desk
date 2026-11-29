(function (root) {
  'use strict';
  function parse(value) {
    const m = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)\s*(Z|[+-]\d\d:\d\d)$/i.exec(value.trim());
    if (!m) throw Error('Use YYYY-MM-DD HH:mm with Z or an offset, e.g. 2026-12-26 17:00 -05:00. Do not guess an offset from an ambiguous abbreviation.');
    const [,y,mo,d,h,min,zone] = m;
    const base = new Date(0);
    base.setUTCFullYear(+y,+mo-1,+d);
    base.setUTCHours(+h,+min,0,0);
    if (+y<1900 || +y>2099 || base.getUTCFullYear()!==+y || base.getUTCMonth()!==+mo-1 || base.getUTCDate()!==+d || base.getUTCHours()!==+h || base.getUTCMinutes()!==+min) throw Error('This date or time does not exist. Check the day and use a 24-hour clock.');
    let offset=0;
    if (zone.toUpperCase()!=='Z') {
      const hr=+zone.slice(1,3),mi=+zone.slice(4);
      if (hr>14 || mi>59 || (hr===14 && mi) || zone==='-00:00') throw Error('Enter a known UTC offset between −14:00 and +14:00.');
      offset=(hr*60+mi)*(zone[0]==='-'?-1:1);
    }
    return base.getTime()-offset*60000;
  }
  function safeUrl(value) {
    if (!value.trim()) return '';
    let u;
    try {u=new URL(value.trim())} catch {}
    if (!u || !['https:','http:'].includes(u.protocol) || u.username || u.password) throw Error('Use a public http or https source URL without credentials.');
    return u.href;
  }
  const planner=(a,b)=>({conflict:!!b&&a.ms!==b.ms, gapHours:b?Math.abs(a.ms-b.ms)/3600000:0});
  const format=(ms,zone='Asia/Kuala_Lumpur')=>new Intl.DateTimeFormat('en-GB',{timeZone:zone,dateStyle:'medium',timeStyle:'short',hourCycle:'h23'}).format(ms);
  const icsTime=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
  const escape=s=>s.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c).replace(/[\u0000-\u001f\u007f]/g,'');
  function fold(s) {
    let line='',size=0,lines=[];
    for (const ch of s) {
      const n=new TextEncoder().encode(ch).length;
      if(size+n>75){lines.push(line);line=' ';size=1;}
      line+=ch;size+=n;
    }
    return [...lines,line].join('\r\n');
  }
  function calendar({title,source,ms,url,uid,now=Date.now()}) {
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Deadline Desk//Opportunity Check//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+escape(uid),'DTSTAMP:'+icsTime(now),'DTSTART:'+icsTime(ms),'SUMMARY:'+escape(title+' — submission deadline'),'DESCRIPTION:'+escape('Selected source: '+source+(url?'\nCheck for changes: '+url:'')),'END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
  }
  const api={parse,safeUrl,planner,format,calendar};
  if(typeof module==='object') module.exports=api; else root.DeadlineDesk=api;
})(globalThis);
