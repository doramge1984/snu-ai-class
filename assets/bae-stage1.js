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
  var T=document.body.classList.contains('teacher')||src.hasAttribute('data-open');var pg=Array.prototype.slice.call(o.querySelectorAll('.bd-page'));if(!T){pg.slice(1).forEach(function(x){x.remove()});pg=pg.slice(0,1);o.classList.add('bd-locked');}st={pages:pg,n:0,ctr:o.querySelector('.bs-ctr')};paint();
  o.addEventListener('click',function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a==='prev')prev();else if(a==='next')next();else if(a==='close')close();else if(e.target.closest('.bd-page')&&!e.target.closest('a'))next();});
  document.addEventListener('keydown',key);};
})();
window.baeZoom=function(img){var sel='img[onclick*="baeZoom"]',g=null,p=img.parentElement;for(var d=0;d<4&&p;d++,p=p.parentElement){var L=p.querySelectorAll(sel);if(L.length>1){g=Array.prototype.slice.call(L);break;}}if(!g)g=[img];var n=g.indexOf(img);if(n<0)n=0;
var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;background:rgba(20,20,25,.88);z-index:99999;overflow:auto;padding:3vh 3vw 9vh;box-sizing:border-box';var i=document.createElement('img');i.style.cssText='display:block;margin:0 auto;max-width:none;width:min(1600px,94vw);border-radius:10px;background:#fff;cursor:'+(g.length>1?'pointer':'zoom-out');o.appendChild(i);
var bs='position:fixed;top:50%;transform:translateY(-50%);width:54px;height:54px;border-radius:50%;border:0;background:rgba(255,255,255,.92);font-size:30px;line-height:1;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.3);z-index:2';
function mk(t,css,f){var b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText=css;b.onclick=function(e){e.stopPropagation();f()};o.appendChild(b);return b}
var pv,nx,ct;if(g.length>1){pv=mk('‹',bs+';left:2vw',function(){go(-1)});nx=mk('›',bs+';right:2vw',function(){go(1)});ct=document.createElement('div');ct.style.cssText='position:fixed;bottom:2.5vh;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.6);color:#fff;padding:6px 16px;border-radius:20px;font-size:15px';o.appendChild(ct);}
mk('✕','position:fixed;top:2vh;right:2vw;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.92);font-size:22px;cursor:pointer;z-index:2',c);
function show(){i.src=g[n].src;i.alt=g[n].alt;o.scrollTop=0;if(ct){ct.textContent=(n+1)+' / '+g.length+' · ← → 키로 넘겨요';pv.style.opacity=n?1:.35;nx.style.opacity=n<g.length-1?1:.35;}}
function go(d){var m=n+d;if(m<0||m>=g.length)return;n=m;show();}
function c(){var t=g[n].closest('.bz-track');if(t)t.scrollTo({left:Array.prototype.indexOf.call(t.children,g[n].closest('.bz-track>*'))*t.clientWidth});o.remove();document.body.style.overflow='';document.removeEventListener('keydown',k)}
function k(e){if(e.key==='Escape')c();else if(e.key==='ArrowRight'){e.preventDefault();go(1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}}
i.onclick=function(e){e.stopPropagation();if(g.length>1&&n<g.length-1)go(1);else c()};o.onclick=c;document.addEventListener('keydown',k);document.body.appendChild(o);document.body.style.overflow='hidden';show()};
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
    btn.textContent=open?'▲ 접기':'⋯ 더보기';
  }
  function setup(){
    var bar=document.getElementById('tabbar'); if(!bar||bar.querySelector('.tab-more'))return;
    var btn=document.createElement('button'); btn.type='button'; btn.className='tab-more';
    btn.addEventListener('click',function(){bar.classList.toggle('show-more');paint(bar,btn);});
    bar.appendChild(btn); paint(bar,btn);
    new MutationObserver(function(){paint(bar,btn);}).observe(bar,{subtree:true,attributes:true,attributeFilter:['class']});
    var wasT=document.body.classList.contains('teacher');new MutationObserver(function(){var t=document.body.classList.contains('teacher');if(t!==wasT){wasT=t;bar.classList.remove('show-more');}paint(bar,btn);}).observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  setup();
  new MutationObserver(setup).observe(document.body,{childList:true,subtree:true});
})();

