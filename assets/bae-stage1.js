(function(){'use strict';
 window.baeEsc=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
 window.baeMark=function(t){return '\u0001'+t+'\u0002';};
 window.baeRender=function(el,t){el.innerHTML=window.baeEsc(t).replace(/\u0001/g,'<span class="bae-var">').replace(/\u0002/g,'</span>');};
 window.baePlain=function(t){return t.replace(/[\u0001\u0002]/g,'');};
})();
(function(){'use strict';
 var names=['structure','coherence','accuracy','richness','collaboration','deadline'];
 var defaults=['구성의 체계성 및 논리성','분석의 정합성','분석의 정확성','분석의 풍부성','협업 (Excel 교수자 별도 입력)','마감 준수 (Excel 교수자 별도 입력)'];
 function model(){var f=document.getElementById('bae-weight-form');if(!f)return null;
  var labels=names.map(function(n,i){var el=f.elements.namedItem('label_'+n);var s=el?el.value.trim():'';return s||defaults[i];});
  var values=names.map(function(n){var s=f.elements.namedItem(n).value.trim();return s===''?null:Number(s);});
  var total=Number(f.elements.namedItem('total').value);
  var filled=values.every(function(v){return v===null||(Number.isFinite(v)&&v>=0);});var empty=values.filter(function(v){return v===null;}).length;
  var sum=values.reduce(function(a,v){return a+(Number.isFinite(v)?v:0);},0);
  return{labels:labels,values:values,total:total,sum:sum,empty:empty,valid:filled&&Number.isFinite(total)&&total>0&&Math.abs(sum-total)<0.000001};}
 function prompt(m){return '아래는 내가 정한 배점이야. 방금 수정한 보고서 루브릭에 반영하고, 평가요소별 수준에 따른 점수 기준을 제안해 줘. 내가 확인할 수 있도록 배점 합계와 수준별 점수 기준을 보여 줘.\n\n전체 만점: '+baeMark(m.total)+'점\n'+m.labels.map(function(l,i){return m.values[i]===null?null:baeMark(l)+': '+baeMark(m.values[i])+'점';}).filter(function(x){return x;}).join('\n')+'\n\n협업과 마감 준수는 보고서 평가 루브릭에서 제외하고 Excel의 교수자 별도 입력 항목으로 남겨 줘. 이 두 항목의 실제 점수는 AI가 채우지 마. 배점 0인 항목은 총점에서 제외하고, 미입력 점수를 0점으로 처리하지 마. 정해진 배점을 임의로 바꾸거나 실제 보고서를 채점하지 마.';}
 window.baePaintWeights=function(){var m=model();if(!m)return;
  var st=document.getElementById('bae-weight-status');
  st.textContent=m.valid?'배점 합계 '+m.sum+'점 / 전체 만점 '+m.total+'점 ✓'+(m.empty?' (빈칸 '+m.empty+'개는 프롬프트에서 빠져요)':''):'⚠️ 배점 합계 '+m.sum+'점 / 전체 만점 '+(Number.isFinite(m.total)?m.total:'?')+'점 — 숫자가 맞지 않아요. 그대로 복사하면 AI가 맞춰 달라고 할 수 있어요.';
  st.className=m.valid?'bae-sum ok':'bae-sum warn';
  var pv=document.getElementById('bae-weight-preview');baeRender(pv,prompt(m));if(window.baePaintShort)window.baePaintShort();};
 window.baeCopyWeights=function(btn){var m=model();if(!m)return;var t=baePlain(prompt(m));function done(){btn.textContent='복사 완료 — 코덱스에 붙여넣으세요';}function fallback(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}a.remove();if(ok)done();else{btn.textContent='오른쪽 프롬프트를 선택해 복사하세요';}}if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done).catch(fallback);else fallback();};
})();
(function(){'use strict';
 function josa(w,a,b){var ch=w.charCodeAt(w.length-1);var mk=baeMark(w);if(ch>=0xAC00&&ch<=0xD7A3)return mk+(((ch-0xAC00)%28)?a:b);return mk+a+'('+b+')';}
 function val(f,n){var el=f.elements.namedItem(n);return el?el.value.trim():'';}
 function build(){var f=document.getElementById('bae-short-form');if(!f)return '';
  var A=val(f,'criteria')||'구성의 체계성 및 논리성, 분석의 정합성, 분석의 정확성, 분석의 풍부성';
  var B=val(f,'levels')||'우수·보통·미흡·근거 미제시';
  var C=val(f,'exclude');
  var t='이 과제 안내로 보고서 채점용 루브릭 초안을 만들어 줘. '+baeMark(A)+'에 대해 '+baeMark(B)+'의 기준을 구체적으로 써 줘. ';
  var tg=f.elements.namedItem('withWeights');
  if(!(tg&&tg.checked)){t+=C?josa(C,'은','는')+' 교수자가 별도로 평가하니 제외하고, 배점은 아직 정하지 마.':'배점은 아직 정하지 마.';return t;}
  if(C)t+=josa(C,'은','는')+' 교수자가 별도로 평가하니 AI가 점수를 매기지 마. ';
  var rows=document.querySelectorAll('#bae-short-weights .bae-row[data-item]');var ai=[],pro=[];var sum=0;
  Array.prototype.forEach.call(rows,function(r){var l=r.querySelector('input[type=text]').value.trim(),v=r.querySelector('input[type=number]').value.trim();if(l&&v!==''){(r.getAttribute('data-kind')==='pro'?pro:ai).push(baeMark(l)+': '+baeMark(v)+'점');sum+=Number(v)||0;}});
  t+='아래 배점도 함께 반영해서 평가요소별 수준에 따른 점수 기준까지 제안하고, 배점 합계를 보여 줘. 정해진 배점을 임의로 바꾸지 마.';
  if(pro.length)t+=' [교수자 입력] 항목은 루브릭에 배점만 적고 점수 칸은 비워 둬. 빈칸을 0점으로 계산하지 마.';
  t+='\n\n전체 만점: '+baeMark(sum)+'점\n'+(pro.length?'[AI 평가]\n':'')+ai.join('\n')+(pro.length?'\n[교수자 입력]\n'+pro.join('\n'):'');
  return t;}
 window.baePaintShort=function(){var p=document.getElementById('bae-short-preview');if(p)baeRender(p,build());};
 window.baeCopyShort=function(btn){var t=baePlain(build());function done(){btn.textContent='복사 완료 — 코덱스에 붙여넣으세요';}function fb(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}a.remove();if(ok)done();else btn.textContent='오른쪽 프롬프트를 선택해 복사하세요';}if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done).catch(fb);else fb();};
})();
(function(){'use strict';
 window.baeSetField=function(btn){var f=document.getElementById('bae-short-form');if(!f)return;var el=f.elements.namedItem(btn.getAttribute('data-field'));if(!el)return;el.value=btn.getAttribute('data-value');
  var row=btn.parentNode;Array.prototype.forEach.call(row.querySelectorAll('.bae-chip'),function(b){b.classList.toggle('on',b===btn);});
  if(window.baePaintShort)window.baePaintShort();};
})();

