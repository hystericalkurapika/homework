(function(){
'use strict';
var city=document.getElementById('city');if(!city)return;
var S={bits:16,addr:24,mhz:400,dev:2,arb:false,split:false,mem:1,sig:'rw',f:null};
var $=function(i){return document.getElementById(i)};
var panel=$('panel');
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function lanes(id,n){
  var box=$(id),h='';
  for(var i=0;i<n;i++){
    h+='<span class="lane">';
    for(var c=0;c<3;c++)h+='<i class="car" style="animation-delay:-'+((c*33+i*9)%100)/100+'s"></i>';
    h+='</span>';
  }
  box.innerHTML=h;
}
function delays(){ // delay relatif terhadap durasi: pakai persen lewat calc
  var cars=city.querySelectorAll('.car');
  Array.prototype.forEach.call(cars,function(c,i){
    var r=c.parentNode.parentNode.parentNode;
    c.style.animationDelay='calc(var(--dur) * -'+((i%3)*0.33+((Math.floor(i/3))*0.09)%0.3).toFixed(2)+')';
  });
}
function eff(){
  var p=S.split?0:0.18*(S.dev-1);
  var x=(S.dev>1&&!S.arb)?0.25:0;
  return S.mem/(1+p+x);
}
function fmt(v){return v>=1000?(v/1000).toFixed(1).replace('.',',')+' GB/s':Math.round(v)+' MB/s'}
function bw(){return S.bits/8*S.mhz*eff()}
function render(){
  $('h-bw').textContent=fmt(bw());
  $('h-bits').textContent=S.bits+' bit';
  $('h-mhz').textContent=S.mhz+' MHz';
  $('h-dev').textContent=S.dev;
  var base=5*(400/S.mhz);
  city.style.setProperty('--dur',(base*(1+(S.split?0:0.12*(S.dev-1)))).toFixed(2)+'s');
  $('ln-data').parentNode.style.setProperty('--dur',(base*(1+(S.split?0:0.12*(S.dev-1)))).toFixed(2)+'s');
  $('ln-io').parentNode.style.setProperty('--dur',(base*2.2).toFixed(2)+'s');
  city.classList.toggle('io-sep',S.split);
  var ic='';for(var i=0;i<S.dev;i++)ic+='<rect x="'+(20+(i%3)*30)+'" y="'+(36+Math.floor(i/3)*24)+'" width="22" height="18" rx="3"/>';
  $('ioicons').innerHTML=ic;
}
var cur={data:0,addr:0,io:0};
function rebuild(){
  var nd=S.bits/8,na=S.addr===16?2:S.addr===24?3:4;
  if(cur.data!==nd){lanes('ln-data',nd);cur.data=nd}
  if(cur.addr!==na){lanes('ln-addr',na);cur.addr=na}
  if(!cur.io){lanes('ln-io',1);lanes('ln-ctrl',1);cur.io=1}
  delays();
}
function seg(id,opts,val){
  var h='<div class="seg" id="'+id+'">';
  opts.forEach(function(o){h+='<button type="button" data-v="'+o[0]+'" aria-pressed="'+(String(o[0])===String(val))+'">'+o[1]+'</button>'});
  return h+'</div>';
}
var INFO={
 data:function(){return '<h3>Lebar bus data</h3><p>Lebar bus data adalah jumlah jalur data, yaitu jumlah bit yang dipindahkan sekaligus dalam satu siklus. Bus yang lebih lebar memindahkan lebih banyak data per siklus, tetapi membutuhkan lebih banyak kabel.</p><div class="ctl"><label>Pilih lebar bus</label>'+seg('c-bits',[[8,'8 bit'],[16,'16 bit'],[32,'32 bit'],[64,'64 bit']],S.bits)+'<div class="readout" id="ro">'+ro('data')+'</div></div><p class="analogy">Di kota mini: lebar bus = jumlah lajur jalan. Makin banyak lajur, makin banyak kendaraan yang lewat bersamaan.</p>'},
 addr:function(){return '<h3>Lebar bus alamat</h3><p>Bus alamat menentukan lokasi memori atau perangkat I/O yang dituju. Jumlah jalurnya menentukan seberapa banyak alamat berbeda yang bisa dijangkau, yaitu 2<sup>n</sup> untuk n jalur.</p><div class="ctl"><label>Pilih lebar bus alamat</label>'+seg('c-addr',[[16,'16 bit'],[24,'24 bit'],[32,'32 bit']],S.addr)+'<div class="readout" id="ro">'+ro('addr')+'</div></div><p class="analogy">Di kota mini: alamat = nomor rumah. Makin panjang nomornya, makin banyak rumah yang bisa diberi alamat.</p>'},
 clock:function(){return '<h3>Kecepatan clock</h3><p>Pada bus sinkron, satu clock utama mengatur waktu semua perangkat. Makin tinggi frekuensinya, makin banyak transfer per detik. Namun kecepatan maksimum dibatasi faktor fisik, yaitu panjang bus dan jumlah perangkat yang terhubung.</p><div class="ctl"><label for="c-mhz">Frekuensi clock: <span id="mhzv">'+S.mhz+'</span> MHz</label><input type="range" id="c-mhz" min="100" max="800" step="100" value="'+S.mhz+'"><div class="readout" id="ro">'+ro('clock')+'</div></div><p class="analogy">Di kota mini: clock = kecepatan kendaraan. Coba geser dan lihat kendaraan melaju lebih cepat atau lambat.</p>'},
 dev:function(){return '<h3>Jumlah perangkat terhubung</h3><p>Makin banyak perangkat memakai satu bus, makin besar kemungkinan berebut jalur dan makin panjang antrean. Jumlah perangkat dan panjang bus ikut membatasi kecepatan maksimum bus.</p><div class="ctl"><label for="c-dev">Jumlah perangkat I/O: <span id="devv">'+S.dev+'</span></label><input type="range" id="c-dev" min="1" max="6" step="1" value="'+S.dev+'"><div class="readout" id="ro">'+ro('dev')+'</div></div><p class="analogy">Di kota mini: perangkat = bangunan yang ikut keluar masuk jalan. Makin banyak, makin padat dan lambat.</p>'},
 arb:function(){return '<h3>Arbitrasi bus</h3><p>Jika beberapa perangkat ingin memakai bus bersamaan, terjadi rebutan (<i>contention</i>). Arbitrasi mengatur siapa yang boleh memakai bus lebih dulu, bisa lewat arbiter pusat atau secara terdistribusi. Arbitrasi yang baik mengutamakan prioritas tinggi tanpa membiarkan prioritas rendah tidak pernah kebagian giliran.</p><div class="ctl"><label>Mode</label>'+seg('c-arb',[[0,'Tanpa arbiter'],[1,'Dengan arbiter']],S.arb?1:0)+'<div class="readout" id="ro">'+ro('arb')+'</div></div><p class="analogy">Di kota mini: arbiter = lampu lalu lintas yang memberi giliran. Coba tambah perangkat di bagian I/O, lalu bandingkan.</p>'},
 mem:function(){return '<h3>Memori utama</h3><p>Memori utama tersambung ke bus sistem dan menjadi tujuan akhir hampir semua data. CPU maupun perangkat I/O membaca dan menulis di sini, sehingga memori ikut berebut bus. Bila memori lebih lambat daripada bus, bus dan CPU harus menunggu, dan kecepatan bus yang tinggi tidak terpakai penuh.</p><div class="ctl"><label>Kecepatan memori</label>'+seg('c-mem',[[1,'Cepat'],[0.8,'Sedang'],[0.6,'Lambat']],S.mem)+'<div class="readout" id="ro">'+ro('mem')+'</div></div><p class="analogy">Di kota mini: memori = gudang tujuan semua kendaraan. Kalau gudangnya lambat melayani, kendaraan menumpuk menunggu di jalan.</p>'},
 ctrl:function(){return '<h3>Bus kontrol</h3><p>Bus kontrol membawa sinyal yang mengatur pemakaian bus data dan bus alamat. Isinya sinyal pewaktuan, yaitu kapan data dan alamat sah, serta sinyal perintah yang memicu suatu operasi. Pilih sinyal di bawah untuk melihat fungsinya.</p><div class="ctl"><label>Pilih sinyal</label>'+seg('c-sig',[['rw','Baca / Tulis'],['bus','Bus Request / Grant'],['int','Interupsi'],['clk','Clock & Reset']],S.sig)+'<div class="readout" id="ro">'+ro('ctrl')+'</div></div><p class="analogy">Di kota mini: bus kontrol = rambu dan lampu lalu lintas. Ia tidak membawa muatan, tetapi mengatur siapa boleh lewat dan kapan.</p>'},
 hier:function(){return '<h3>Hierarki bus</h3><p>Bus lokal antara prosesor dan memori dibuat pendek dan cepat. Bus I/O lebih panjang dan melayani banyak perangkat dengan kecepatan berbeda. Dengan memisahkan keduanya, lalu lintas memori yang cepat tidak ikut terhambat perangkat lambat.</p><div class="ctl"><label>Susunan bus</label>'+seg('c-hier',[[0,'Satu bus bersama'],[1,'Bus I/O dipisah']],S.split?1:0)+'<div class="readout" id="ro">'+ro('hier')+'</div></div><p class="analogy">Di kota mini: jalan tol khusus untuk CPU dan memori, terpisah dari jalan kampung untuk perangkat I/O.</p>'}
};
function ro(f){
  if(f==='data'){var c=Math.ceil(512/S.bits);return 'Memindahkan 64 byte (512 bit) butuh '+c+' siklus. Bandwidth: '+fmt(bw())}
  if(f==='addr'){var n=Math.pow(2,S.addr);var b=n;var u=['B','KB','MB','GB'],i=0;while(b>=1024&&i<3){b/=1024;i++}return S.addr+' jalur = 2^'+S.addr+' = '+n.toLocaleString('id-ID')+' alamat (≈ '+b+' '+u[i]+')'}
  if(f==='clock')return 'Bandwidth = '+(S.bits/8)+' byte × '+S.mhz+' MHz = '+fmt(bw())
  if(f==='dev'){var k=Math.round((1-eff())*100);return S.dev+' perangkat → kinerja turun sekitar '+k+'% karena antrean. Bandwidth: '+fmt(bw())}
  if(f==='arb')return S.arb?'Lampu bergantian memberi giliran. Tidak ada rebutan.':(S.dev>1?'Perangkat saling berebut, sebagian kiriman harus diulang.':'Hanya satu perangkat, belum ada rebutan. Tambah perangkat untuk melihatnya.')
  if(f==='mem')return S.mem===1?'Memori secepat bus. Bandwidth: '+fmt(bw()):'Memori lebih lambat dari bus, sehingga bus ikut menunggu. Bandwidth: '+fmt(bw())
  if(f==='ctrl'){var T={rw:'Memory Read/Write dan I/O Read/Write memberi tahu apakah data akan dibaca atau ditulis, ke memori atau ke perangkat I/O.',bus:'Bus Request meminta izin memakai bus, dan Bus Grant memberi izin. Inilah yang diatur oleh arbitrasi.',int:'Interrupt Request dikirim perangkat untuk meminta perhatian CPU, dan Interrupt ACK adalah tanda CPU sudah menanggapinya.',clk:'Clock menjadi irama waktu bagi semua perangkat di bus sinkron, dan Reset mengembalikan modul ke kondisi awal.'};return T[S.sig]}
  if(f==='hier')return S.split?'Bus I/O dipisah: lalu lintas memori tidak terhambat. Bandwidth: '+fmt(bw()):'Semua perangkat berbagi satu bus. Bandwidth: '+fmt(bw())
}
function upd(){render();rebuild();var r=$('ro');if(r&&S.f)r.textContent=ro(S.f)}
function bind(){
  var g=function(i){return $(i)};
  if(g('c-bits'))g('c-bits').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.bits=+b.dataset.v;pressSeg('c-bits',b);upd()});
  if(g('c-addr'))g('c-addr').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.addr=+b.dataset.v;pressSeg('c-addr',b);upd()});
  if(g('c-arb'))g('c-arb').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.arb=b.dataset.v==='1';pressSeg('c-arb',b);upd()});
  if(g('c-hier'))g('c-hier').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.split=b.dataset.v==='1';pressSeg('c-hier',b);upd()});
  if(g('c-mem'))g('c-mem').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.mem=+b.dataset.v;pressSeg('c-mem',b);upd()});
  if(g('c-sig'))g('c-sig').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.sig=b.dataset.v;pressSeg('c-sig',b);upd()});
  if(g('c-mhz'))g('c-mhz').addEventListener('input',function(e){S.mhz=+e.target.value;$('mhzv').textContent=S.mhz;upd()});
  if(g('c-dev'))g('c-dev').addEventListener('input',function(e){S.dev=+e.target.value;$('devv').textContent=S.dev;upd()});
}
function pressSeg(id,btn){Array.prototype.forEach.call($(id).children,function(b){b.setAttribute('aria-pressed',b===btn?'true':'false')})}
function open(f){
  S.f=f;
  Array.prototype.forEach.call(city.querySelectorAll('[data-f]'),function(el){el.setAttribute('aria-pressed',el.dataset.f===f?'true':'false');el.classList.remove('glow')});
  panel.innerHTML=INFO[f]();bind();upd();
}
Array.prototype.forEach.call(city.querySelectorAll('[data-f]'),function(el){
  el.classList.add('glow');
  el.addEventListener('click',function(){open(el.dataset.f)});
});
panel.innerHTML='<h3>Ayo coba!</h3><p>Bagian kota yang bersinar bisa ditekan: jam di CPU, perangkat I/O, bus alamat, bus data, lampu lalu lintas di bus kontrol, dan bus I/O terpisah. Kecepatan bus (bandwidth) di bagian atas akan ikut berubah. Angkanya hanya simulasi sederhana untuk membantu memahami, bukan hasil pengukuran nyata.</p>';
// lampu
var li=0;
function tick(){
  var l=city.querySelector('.light').children;
  Array.prototype.forEach.call(l,function(x){x.className=''});
  if(S.arb){l[li%2===0?2:0].className=li%2===0?'on3':'on1'}
  else if(S.dev>1){l[1].className=(li%2)?'on2':''}
  li++;
}
if(!reduce)setInterval(tick,900);tick();
upd();
})();
