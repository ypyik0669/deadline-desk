const test=require('node:test'),a=require('node:assert/strict'), c=require('./core');
const o=c.parse('2026-12-26 17:00 -05:00'),d=c.parse('2026-12-26 05:00 Z');
test('verified organizer and directory close at different instants',()=>{
 a.equal(c.format(o),'27 Dec 2026, 06:00');a.equal(c.format(d),'26 Dec 2026, 13:00');a.deepEqual(c.planner({ms:o},{ms:d}),{conflict:true,gapHours:17});
});
test('same instant, different offsets is not a conflict',()=>a.equal(c.planner({ms:o},{ms:c.parse('2026-12-27 06:00 +08:00')}).conflict,false));
test('one source is enough to export',()=>a.deepEqual(c.planner({ms:o},null),{conflict:false,gapHours:0}));
test('DST fold requires an explicit offset and represents both choices',()=>{a.throws(()=>c.parse('2026-11-01 01:30 ET'));a.equal(c.parse('2026-11-01 01:30 -05:00')-c.parse('2026-11-01 01:30 -04:00'),3600000)});
test('invalid dates, hours, offsets fail rather than silently normalizing',()=>{for(const t of ['2026-02-29 12:00 Z','2026-12-24 24:00 Z','2026-12-24 12:60 Z','2026-12-24 12:00 +14:01','2026-12-24 12:00 -00:00','2026-00-01 12:00 Z'])a.throws(()=>c.parse(t));a.doesNotThrow(()=>c.parse('2028-02-29 12:00 Z'))});
test('source links are limited to safe URL schemes',()=>{a.equal(c.safeUrl(''),'');a.throws(()=>c.safeUrl('javascript:alert(1)'));a.throws(()=>c.safeUrl('https://alice:pw@example.org'));a.equal(c.safeUrl('https://example.org'),'https://example.org/')});
test('export has one UTC event and safely folds UTF-8',()=>{const s=c.calendar({title:'机'.repeat(55)+'; name,with\nline',source:'Organizer',url:'https://example.org',ms:o,uid:'fixed',now:o});for(const l of s.split('\r\n'))a.ok(Buffer.byteLength(l)<=75);const u=s.replace(/\r\n /g,'');a.match(u,/DTSTART:20261226T220000Z\r\n/);a.equal(u.match(/BEGIN:VEVENT/g).length,1);a.ok(u.includes('\\; name\\,with\\nline'));a.ok(u.includes('https://example.org'));a.ok(!u.replaceAll('\r\n','').includes('\n'));});