(function(){'use strict';
 function items(t){return t.trim().split(/\s*(?:,|、|，)\s*/).filter(function(x){return x;});}
 function splitScores(n,T){T=(T===undefined)?100:T;var base=Math.floor(T/n),r=T-base*n;var a=[];for(var i=0;i<n;i++)a.push(base+(i<r?1:0));return a;}
 window.baeBuildShortWeights=function(){var f=document.getElementById('bae-short-form');var box=document.getElementById('bae-short-weights');if(!f||!box)return;
  var on=f.elements.namedItem('withWeights').checked;box.hidden=!on;if(!on){return;}
  var list=items(f.elements.namedItem('criteria').value||'');var ex=items(f.elements.namedItem('exclude').value||'');var old={};
  Array.prototype.forEach.call(box.querySelectorAll('.bae-row[data-item]'),function(r){old[r.getAttribute('data-kind')+'|'+r.getAttribute('data-item')]=r.querySelector('input[type=number]').value;});
  var rest=100-5*ex.length;if(rest<0)rest=0;var def=splitScores(list.length||1,rest);
  function row(kind,it,v){return '<div class="bae-row" data-kind="'+kind+'" data-item="'+baeEsc(it)+'"><input type="text" value="'+baeEsc(it)+'" aria-label="평가요소"><input type="number" min="0" step="0.5" value="'+baeEsc(v)+'" aria-label="배점"></div>';}
  var html='<div class="bae-row head"><span>AI가 평가 (위 ①에서 가져옴)</span><span style="text-align:right">배점</span></div>';
  list.forEach(function(it,i){var k='ai|'+it;html+=row('ai',it,old[k]!==undefined?old[k]:def[i]);});
  if(ex.length){html+='<div class="bae-row head" style="margin-top:10px"><span>교수자 직접 입력 (위 ③에서 가져옴 · AI는 비워 둠)</span><span style="text-align:right">배점</span></div>';
   ex.forEach(function(it){var k='pro|'+it;html+=row('pro',it,old[k]!==undefined?old[k]:5);});}
  html+='<p class="bae-sum ok" id="bae-short-sum"></p>';box.innerHTML=html;window.baeShortSum();};
 window.baeShortSum=function(){var el=document.getElementById('bae-short-sum');if(!el)return;var s=0;Array.prototype.forEach.call(document.querySelectorAll('#bae-short-weights input[type=number]'),function(i){s+=Number(i.value)||0;});el.textContent='배점 합계 '+s+'점 (이 합계가 전체 만점으로 들어가요)';};
 var orig=window.baePaintShort;
 window.baeShortInput=function(e){var t=e&&e.target;if(t&&(t.name==='criteria'||t.name==='exclude'||t.name==='withWeights'))window.baeBuildShortWeights();window.baeShortSum();orig&&orig();};
 var origSet=window.baeSetField;window.baeSetField=function(btn){origSet(btn);if(btn.getAttribute('data-field')!=='levels')window.baeBuildShortWeights();orig&&orig();};
})();
(function(){'use strict';
 function close(){var o=document.getElementById('bae-lb');if(o)o.remove();document.body.style.overflow='';document.removeEventListener('keydown',esc);}
 function esc(e){if(e.key==='Escape')close();}
 window.baeLightbox=function(btn){var src=btn.parentNode.querySelector('.bae-lb-content');if(!src)return;close();
  var o=document.createElement('div');o.id='bae-lb';o.className='bae-lb';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML='<div class="bae-lb-box"><button type="button" class="bae-lb-close" aria-label="닫기">✕ 닫기</button><div class="bae-lb-body"></div></div>';
  o.querySelector('.bae-lb-body').innerHTML=src.innerHTML;
  o.addEventListener('click',function(e){if(e.target===o||e.target.classList.contains('bae-lb-close'))close();});
  document.body.appendChild(o);document.body.style.overflow='hidden';document.addEventListener('keydown',esc);o.querySelector('.bae-lb-close').focus();};
})();
(function(){'use strict';
 var st=null;
 function close(){var o=document.getElementById('bae-slide');if(o)o.remove();document.body.style.overflow='';document.removeEventListener('keydown',key);st=null;}
 function paint(){if(!st)return;st.rows.forEach(function(r,i){r.classList.toggle('show',i<st.n);});st.ctr.textContent=st.n+' / '+st.rows.length;}
 function next(){if(st&&st.n<st.rows.length){st.n++;paint();}}
 function prev(){if(st&&st.n>0){st.n--;paint();}}
 function key(e){if(e.key==='Escape')close();else if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'||e.key==='Enter'){e.preventDefault();next();}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();prev();}}
 window.baeSlide=function(btn){var src=btn.parentNode.querySelector('.bae-slide-src');if(!src)return;close();
  var o=document.createElement('div');o.id='bae-slide';o.className='bae-slide';
  o.innerHTML='<div class="bs-stage">'+src.innerHTML+'</div><div class="bs-bar"><button type="button" data-a="prev">◀ 이전</button><span class="bs-ctr"></span><button type="button" data-a="next">다음 ▶</button><button type="button" data-a="all">전체 보기</button><button type="button" data-a="close">✕ 닫기</button></div>';
  document.body.appendChild(o);document.body.style.overflow='hidden';
  st={rows:Array.prototype.slice.call(o.querySelectorAll('.bs-row')),n:0,ctr:o.querySelector('.bs-ctr')};paint();
  o.addEventListener('click',function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a==='prev')prev();else if(a==='next')next();else if(a==='all'){st.n=st.rows.length;paint();}else if(a==='close')close();else if(e.target.closest('.bs-stage'))next();});
  document.addEventListener('keydown',key);};
})();
(function(){'use strict';
 var st=null;
 function close(){var o=document.getElementById('bae-deck');if(o)o.remove();document.body.style.overflow='';document.removeEventListener('keydown',key);st=null;}
 function paint(){st.pages.forEach(function(p,i){p.style.display=i===st.n?'flex':'none';});st.ctr.textContent=(st.n+1)+' / '+st.pages.length;}
 function next(){if(st.n<st.pages.length-1){st.n++;paint();}}
 function prev(){if(st.n>0){st.n--;paint();}}
 function key(e){if(e.key==='Escape')close();else if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'||e.key==='Enter'){e.preventDefault();next();}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();prev();}}
 window.baeDeck=function(btn){var src=btn.parentNode.querySelector('.bae-deck-src');if(!src)return;close();
  var o=document.createElement('div');o.id='bae-deck';o.className='bae-slide bae-deck';
  o.innerHTML='<div class="bd-pages">'+src.innerHTML+'</div><div class="bs-bar"><button type="button" data-a="prev">◀ 이전</button><span class="bs-ctr"></span><button type="button" data-a="next">다음 ▶</button><button type="button" data-a="close">✕ 닫기</button></div>';
  document.body.appendChild(o);document.body.style.overflow='hidden';
  var T=document.body.classList.contains('teacher');var pg=Array.prototype.slice.call(o.querySelectorAll('.bd-page'));if(!T){pg.slice(1).forEach(function(x){x.remove()});pg=pg.slice(0,1);o.classList.add('bd-locked');}st={pages:pg,n:0,ctr:o.querySelector('.bs-ctr')};paint();
  o.addEventListener('click',function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a==='prev')prev();else if(a==='next')next();else if(a==='close')close();else if(e.target.closest('.bd-page')&&!e.target.closest('a'))next();});
  document.addEventListener('keydown',key);};
})();
window.baeZoom=function(img){var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;background:rgba(20,20,25,.86);z-index:99999;overflow:auto;cursor:zoom-out;padding:3vh 3vw;box-sizing:border-box';var i=document.createElement('img');i.src=img.src;i.alt=img.alt;i.style.cssText='display:block;margin:0 auto;max-width:none;width:min(1600px,94vw);border-radius:10px;background:#fff';o.appendChild(i);function c(){o.remove();document.removeEventListener('keydown',k)}function k(e){if(e.key==='Escape')c()}o.onclick=c;document.addEventListener('keydown',k);document.body.appendChild(o)};
(function(){function tag(img){if(img.dataset.bz)return;var go=function(){if(!img.naturalWidth)return;img.dataset.bz=1;var dw=Math.min(img.clientWidth||720,img.naturalWidth);if(img.naturalHeight*dw/img.naturalWidth>345){var w=document.createElement('span');w.className='bz-wrap tall';w.style.maxWidth=img.style.maxWidth||'';img.parentNode.insertBefore(w,img);w.appendChild(img);}};if(img.complete)go();else img.addEventListener('load',go,{once:true});}
function scan(r){(r||document).querySelectorAll('img[onclick^="baeZoom"]').forEach(tag);}
document.addEventListener('DOMContentLoaded',function(){scan();});
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1){if(n.matches&&n.matches('img[onclick^="baeZoom"]'))tag(n);else if(n.querySelectorAll)scan(n);}});});}).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('details,.section-header,.section-head');if(t)setTimeout(scan,50);});})();
window.baeCar=function(btn,dir){var car=btn.closest('.bz-car'),t=car.querySelector('.bz-track');t.scrollBy({left:dir*t.clientWidth,behavior:'smooth'});};
document.addEventListener('scroll',function(e){var t=e.target;if(!t.classList||!t.classList.contains('bz-track'))return;var car=t.closest('.bz-car'),c=car&&car.querySelector('.bz-cnt');if(!c)return;var n=t.children.length,i=Math.round(t.scrollLeft/Math.max(1,t.clientWidth))+1;c.textContent=i+' / '+n;},true);
(function(){'use strict';var st=null,timer=null;
function $(s,r){return (r||document).querySelector(s)}
function close(){var o=document.getElementById('tf');if(o)o.remove();document.body.style.overflow='';document.removeEventListener('keydown',key);clearInterval(timer);timer=null;st=null}
function paint(){var o=st.o,n=st.n,S=st.steps;
 o.querySelectorAll('.tf-node').forEach(function(b,i){b.classList.toggle('on',i===n);b.classList.toggle('done',n>i||n===S.length)});
 var f=$('.tf-frame',o),info=$('.tf-info',o);
 if(n<0){f.innerHTML=st.mission;info.innerHTML=st.intro;return}
 if(n>=S.length){f.innerHTML=st.finale;info.innerHTML=st.finInfo;return}
 var s=S[n];f.innerHTML=s.out?'<div class="tf-viz"><div class="tf-vsay"><span class="k">🧑‍🏫 이렇게 말하면</span><b>“'+s.say+'”</b></div><div class="tf-varr">→</div><div class="tf-vout"><span class="k">이게 생겨요</span><div class="i">'+s.ic+'</div><b>'+s.out+'</b><small>📁 '+s.loc+'</small></div>'+(s.note?'<div class="tf-vnote">'+s.note+'</div>':'')+'</div>':(s.img?'<img alt="" src="'+s.img+'">':'<div class="tf-big">'+s.ic+'</div>');
 info.innerHTML='<span class="tf-no">STEP '+(n+1<10?'0':'')+(n+1)+'</span><h3 class="tf-title">'+s.t+'</h3>'+(s.say&&!s.out?'<div class="tf-say">“'+s.say+'”</div>':'')+'<p class="tf-desc">'+s.d+'</p><div class="tf-chips">'+s.c.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div>';}
function go(i){if(st.locked)return;st.n=Math.max(-1,Math.min(st.steps.length,i));paint()}
function key(e){if(e.key==='Escape')close();else if(st&&!st.locked){if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();go(st.n+1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(st.n-1)}else if(e.key===' '){e.preventDefault();toggle()}}}
function toggle(){var b=$('.tf-ctrl .play',st.o);if(timer){clearInterval(timer);timer=null;b.textContent='▶ 자동 재생';return}b.textContent='⏸ 멈춤';timer=setInterval(function(){if(st.n>=st.steps.length){clearInterval(timer);timer=null;b.textContent='▶ 자동 재생';return}go(st.n+1)},4500)}
window.baeFlow=function(btn){var src=btn.parentNode.querySelector('.tf-src');if(!src)return;close();
 var steps=[].map.call(src.querySelectorAll('.tf-step'),function(e){return{t:e.dataset.t,ic:e.dataset.ic,img:e.dataset.img||'',out:e.dataset.out||'',loc:e.dataset.loc||'',note:e.dataset.note||'',say:e.dataset.say||'',d:e.querySelector('.d').innerHTML,c:(e.dataset.c||'').split('|').filter(Boolean),sub:e.dataset.sub||''}});
 var o=document.createElement('div');o.id='tf';o.className='tf';var T=document.body.classList.contains('teacher');if(!T)o.classList.add('tf-locked');
 o.innerHTML='<div class="tf-top"><div class="tf-brand">'+src.dataset.brand+'</div><div class="tf-tools">'+src.dataset.tools.split('|').map(function(x){return '<span>'+x+'</span>'}).join('')+'</div><button class="tf-x" type="button">✕ 닫기</button></div>'+
  '<div class="tf-body"><h2 class="tf-h">'+src.dataset.h+'</h2><div class="tf-rail">'+steps.map(function(s,i){return '<button class="tf-node" type="button" data-i="'+i+'"><span class="b">'+s.ic+'</span><span class="l">'+s.t+'<small>'+s.sub+'</small></span></button>'}).join('')+'</div><div class="tf-frame"></div><div class="tf-info"></div></div>'+
  '<div class="tf-ctrl"><button class="play" type="button">▶ 자동 재생</button><button class="nv" type="button" data-d="-1">‹ 이전</button><button class="nv" type="button" data-d="1">다음 ›</button><button class="fin" type="button">🎁 오늘 남는 것</button><span class="hint">→ 다음 · ← 이전 · Space 자동 재생 · 번호를 눌러 이동</span></div>';
 document.body.appendChild(o);document.body.style.overflow='hidden';
 st={o:o,n:-1,steps:steps,locked:!T,mission:$('.tf-mission-src',src).innerHTML,intro:$('.tf-intro-src',src).innerHTML,finale:$('.tf-finale-src',src).innerHTML,finInfo:$('.tf-fininfo-src',src).innerHTML};paint();
 o.addEventListener('click',function(e){var t=e.target;if(t.closest('.tf-x')){close();return}var nd=t.closest('.tf-node');if(nd){go(+nd.dataset.i);return}var nv=t.closest('.nv');if(nv){go(st.n+(+nv.dataset.d));return}if(t.closest('.play')){toggle();return}if(t.closest('.fin')){go(st.steps.length)}});
 document.addEventListener('keydown',key)};})();

/* 강사 모드를 끄면 강사 전용 탭에서 홈으로 */
(function(){
  function check(){
    if(document.body.classList.contains('teacher'))return;
    var act=document.querySelector('#tabbar .tab.t-only.active');
    if(act){var h=document.querySelector('#tabbar .tab[data-pane="home"]');if(h)h.click();}
  }
  new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['class']});
})();

