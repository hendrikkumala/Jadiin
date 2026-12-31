// Suara tetap per tokoh
const {siap}=require('./siap.js');const fs=require('fs');(async()=>{const x=await siap(4);global.X=x;const {p,U,S,proyek,m,ok,ep,selesai,diam}=x;
const FISH={prov:'openrouter',id:'fish-audio/s3-pro:free',nama:'Fish Audio S3 Pro',kat:0,harga:'$0'};m.dialog=true;
await proyek(FISH);await p.evaluate(()=>{const l=JSON.parse(localStorage['jadiin.projects']);l[0].ucap=true;l[0].foto={};l[0].episode=[];localStorage['jadiin.projects']=JSON.stringify(l)});await p.goto(U+'#/p/px');await p.reload();
await p.click('text=Episode baru');await p.waitForSelector('#untuk',{state:'attached'});await p.fill('#ide','Oyen takut air');await p.locator('button.utama:text-is("Jadiin")').first().click();const pi=p.locator('button:text-is("Pilih ini")').first();await pi.waitFor({timeout:4000}).then(()=>pi.click()).catch(()=>{});
await p.waitForSelector('text=Ceritanya oke',{timeout:15000});await diam().catch(()=>{});
let e=(await ep()).episode[0];ok('dialog tersimpan',e.cerita.adegan[1].ucap[1].siapa=='Oyen'&&e.cerita.adegan[1].narasi.endsWith('aku takut air.'));ok('adegan tanpa tokoh tetap narasi',!e.cerita.adegan[0].ucap);
await p.evaluate(()=>{});await p.screenshot({path:S+'/s1.png',fullPage:true});
await p.click('text=Ceritanya oke');await p.waitForSelector('.suaratokoh');await p.waitForTimeout(500);
ok('3 kartu suara',await p.locator('.suaratokoh').count()==3);ok('keterangan suara dari Penulis',(await p.locator('.suaratokoh input').evaluateAll(l=>l.map(i=>i.value))).join().includes('nenek tua'));
await p.screenshot({path:S+'/s2.png',fullPage:true});
await p.evaluate(async()=>{const F=await import('/js/foto.js');const l=JSON.parse(localStorage['jadiin.projects']);const id=(await new Promise(r=>{const q=indexedDB.open('jadiin-gambar',1);q.onsuccess=()=>{const g=q.result.transaction('foto').objectStore('foto').getAllKeys();g.onsuccess=()=>r(g.result)}}))[0];l[0].foto={oyen:{id,dari:'e1'},nenek:{id,dari:'e1'}};l[0].episode[0].cerita.adegan.forEach(a=>a.foto=id);localStorage['jadiin.projects']=JSON.stringify(l)});await p.reload();await p.waitForSelector('.suaratokoh');
ok('belum bisa disetujui tanpa suara',await p.locator('button:has-text("Karakternya oke")').count()==0);
m.suara=[];await p.click('button:has-text("contoh suara (")',{timeout:1500}).catch(()=>p.click('button:has-text("Buat 3 contoh suara")'));await p.waitForSelector('button:has-text("Karakternya oke")',{timeout:15000});await diam().catch(()=>{});
ok('3 contoh dibuat',m.suara.length==3);ok('contoh memakai arahan sendiri',new Set(m.suara.map(s=>s.js.instructions)).size==3&&m.suara.some(s=>/nenek tua/.test(s.js.instructions)));ok('contoh tanpa acuan',m.suara.every(s=>!s.js.input_references));
let d=await ep();ok('belum terkunci sebelum disetujui',!d.suara.oyen.ok&&!d.suara.nenek.ok);await p.screenshot({path:S+'/s3.png',fullPage:true});
await p.click('text=Karakternya oke');d=await ep();ok('terkunci setelah disetujui',d.suara.oyen.ok&&d.suara.nenek.ok&&d.narator.ok);ok('riwayat suara',d.buku.riwayat.some(r=>r.teks=='Suara Nenek disetujui'));
await p.evaluate(()=>{const l=JSON.parse(localStorage['jadiin.projects']);l[0].episode[0].gambarOk=true;localStorage['jadiin.projects']=JSON.stringify(l)});await p.reload();await p.waitForSelector('text=Buat semua suara');
m.suara=[];await p.click('text=Buat semua suara');await p.waitForSelector('text=Semua adegan sudah bersuara',{timeout:30000});d=await ep();
const dg=m.suara.filter(s=>/takut air/.test(s.js.input));ok('tiap ucapan satu permintaan (4 narator + 3 dialog x2)',m.suara.length==10);
const ac=t=>JSON.stringify(m.suara.find(s=>s.js.input.includes(t)).js.input_references||'').length;ok('semua memakai acuan',m.suara.every(s=>s.js.input_references?.length==2));
ok('tokoh memakai acuannya sendiri',dg.filter(s=>s.js.input_references[1].text.includes('namaku Oyen')).length==2&&dg.filter(s=>s.js.input_references[1].text.includes('namaku Nenek')).length==1);ok('tokoh dijaga suaranya',dg.every(s=>/^Keep exactly the same voice.*(anak|nenek)/.test(s.js.instructions)));
const a1=d.episode[0].cerita.adegan[1];ok('rekaman gabungan',a1.suara.teks.includes('Oyen: Maaf')&&a1.suara.kata.length==16);ok('waktu kata urut',a1.suara.kata.every((k,i,l)=>!i||k[1]>=l[i-1][1]));ok('model terkunci',d.narator.tetap&&d.narator.model=='openrouter/fish-audio/s3-pro:free');
await p.screenshot({path:S+'/s4.png',fullPage:true});
// ganti model Narator di Tim: proyek tetap memakai yang lama
await p.evaluate(()=>{const t=JSON.parse(localStorage['jadiin.tim']);t.pilih.narator={prov:'openrouter',id:'google/gemini-3.8-flash-tts',nama:'Gemini TTS',kat:2,harga:'x',biaya:.01};localStorage['jadiin.tim']=JSON.stringify(t)});await p.reload();await p.waitForSelector('text=/tetap memakai/');await p.screenshot({path:S+'/s5.png',fullPage:true});
m.suara=[];await p.locator('.adegan > button, .lembar button').nth(1).click().catch(()=>{});await p.locator('button:has-text("Bacakan ulang")').first().click();await p.waitForTimeout(700);await diam().catch(()=>{});ok('tetap model lama',m.suara.length>0&&m.suara.every(s=>s.js.model=='fish-audio/s3-pro:free'));
await p.click('button:has-text("Ganti ke Gemini TTS")');await p.waitForSelector('dialog[open]');ok('konfirmasi menyebut dampaknya',/adegan harus dibacakan ulang/.test(await p.innerText('dialog')));await p.click('dialog button:has-text("Ganti semua suara")');await p.waitForTimeout(400);d=await ep();ok('semua kartu diulang',!d.suara.oyen.ok&&!d.suara.oyen.acuan&&d.suara.oyen.arah&&!d.episode[0].karakterOk&&d.episode[0].cerita.adegan.every(a=>!a.suara));await p.screenshot({path:S+'/s5b.png',fullPage:true});await p.click('text=Buka tahap Karakter');
await p.waitForSelector('.suaratokoh');await p.waitForTimeout(500);await p.screenshot({path:S+'/s6.png',fullPage:true});
m.suara=[];await p.click('button:has-text("Buat 3 contoh suara")');await p.waitForSelector('button:has-text("Karakternya oke")',{timeout:15000});await diam().catch(()=>{});ok('mesin berdaftar: 3 suara berbeda',new Set(m.suara.map(s=>s.js.voice)).size==3);
await p.click('text=Karakternya oke');d=await ep();ok('disetujui lagi',d.suara.oyen.ok&&d.narator.model.includes('gemini-3.8-flash-tts'));
// ganti satu suara
await p.goto(U+'#/p/px');await p.goto(U+'#/p/px/'+d.episode[0].id);await p.locator('.tahap >> text=Karakter').click();await p.waitForSelector('.suaratokoh');await p.locator('.suaratokoh >> text=Ganti suara').first().click();await p.waitForSelector('dialog[open]');ok('ganti suara minta konfirmasi',true);
await selesai()})().catch(async e=>{console.log('ERR',e.message.slice(0,300),e.stack.match(/t1\d.js:\d+/)?.[0],X.m.errs.join('|'),X.p.url());await X.p.screenshot({path:X.S+'/gagal-t16.png'});console.log((await X.p.innerText('body')).slice(0,900));process.exit(1)});
