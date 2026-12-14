(function(){
'use strict';
var box=document.getElementById('dma');if(!box)return;
var panel=document.getElementById('dpanel'),tabs=document.getElementById('dma-tabs'),next=document.getElementById('d-next'),reset=document.getElementById('d-reset');
var mode='cpu',i=-1;
var $=function(id){return document.getElementById(id)};
var S={
 cpu:[
  {t:'Data siap dikirim',x:'Perangkat I/O memiliki satu kata data dan mengirim interupsi ke CPU. CPU berhenti dari pekerjaannya.',on:['io','cpu'],cpu:'busy',cl:'Sibuk melayani perangkat',int:1},
  {t:'CPU membaca data',x:'CPU sendiri membaca kata itu dari perangkat ke register di dalam CPU, lewat bus sistem.',on:['cpu','io','bus'],cpu:'busy',cl:'Sibuk memindahkan data',int:1},
  {t:'CPU menulis ke memori',x:'CPU menuliskan kata itu dari register ke memori utama, lewat bus sistem lagi.',on:['cpu','mem','bus'],cpu:'busy',cl:'Sibuk memindahkan data',int:1},
  {t:'Diulang untuk setiap kata',x:'Seluruh proses diulang untuk kata berikutnya. Pada transfer blok besar, CPU harus melayani satu interupsi untuk setiap kata, sehingga CPU terbebani dan bus terpakai dua kali per kata.',on:['io','cpu','mem','bus'],cpu:'busy',cl:'Terbebani',int:'banyak'}
 ],
 dma:[
  {t:'CPU memulai transfer',x:'CPU memberi tahu pengendali DMA tiga hal: alamat sumber, alamat tujuan di memori, dan jumlah byte yang dipindahkan. Setelah itu tugas CPU selesai.',on:['cpu','dmac'],cpu:'busy',cl:'Menginisiasi (sebentar)',int:0},
  {t:'Pengendali DMA mengambil alih bus',x:'Pengendali DMA (DMAC) mengambil kendali bus sistem untuk menjalankan transfer menggantikan CPU.',on:['dmac','bus'],cpu:'free',cl:'Bebas mengerjakan tugas lain',int:0},
  {t:'Data mengalir langsung',x:'Data bergerak langsung dari perangkat I/O ke memori utama, tanpa singgah di CPU. Tiap data hanya melewati bus satu kali, dan CPU tetap bisa bekerja.',on:['io','mem','bus'],cpu:'free',cl:'Bebas mengerjakan tugas lain',int:0},
  {t:'Satu interupsi di akhir',x:'Setelah seluruh blok selesai dipindahkan, pengendali DMA mengirim satu interupsi ke CPU sebagai tanda selesai.',on:['dmac','cpu'],cpu:'free',cl:'Menerima 1 interupsi',int:1}
 ]
};
var M={
 burst:'Burst: bus dilepas hanya setelah seluruh transfer selesai. Paling cepat untuk blok data, tetapi CPU tidak bisa memakai bus selama transfer.',
 steal:'Cycle stealing: bus dilepas beberapa siklus clock selama transfer, sehingga CPU bisa tetap bekerja di sela-sela transfer.',
 trans:'Transparan: DMA hanya memakai bus ketika prosesor sedang tidak membutuhkannya, sehingga CPU tidak terganggu.'
};
function paint(){
  [].forEach.call(box.querySelectorAll('[data-n]'),function(e){e.classList.remove('on')});
  box.classList.toggle('dma-off',mode==='cpu');
  var st=i>=0?S[mode][i]:null;
  if(st){st.on.forEach(function(n){var e=box.querySelector('[data-n="'+n+'"]');if(e)e.classList.add('on')});
    var c=$('d-cpu');c.textContent=st.cl;c.className=st.cpu;$('d-int').textContent=st.int;
    panel.innerHTML='<h3>Langkah '+(i+1)+' dari '+S[mode].length+': '+st.t+'</h3><p>'+st.x+'</p>';
  }else{
    var c0=$('d-cpu');c0.textContent='-';c0.className='';$('d-int').textContent='0';
    panel.innerHTML=mode==='cpu'
     ?'<h3>Tanpa DMA</h3><p>Setiap kata data dari perangkat I/O harus dibawa CPU sendiri ke memori. CPU tidak bisa mengerjakan hal lain sampai transfer selesai. Tekan "Langkah berikutnya" untuk melihat prosesnya.</p>'
     :'<h3>Dengan DMA</h3><p>CPU hanya memulai transfer. Pengendali DMA yang memindahkan data langsung antara perangkat dan memori. Tekan "Langkah berikutnya" untuk melihat prosesnya.</p>';
  }
  next.textContent=(st&&i===S[mode].length-1)?'Selesai ✓':'Langkah berikutnya →';
}
next.addEventListener('click',function(){if(i<S[mode].length-1){i++;paint()}});
reset.addEventListener('click',function(){i=-1;paint()});
tabs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;mode=b.dataset.m;i=-1;[].forEach.call(tabs.children,function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});paint()});
var mm=$('dma-mode'),ro=$('mode-ro');
function setM(v){[].forEach.call(mm.children,function(x){x.setAttribute('aria-pressed',x.dataset.v===v?'true':'false')});ro.textContent=M[v]}
mm.addEventListener('click',function(e){var b=e.target.closest('button');if(b)setM(b.dataset.v)});
setM('burst');paint();
})();
