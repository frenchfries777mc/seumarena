(function(){      /* 과제 창 전체 화면: header, banner (my character + count), list wrapper; the quest code itself is unchanged */
var go=function(){var s=document.getElementById('questScreen');if(!s||s.querySelector('.qwMain'))return;
 var top=document.createElement('div');top.className='qwTop';var bk=document.getElementById('questBackBtn');top.append(bk);
 var h=document.createElement('h2');h.textContent='과제';top.append(h);
 var pl=document.createElement('div');pl.className='qwPills';pl.innerHTML='<span><i class="coin"></i><b class="goldN">0</b></span><span><i class="ic-cr"></i><b class="crN">0</b></span>';top.append(pl);s.prepend(top);
 var m=document.createElement('div');m.className='qwMain';var ban=document.createElement('div');ban.className='qwBan';ban.innerHTML='<canvas width="260" height="280"></canvas><div style="flex:1;min-width:0"><b></b><small></small><div class="qwBar"><i></i></div></div>';
 m.append(ban);['questList','achList','questGot'].forEach(function(id){var e=document.getElementById(id);if(e)m.append(e);});s.append(m);
 var upd=function(){if(!s.classList.contains('active'))return;var a=!document.getElementById('achList').hidden,w=document.getElementById('qTabW').classList.contains('on'),L=document.getElementById(a?'achList':'questList');
  var rows=L.querySelectorAll('.qRow'),n=L.querySelectorAll('.qRow.done,.qRow.took').length,t=rows.length;
  ban.querySelector('b').textContent=(a?'도전과제 ':w?'이번 주 과제 ':'오늘의 과제 ')+n+' / '+t;
  var sm=ban.querySelector('small');if(a)sm.textContent='';else{var now=new Date(),end=w?(function(){var d=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));d.setUTCDate(d.getUTCDate()+((8-d.getUTCDay())%7||7));return d;})():new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1)),ms=end-now;
   sm.textContent=w?'남은 시간 '+Math.ceil(ms/864e5)+'일':'남은 시간 '+[ms/36e5,ms/6e4%60,ms/1e3%60].map(function(v){return String(Math.floor(v)).padStart(2,'0');}).join(':');}
  ban.querySelector('.qwBar i').style.width=(t?n/t*100:0)+'%';
  try{var c=ban.querySelector('canvas').getContext('2d'),id='sword';try{id=JSON.parse(localStorage.getItem('seumArena')||'{}').c||id;}catch(e){}if(!HEROES[id])id='sword';
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,260,280);c.translate(120,262);c.scale(2.6,2.6);var cs=typeof myCos==='function'?myCos(id):null;drawStick(c,id,typeof bodyColor==='function'?bodyColor(cs,'#4d9dff'):'#4d9dff',.3,0,0,0,cs);}catch(e){}};
 var mo=new MutationObserver(upd);['questList','achList'].forEach(function(id){mo.observe(document.getElementById(id),{childList:true,attributes:true,attributeFilter:['hidden']});});mo.observe(s.querySelector('.qTabs'),{subtree:true,attributes:true,attributeFilter:['class']});setInterval(upd,1000);
 try{goldUi();}catch(e){}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();setTimeout(go,0);})();
