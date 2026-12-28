// Proyek lengkap: dialog, kartu suara, buku
exports.isi=(p)=>p.evaluate(async()=>{const F=await import('/js/foto.js');const h=new Uint8Array(24044).fill(3);const {jadiWav}=await import('/js/narator.js');const w=()=>jadiWav(new Blob([new Int16Array(12000).fill(4000)]),24000);
const l=JSON.parse(localStorage['jadiin.projects']),q=l[0],e=q.episode[0];q.ucap=true;q.gerak='gambar';
const wajah=Object.values(q.foto)[0].id,b=await F.ambilFoto(wajah);
Object.assign(e.cerita,{karakter:[{nama:'Oyen',ciri:'kucing oranye gembul bersyal merah',ciri_en:'k',kunci_en:'k',sifat:'ceroboh',cara:'pendek',suara:'anak ceria',tinggi:40},{nama:'Nenek Sari Wijayakusuma',ciri:'nenek berkebaya',ciri_en:'k',kunci_en:'k',sifat:'sabar',cara:'lembut',suara:'nenek serak',tinggi:80}],buku:[]});
q.foto['nenek sari wijayakusuma']={id:await F.simpanFoto(b),dari:'e1'};q.tokoh=e.cerita.karakter;
e.cerita.adegan[1].ucap=[{siapa:'',teks:'Oyen menunduk.'},{siapa:'Oyen',teks:'Maaf, Nek!'}];e.cerita.adegan[1].narasi='Oyen menunduk. Maaf, Nek!';e.cerita.adegan[2].ucap=[{siapa:'Nenek Sari Wijayakusuma',teks:'Tidak apa-apa.'}];e.cerita.adegan[2].narasi='Tidak apa-apa.';
q.narator={model:'openrouter/fish-audio/s3-pro:free',m:{prov:'openrouter',id:'fish-audio/s3-pro:free',nama:'Fish Audio S3 Pro',kat:0,biaya:0},tetap:true,ok:true,arah:'hangat',acuan:{id:await F.simpanBerkas(w()),teks:'Halo'}};
q.suara={oyen:{arah:'anak ceria',acuan:{id:await F.simpanBerkas(w()),teks:'Halo oyen'},ok:true},'nenek sari wijayakusuma':{arah:'nenek serak',acuan:{id:await F.simpanBerkas(w()),teks:'Halo nek'},ok:false}};
q.buku={tokoh:{oyen:{sifat:'ceroboh sekali',cara:'pendek'}},dunia:[{id:'d1aaaaaa',nama:'Perahu merah',ket:'Perahu kayu kecil',en:'red boat'}],ingatan:{e1:{teks:'Oyen menyeberang.',akibat:'Tidak takut air.'}},aturan:[{id:'a1aaaaaa',teks:'Jangan menakutkan'}],catatan:[{id:'c1aaaaaa',teks:'Ep 3 teman baru'}],riwayat:[{t:1766900000000,teks:'Suara Oyen disetujui'}],usul:[{id:'u1aaaaaa',jenis:'catatan',ep:'e1',teks:'Belajar berenang'},{id:'u2aaaaaa',jenis:'tokoh',ep:'e1',nama:'Nenek Sari Wijayakusuma',sifat:'sabar',cara:'lembut'}],dicatat:{e1:'x'}};
localStorage['jadiin.projects']=JSON.stringify(l)});