/* ===== 오늘의 흐름 (4장 큰 그림) ===== */
(function(){
  var css=document.createElement('style');
  css.textContent=`
#fz{position:fixed;inset:0;z-index:99990;background:radial-gradient(1200px 600px at 80% -10%,#fff6e3,transparent),linear-gradient(#fdfaf4,#f6efe2);display:flex;flex-direction:column;font-family:inherit;color:#1f1d2b}
#fz .fz-top{display:flex;justify-content:space-between;align-items:center;padding:18px 28px;font-size:14px;color:#7a5f2a;font-weight:700}
#fz .fz-x{border:0;background:#1f1d2b;color:#fff;border-radius:999px;padding:7px 16px;font:inherit;cursor:pointer}
#fz .fz-stage{flex:1;display:flex;align-items:center;justify-content:center;padding:0 6vw;overflow:auto}
#fz .fz-slide{width:min(1100px,100%);display:none;animation:fzIn .5s ease}
#fz .fz-slide.on{display:block}
@keyframes fzIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
#fz .fz-k{font-size:13px;letter-spacing:.18em;color:#c0392b;font-weight:800;margin-bottom:14px}
#fz h2{font-size:clamp(30px,4.6vw,60px);line-height:1.25;margin:0 0 18px;font-weight:800;color:#14123a;word-break:keep-all}
#fz h2 em{font-style:normal;color:#c0392b}
#fz .fz-sub{font-size:clamp(16px,1.6vw,21px);color:#5b5666;line-height:1.7;word-break:keep-all}
#fz .fz-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:22px;align-items:stretch;margin-top:26px}
#fz .fz-col{background:#fff;border-radius:22px;padding:26px 26px 22px;box-shadow:0 18px 40px rgba(60,40,10,.08)}
#fz .fz-col h3{margin:0 0 16px;font-size:20px}
#fz .fz-col.now{border:2px solid #e7ded0}#fz .fz-col.now h3{color:#8a8494}
#fz .fz-col.new{border:2px solid #c0392b}#fz .fz-col.new h3{color:#c0392b}
#fz .fz-row{display:flex;gap:12px;align-items:center;margin:12px 0;font-size:17px;line-height:1.5;word-break:keep-all}
#fz .fz-row b.i{flex:0 0 44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px;background:#f6f1e8}
#fz .fz-col.new .fz-row b.i{background:#fdebe8}
#fz .fz-arrow{align-self:center;font-size:40px;color:#c0392b;font-weight:800}
#fz .fz-three{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:28px}
#fz .fz-card{background:#fff;border-radius:22px;padding:26px;box-shadow:0 18px 40px rgba(60,40,10,.08);border-top:6px solid #c0392b}
#fz .fz-card .n{font-size:13px;letter-spacing:.12em;font-weight:800;color:#c0392b}
#fz .fz-card .ic{font-size:44px;margin:10px 0}
#fz .fz-card h3{margin:0 0 8px;font-size:22px;word-break:keep-all}
#fz .fz-card p{margin:0;color:#5b5666;font-size:15.5px;line-height:1.6;word-break:keep-all}
#fz .fz-card .say{display:inline-block;margin-top:12px;background:#14123a;color:#fff;border-radius:10px;padding:6px 12px;font-size:14px}
#fz .fz-files{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
#fz .fz-file{background:#fff;border-radius:14px;padding:12px 16px;box-shadow:0 10px 24px rgba(60,40,10,.08);font-weight:700;font-size:15px}
#fz .fz-file span{display:block;font-weight:500;color:#8a8494;font-size:12.5px;margin-top:2px}
#fz .fz-bot{display:flex;justify-content:space-between;align-items:center;padding:16px 28px}
#fz .fz-dots{display:flex;gap:8px}#fz .fz-dots i{width:9px;height:9px;border-radius:50%;background:#d9cfbf}#fz .fz-dots i.on{background:#c0392b;width:26px;border-radius:9px}
#fz .fz-nav button{border:0;background:#fff;border-radius:999px;padding:8px 16px;font:inherit;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.08);margin-left:8px}
#fz .fz-lock{font-size:13px;color:#8a8494}
@media(max-width:820px){#fz .fz-vs{grid-template-columns:1fr}#fz .fz-arrow{transform:rotate(90deg);justify-self:center}#fz .fz-three{grid-template-columns:1fr}}
`;
  document.head.appendChild(css);
  var S=[
`<div class="fz-k">오늘의 질문</div><h2>기말 보고서 1차 채점,<br><em>AI를 조교로</em> 쓸 수 있을까?</h2><div class="fz-sub">오늘은 실제 수업 자료(과제 안내 · 강의자료 · 2조 보고서)로 직접 해 보고,<br>쓸 만한지는 <b>교수님이 판단</b>하시면 돼요.</div>`,
`<div class="fz-k">무엇이 달라지나요</div><h2>읽고 기록하는 일은 <em>조교가</em>, 판단은 <em>교수님이</em></h2>
<div class="fz-vs"><div class="fz-col now"><h3>지금</h3>
<div class="fz-row"><b class="i">📄</b><span>보고서를 한 편씩 읽고</span></div>
<div class="fz-row"><b class="i">✍️</b><span>기준표에 근거를 메모하고</span></div>
<div class="fz-row"><b class="i">📊</b><span>엑셀에 점수를 옮겨 적기</span></div></div>
<div class="fz-arrow">→</div>
<div class="fz-col new"><h3>AI 조교와 함께</h3>
<div class="fz-row"><b class="i">🤖</b><span>조교가 <b>근거 문장 + 강의자료 쪽수</b>를 단 1차 평가표를 만들어 두고</span></div>
<div class="fz-row"><b class="i">🔍</b><span>교수님은 <b>검토하고 고치고</b></span></div>
<div class="fz-row"><b class="i">✅</b><span>점수 <b>확정</b>은 교수님이</span></div></div></div>`,
`<div class="fz-k">오늘 하는 일은 딱 세 가지</div><h2>기준 정하고, 맡기고, 확정해요</h2>
<div class="fz-three">
<div class="fz-card"><div class="n">STEP 1</div><div class="ic">📋</div><h3>채점 기준 정하기</h3><p>과제 안내와 강의자료로 루브릭을 만들고, 일하는 규칙을 한 장(AGENTS.md)에 적어요.</p></div>
<div class="fz-card"><div class="n">STEP 2</div><div class="ic">🔍</div><h3>한마디로 맡겨 보기</h3><p>2조 보고서 한 편으로 시험 채점. 근거가 맞는지 교수님이 확인해요.</p><span class="say">“채점해 줘”</span></div>
<div class="fz-card"><div class="n">STEP 3</div><div class="ic">📊</div><h3>모아서 확정하기</h3><p>평가표를 엑셀 한 파일로. 점수를 정하는 칸은 교수님 몫이에요.</p><span class="say">“채점기록 정리해 줘”</span></div></div>`,
`<div class="fz-k">약속</div><h2>방법은 강사가,<br><em>수준과 기준은 교수님이</em></h2><div class="fz-sub">AI는 점수를 정하지 않아요. 오늘 끝나면 교수님 폴더에 이게 남아요.</div>
<div class="fz-files"><div class="fz-file">📋 루브릭.md<span>채점 기준</span></div><div class="fz-file">📚 자료목록.md<span>강의자료 찾아보기</span></div><div class="fz-file">📄 AGENTS.md<span>조교의 일하는 규칙</span></div><div class="fz-file">🔍 2조_평가표<span>근거가 달린 1차 평가</span></div><div class="fz-file">📊 채점기록.xlsx<span>성적 정리</span></div></div>`
  ];
  window.baeStory=function(){
    var teacher=true; /* 오늘의 흐름은 연수생도 모두 넘겨 볼 수 있음 */
    var n=S.length, i=0;
    var ov=document.createElement('div'); ov.id='fz';
    ov.innerHTML='<div class="fz-top"><span>학습자언어탐구 · 기말 보고서 채점실 · 오늘의 흐름</span><button class="fz-x" type="button">✕ 닫기</button></div><div class="fz-stage">'+
      S.slice(0,n).map(function(h){return '<div class="fz-slide">'+h+'</div>';}).join('')+'</div><div class="fz-bot"><div class="fz-dots">'+
      S.slice(0,n).map(function(){return '<i></i>';}).join('')+'</div>'+(teacher?'<div class="fz-nav"><button type="button" data-p>← 이전</button><button type="button" data-n>다음 →</button></div>':'<div class="fz-lock">강사가 화면을 넘겨요</div>')+'</div>';
    document.body.appendChild(ov);
    var sl=ov.querySelectorAll('.fz-slide'), dt=ov.querySelectorAll('.fz-dots i');
    function go(k){i=Math.max(0,Math.min(n-1,k));sl.forEach(function(s,j){s.classList.toggle('on',j===i);});dt.forEach(function(d,j){d.classList.toggle('on',j===i);});}
    function close(){ov.remove();document.removeEventListener('keydown',key);}
    function key(e){if(e.key==='Escape')close();else if(!teacher)return;else if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();go(i+1);}else if(e.key==='ArrowLeft')go(i-1);}
    ov.querySelector('.fz-x').onclick=close;
    if(teacher){ov.querySelector('[data-p]').onclick=function(){go(i-1)};ov.querySelector('[data-n]').onclick=function(){go(i+1)};}
    document.addEventListener('keydown',key); go(0);
  };
})();
(function(){function build(src){if(src.dataset.built)return;src.dataset.built=1;
 var o=document.createElement('div');o.className='bae-slide bae-deck bd-inline';
 o.innerHTML='<div class="bd-pages">'+src.innerHTML+'</div><div class="bs-bar"><button type="button" data-a="prev">◀ 이전</button><span class="bs-ctr"></span><button type="button" data-a="next">다음 ▶</button><button type="button" data-a="fs" class="bd-fs" title="전체화면 (Esc로 나가기)">⛶ 전체화면</button></div>';
 src.parentNode.insertBefore(o,src);var pg=[].slice.call(o.querySelectorAll('.bd-page')),n=0,ctr=o.querySelector('.bs-ctr');
 function paint(){pg.forEach(function(p,i){p.style.display=i===n?'flex':'none'});ctr.textContent=(n+1)+' / '+pg.length;}
 o.addEventListener('click',function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a==='prev'){if(n>0)n--;}else if(a==='fs'){fs();return;}else if(a==='next'||(e.target.closest('.bd-page')&&!e.target.closest('a'))){if(n<pg.length-1)n++;}else return;paint();});
 var fb=o.querySelector('.bd-fs');function isFs(){return document.fullscreenElement===o||o.classList.contains('bd-max');}
 function fs(){if(isFs()){if(document.fullscreenElement)document.exitFullscreen();o.classList.remove('bd-max');document.body.style.overflow='';}else if(o.requestFullscreen){o.requestFullscreen().catch(function(){o.classList.add('bd-max');document.body.style.overflow='hidden';});}else{o.classList.add('bd-max');document.body.style.overflow='hidden';}}
 function upd(){fb.textContent=isFs()?'✕ 나가기':'⛶ 전체화면';}
 document.addEventListener('fullscreenchange',upd);
 document.addEventListener('keydown',function(e){if(!isFs())return;if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'){e.preventDefault();if(n<pg.length-1){n++;paint();}}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();if(n>0){n--;paint();}}else if(e.key==='Escape'&&o.classList.contains('bd-max')){o.classList.remove('bd-max');document.body.style.overflow='';upd();}});
 var _p=paint;paint=function(){_p();upd();};paint();}
 function scan(){document.querySelectorAll('.bd-inline-src').forEach(build);}
 document.addEventListener('DOMContentLoaded',scan);
 new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});})();