/* 탭 바: 잠긴 탭·강사 전용 탭 접기/펼치기 */
(function(){
  function hiddenCount(bar){
    var n=0; bar.querySelectorAll('.tab.locked, .tab.t-only').forEach(function(t){
      if(t.classList.contains('active'))return;
      if(t.classList.contains('t-only')&&!document.body.classList.contains('teacher'))return;
      n++; });
    return n;
  }
  function paint(bar,btn){
    var n=hiddenCount(bar), open=bar.classList.contains('show-more');
    btn.style.display=n?'':'none';
    btn.textContent=open?'▲ 접기':'🔒 더보기 ('+n+') ▾';
  }
  function setup(){
    var bar=document.getElementById('tabbar'); if(!bar||bar.querySelector('.tab-more'))return;
    var btn=document.createElement('button'); btn.type='button'; btn.className='tab-more';
    btn.addEventListener('click',function(){bar.classList.toggle('show-more');paint(bar,btn);});
    bar.appendChild(btn); paint(bar,btn);
    new MutationObserver(function(){paint(bar,btn);}).observe(bar,{subtree:true,attributes:true,attributeFilter:['class']});
    new MutationObserver(function(){paint(bar,btn);}).observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  setup();
  new MutationObserver(setup).observe(document.body,{childList:true,subtree:true});
})();
