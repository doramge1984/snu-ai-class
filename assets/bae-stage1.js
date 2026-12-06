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
  var filled=values.every(function(v){return v!==null&&Number.isFinite(v)&&v>=0;});
  var sum=values.reduce(function(a,v){return a+(Number.isFinite(v)?v:0);},0);
  return{labels:labels,values:values,total:total,sum:sum,valid:filled&&Number.isFinite(total)&&total>0&&Math.abs(sum-total)<0.000001};}
 function prompt(m){return '아래는 내가 정한 배점이야. 방금 수정한 보고서 루브릭에 반영하고, 평가요소별 수준에 따른 점수 기준을 제안해 줘. 내가 확인할 수 있도록 배점 합계와 수준별 점수 기준을 보여 줘.\n\n전체 만점: '+baeMark(m.total)+'점\n'+m.labels.map(function(l,i){return baeMark(l)+': '+baeMark(m.values[i])+'점';}).join('\n')+'\n\n협업과 마감 준수는 보고서 평가 루브릭에서 제외하고 Excel의 교수자 별도 입력 항목으로 남겨 줘. 이 두 항목의 실제 점수는 AI가 채우지 마. 배점 0인 항목은 총점에서 제외하고, 미입력 점수를 0점으로 처리하지 마. 정해진 배점을 임의로 바꾸거나 실제 보고서를 채점하지 마.';}
 window.baePaintWeights=function(){var m=model();if(!m)return;
  var st=document.getElementById('bae-weight-status');
  st.textContent=m.valid?'배점 합계 '+m.sum+'점 / 전체 만점 '+m.total+'점 ✓ 복사할 수 있어요':'배점 합계 '+m.sum+'점 — 모든 칸을 채우고 전체 만점('+(Number.isFinite(m.total)?m.total:'?')+'점)과 맞춰 주세요';
  st.className=m.valid?'bae-sum ok':'bae-sum warn';
  var pv=document.getElementById('bae-weight-preview');if(m.valid)baeRender(pv,prompt(m));else pv.textContent='배점 합계가 전체 만점과 같아지면 프롬프트가 다시 나타나요.';if(window.baePaintShort)window.baePaintShort();};
 window.baeCopyWeights=function(btn){var m=model();if(!m||!m.valid){window.baePaintWeights();return;}var t=baePlain(prompt(m));function done(){btn.textContent='복사 완료 — 코덱스에 붙여넣으세요';}function fallback(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}a.remove();if(ok)done();else{btn.textContent='오른쪽 프롬프트를 선택해 복사하세요';}}if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done).catch(fallback);else fallback();};
})();
(function(){'use strict';
 function josa(w,a,b){var ch=w.charCodeAt(w.length-1);var mk=baeMark(w);if(ch>=0xAC00&&ch<=0xD7A3)return mk+(((ch-0xAC00)%28)?a:b);return mk+a+'('+b+')';}
 function val(f,n){var el=f.elements.namedItem(n);return el?el.value.trim():'';}
 function build(){var f=document.getElementById('bae-short-form');if(!f)return '';
  var A=val(f,'criteria')||'구성의 체계성·논리성과 분석의 정합성·정확성·풍부성';
  var B=val(f,'levels')||'우수·보통·미흡·근거 미제시';
  var C=val(f,'exclude');
  var t='이 과제 안내로 보고서 채점용 루브릭 초안을 만들어 줘. '+baeMark(A)+'에 대해 '+baeMark(B)+'의 기준을 구체적으로 써 줘. ';
  var tg=f.elements.namedItem('withWeights');
  if(!(tg&&tg.checked)){t+=C?josa(C,'은','는')+' 교수자가 별도로 평가하니 제외하고, 배점은 아직 정하지 마.':'배점은 아직 정하지 마.';return t;}
  if(C)t+=josa(C,'은','는')+' 교수자가 별도로 평가하니 AI가 점수를 매기지 마. ';
  var w=document.getElementById('bae-weight-form');var lines=[];var total='';
  if(w){var ns=['structure','coherence','accuracy','richness','collaboration','deadline'];total=val(w,'total');
   ns.forEach(function(n){var l=val(w,'label_'+n),v=val(w,n);if(l&&v!=='')lines.push(baeMark(l)+': '+baeMark(v)+'점');});}
  t+='아래 배점도 함께 반영해서 평가요소별 수준에 따른 점수 기준까지 제안하고, 배점 합계를 보여 줘. 정해진 배점을 임의로 바꾸지 마.\n\n전체 만점: '+baeMark(total||'?')+'점\n'+lines.join('\n');
  return t;}
 window.baePaintShort=function(){var p=document.getElementById('bae-short-preview');if(p)baeRender(p,build());};
 window.baeCopyShort=function(btn){var t=baePlain(build());function done(){btn.textContent='복사 완료 — 코덱스에 붙여넣으세요';}function fb(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}a.remove();if(ok)done();else btn.textContent='오른쪽 프롬프트를 선택해 복사하세요';}if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done).catch(fb);else fb();};
})();