/* AS-unit 계산기: "화자: 덩어리 / 덩어리" 줄을 세서 표로 */
function baeAsCount(btn){
  var box=btn.closest('.as-calc'), ta=box.querySelector('textarea'), out=box.querySelector('.as-out');
  var st={}, order=[];
  ta.value.split('\n').forEach(function(raw){
    var line=raw.trim(); if(!line||line[0]==='#'||line.indexOf(':')<0) return;
    var i=line.indexOf(':'), head=line.slice(0,i).trim().split(/\s+/), spk=head[head.length-1];
    if(!st[spk]){st[spk]=[0,0];order.push(spk);}
    line.slice(i+1).split('/').forEach(function(u){var w=u.trim().split(/\s+/).filter(Boolean); if(w.length){st[spk][0]++;st[spk][1]+=w.length;}});
  });
  if(!order.length){out.innerHTML='<p style="color:#b42318">"화자: 말 / 말" 형식의 줄이 없어요.</p>';return;}
  var td='style="padding:7px 10px;border-bottom:1px solid #e6e9f0;text-align:center"', tu=0, tw=0;
  var h='<table style="width:100%;border-collapse:collapse;margin-top:10px"><tr><th '+td+'>화자</th><th '+td+'>AS-unit</th><th '+td+'>어절</th><th '+td+'>평균 어절</th></tr>';
  order.forEach(function(k){var u=st[k][0],w=st[k][1];tu+=u;tw+=w;h+='<tr><td '+td+'>'+k+'</td><td '+td+'>'+u+'</td><td '+td+'>'+w+'</td><td '+td+'>'+(w/u).toFixed(2)+'</td></tr>';});
  h+='<tr><td '+td+'><b>전체</b></td><td '+td+'><b>'+tu+'</b></td><td '+td+'><b>'+tw+'</b></td><td '+td+'><b>'+(tw/tu).toFixed(2)+'</b></td></tr></table>';
  out.innerHTML=h;
}

window.baeDeck=function(el,d,to){var k=el.closest('.mmd');if(!k)return;var S=k.querySelectorAll('.mm-s'),D=k.querySelectorAll('.dots i'),n=0;S.forEach(function(x,i){if(x.classList.contains('on'))n=i});var m=(to!==undefined)?to:n+d;if(m<0||m>=S.length||m===n)return;S[n].classList.remove('on');void S[m].offsetWidth;S[m].classList.add('on');D.forEach(function(x,i){x.classList.toggle('on',i===m)});};
window.baeDeckKey=function(e,k){if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'){e.preventDefault();baeDeck(k.querySelector('.mm-s'),1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();baeDeck(k.querySelector('.mm-s'),-1)}};
window.baeDeckFs=function(b){var k=b.closest('.mmd');if(document.fullscreenElement)document.exitFullscreen();else if(k.requestFullscreen)k.requestFullscreen();k.focus();};

(function(){var c=document.createElement('style');c.textContent='.bd-inline .bs-bar{position:relative}.bd-inline .bd-fs{position:absolute;right:14px;top:50%;transform:translateY(-50%);font-size:13px;opacity:.85}.bd-inline:fullscreen,.bd-inline.bd-max{position:fixed;inset:0;z-index:99998;height:100vh!important;width:100vw;margin:0;border-radius:0;border:0;background:#fbf7ef}.bd-inline:fullscreen .bd-pages,.bd-inline.bd-max .bd-pages{height:calc(100vh - 64px)}.bd-inline:fullscreen .bd-page,.bd-inline.bd-max .bd-page{padding:5vh 7vw;zoom:1.45}.bd-inline:fullscreen .bs-bar,.bd-inline.bd-max .bs-bar{position:absolute;left:0;right:0;bottom:0}';document.head.appendChild(c);})();
