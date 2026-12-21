/* FoodSearch KR 언어 전환 (한국어 / English / 中文 / 日本語) - Google 번역 사용 */
(function(){
  var m0 = document.cookie.match(/googtrans=\/ko\/([A-Za-z-]+)/);
  var CUR = m0 ? m0[1] : 'ko';
  if (['en','zh-CN','ja'].indexOf(CUR)<0) CUR='ko';
  /* 사람이 쓴 영어(/en/)·일본어(/ja/)·중국어(/zh/) 페이지와 한국어 페이지 연결 (hreflang) */
  var ALT = {}; [].forEach.call(document.querySelectorAll('link[rel="alternate"][hreflang]'), function(l){ ALT[l.getAttribute('hreflang')] = l.getAttribute('href'); });
  var HTML_L = document.documentElement.lang; var NATIVE = ['en','ja','zh-CN'].indexOf(HTML_L)>=0 ? HTML_L : null; var NATIVE_EN = NATIVE === 'en';
  var POSTPAGE = /^\/posts\//.test(location.pathname); /* 홈(지도)은 영어도 구글 번역으로 보여 줌 */
  function ckSet(l){ var h=location.hostname, x=';path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie='googtrans='+x; document.cookie='googtrans='+x+';domain='+h; document.cookie='googtrans='+x+';domain=.'+h;
    if (l && l!=='ko') document.cookie='googtrans=/ko/'+l+';path=/'; }
  var HL0 = (location.search.match(/[?&]hl=(en|zh-CN|ja|ko)(?=&|$)/)||[])[1];
  if (NATIVE) {
    if (HL0 && HL0!==NATIVE && (ALT[HL0] || ALT.ko)) { ckSet(HL0==='ko'?'':HL0); location.replace(ALT[HL0] || ALT.ko); return; }
    CUR = NATIVE;
  } else if (POSTPAGE) { var TG = HL0 ? HL0 : CUR; if (TG!=='ko' && ALT[TG]) { ckSet(TG); location.replace(ALT[TG]); return; } }
  /* 공유용 언어 링크: ?hl=en / ?hl=zh-CN / ?hl=ja / ?hl=ko */
  var HL = (location.search.match(/[?&]hl=(en|zh-CN|ja|ko)(?=&|$)/)||[])[1];
  if (!NATIVE && HL && HL!==CUR) {
    var hh=location.hostname, xx=';path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie='googtrans='+xx; document.cookie='googtrans='+xx+';domain='+hh; document.cookie='googtrans='+xx+';domain=.'+hh;
    if (HL!=='ko') document.cookie='googtrans=/ko/'+HL+';path=/';
    location.reload(); return;
  }
  /* 앱(PWA) 설치 지원 */
  if ('serviceWorker' in navigator) window.addEventListener('load', function(){ navigator.serviceWorker.register('/sw.js').catch(function(){}); });
  var INST = null, instBtn = null;
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); INST = e; if (instBtn) instBtn.style.display = ''; });
  window.addEventListener('appinstalled', function(){ INST = null; if (instBtn) instBtn.style.display = 'none'; });
  var css = document.createElement('style');
  css.textContent = '.fs-lang{display:inline-flex;gap:2px;margin-left:14px;background:#fff;border-radius:999px;padding:3px;box-shadow:0 1px 4px rgba(0,0,0,.18);font-size:13px;line-height:1;vertical-align:middle;white-space:nowrap}'+
    '.fs-lang a{padding:5px 9px;border-radius:999px;color:#495057!important;font-weight:700!important;margin:0!important;cursor:pointer;text-decoration:none!important;font-size:13px!important}'+
    '.fs-lang a.on{background:#e8590c;color:#fff!important}'+
    '.fs-inst{margin-left:8px;border:0;background:#e8590c;color:#fff;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:800;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.18);font-family:inherit;vertical-align:middle}'+
    '.fs-lang.float{position:fixed;top:10px;right:10px;z-index:9999;margin:0}'+
    '@media(max-width:560px){.fs-lang a{padding:5px 7px;font-size:12px!important}header nav a{margin-left:10px!important}}'+
    'iframe.skiptranslate,.VIpgJd-ZVi9od-ORHb-OEVmcd,#goog-gt-tt,.VIpgJd-yAWNEb-L7lbkb{display:none!important}body{top:0!important}'+
    '.VIpgJd-yAWNEb-VIpgJd-fmcmS-sn54Q{background:none!important;box-shadow:none!important}'+
    '.fs-lang .s{display:none}@media(max-width:560px){.fs-lang .f{display:none}.fs-lang .s{display:inline}}.fs-gm{margin-left:6px}'+
    '.fs-tr-note{max-width:820px;margin:8px auto;padding:8px 14px;font-size:13px;color:#495057;background:#fff4e6;border-radius:8px}';
  document.head.appendChild(css);
  function clearCk(){ var h=location.hostname, x=';path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie='googtrans='+x; document.cookie='googtrans='+x+';domain='+h; document.cookie='googtrans='+x+';domain=.'+h; }
  function setLang(l){
    if (l===CUR) return;
    if (NATIVE) { ckSet(l==='ko'?'':l); location.href = ALT[l] || ALT.ko || '/'; return; }
    if (l!=='ko' && ALT[l] && POSTPAGE) { ckSet(l); location.href = ALT[l]; return; }
    clearCk();
    if (l!=='ko') document.cookie='googtrans=/ko/'+l+';path=/';
    location.reload();
  }
  function mark(){
    var a = document.querySelector('header .in > a, .logo');
    if (a && !a.querySelector('.notranslate')) {
      for (var i=0;i<a.childNodes.length;i++){ var n=a.childNodes[i]; if(n.nodeType===3 && /FoodSearch KR/.test(n.nodeValue)){ var s=document.createElement('span'); s.className='notranslate'; s.textContent=n.nodeValue; a.replaceChild(s,n); break; } }
    }
  }
  var NOTE = {
    'en': 'This page is machine-translated from Korean by Google Translate. Names and addresses may appear as in the original.',
    'zh-CN': '本页面由 Google 翻译从韩语自动翻译。店名和地址可能以原文显示。',
    'ja': 'このページは Google 翻訳で韓国語から自動翻訳しています。店名や住所は原文のまま表示されることがあります。'
  };

  var PL = {
    en: {s:{'서울':'Seoul','부산':'Busan','대구':'Daegu','인천':'Incheon','광주':'Gwangju','대전':'Daejeon','울산':'Ulsan','세종':'Sejong','경기':'Gyeonggi','강원':'Gangwon','충북':'Chungbuk','충남':'Chungnam','전북':'Jeonbuk','전남':'Jeonnam','경북':'Gyeongbuk','경남':'Gyeongnam','제주':'Jeju','전주':'Jeonju','강릉':'Gangneung','경주':'Gyeongju','여수':'Yeosu','성수동':'Seongsu-dong','해운대':'Haeundae'},
      f:{'서울특별시':'Seoul','부산광역시':'Busan','대구광역시':'Daegu','인천광역시':'Incheon','광주광역시':'Gwangju','대전광역시':'Daejeon','울산광역시':'Ulsan','세종특별자치시':'Sejong City','경기도':'Gyeonggi-do','강원특별자치도':'Gangwon-do','충청북도':'Chungcheongbuk-do','충청남도':'Chungcheongnam-do','전북특별자치도':'Jeonbuk-do','전라남도':'Jeollanam-do','경상북도':'Gyeongsangbuk-do','경상남도':'Gyeongsangnam-do','제주특별자치도':'Jeju-do'},
      tip:function(f,n){return f+' · '+n+' centennial shops';},
      ph:'Search a region or neighborhood (e.g. Jeonju, Haeundae, Seongsu-dong, Gangnam Station)'},
    'zh-CN': {s:{'서울':'首尔','부산':'釜山','대구':'大邱','인천':'仁川','광주':'光州','대전':'大田','울산':'蔚山','세종':'世宗','경기':'京畿','강원':'江原','충북':'忠北','충남':'忠南','전북':'全北','전남':'全南','경북':'庆北','경남':'庆南','제주':'济州','전주':'全州','강릉':'江陵','경주':'庆州','여수':'丽水','성수동':'圣水洞','해운대':'海云台'},
      f:{'서울특별시':'首尔特别市','부산광역시':'釜山广域市','대구광역시':'大邱广域市','인천광역시':'仁川广域市','광주광역시':'光州广域市','대전광역시':'大田广域市','울산광역시':'蔚山广域市','세종특별자치시':'世宗特别自治市','경기도':'京畿道','강원특별자치도':'江原特别自治道','충청북도':'忠清北道','충청남도':'忠清南道','전북특별자치도':'全北特别自治道','전라남도':'全罗南道','경상북도':'庆尚北道','경상남도':'庆尚南道','제주특별자치도':'济州特别自治道'},
      tip:function(f,n){return f+' · 百年老店 '+n+' 家';},
      ph:'搜索地区或街区（例：全州、海云台、圣水洞、江南站）'},
    ja: {s:{'서울':'ソウル','부산':'釜山','대구':'大邱','인천':'仁川','광주':'光州','대전':'大田','울산':'蔚山','세종':'世宗','경기':'京畿','강원':'江原','충북':'忠北','충남':'忠南','전북':'全北','전남':'全南','경북':'慶北','경남':'慶南','제주':'済州','전주':'全州','강릉':'江陵','경주':'慶州','여수':'麗水','성수동':'聖水洞','해운대':'海雲台'},
      f:{'서울특별시':'ソウル特別市','부산광역시':'釜山広域市','대구광역시':'大邱広域市','인천광역시':'仁川広域市','광주광역시':'光州広域市','대전광역시':'大田広域市','울산광역시':'蔚山広域市','세종특별자치시':'世宗特別自治市','경기도':'京畿道','강원특별자치도':'江原特別自治道','충청북도':'忠清北道','충청남도':'忠清南道','전북특별자치도':'全北特別自治道','전라남도':'全羅南道','경상북도':'慶尚北道','경상남도':'慶尚南道','제주특별자치도':'済州特別自治道'},
      tip:function(f,n){return f+' · 百年老舗 '+n+' 軒';},
      ph:'地域・街の名前で検索（例：全州、海雲台、聖水洞、江南駅）'}
  };

  function spread(svg){
    var MOV=['세종','인천','부산','대전','울산','충북','광주','충남'];
    var P=[].slice.call(svg.querySelectorAll('.pin')).map(function(g){ var rc=g.querySelector('rect'); return {g:g,k:g.getAttribute('data-r'),t:g.querySelector('text'),rc:rc,x:+rc.getAttribute('x'),y:+rc.getAttribute('y'),w:+rc.getAttribute('width'),h:+rc.getAttribute('height')}; });
    function ov(a,b){ return a.x<b.x+b.w-0.5 && b.x<a.x+a.w-0.5 && a.y<b.y+b.h-0.5 && b.y<a.y+a.h-0.5; }
    function free(m){ for (var i=0;i<P.length;i++){ if(P[i]!==m && ov(m,P[i])) return false; } return true; }
    for (var pass=0; pass<4; pass++){
      var moved=false;
      for (var i=0;i<P.length;i++) for (var j=i+1;j<P.length;j++){
        var a=P[i], b=P[j]; if(!ov(a,b)) continue;
        var ia=MOV.indexOf(a.k), ib=MOV.indexOf(b.k);
        var m = (ia<0 && ib<0) ? b : (ia<0 ? b : (ib<0 ? a : (ia<ib ? a : b))), o = m===a ? b : a;
        var c=[[0,o.y+o.h+2-m.y],[0,o.y-m.h-2-m.y],[o.x+o.w+2-m.x,0],[o.x-m.w-2-m.x,0]].sort(function(p,q){return Math.abs(p[0])+Math.abs(p[1])-Math.abs(q[0])-Math.abs(q[1]);});
        var pick=c[0];
        for (var z=0; z<c.length; z++){ m.x+=c[z][0]; m.y+=c[z][1]; var ok=free(m); m.x-=c[z][0]; m.y-=c[z][1]; if(ok){ pick=c[z]; break; } }
        m.x+=pick[0]; m.y+=pick[1];
        m.t.setAttribute('x', +m.t.getAttribute('x')+pick[0]); m.t.setAttribute('y', +m.t.getAttribute('y')+pick[1]);
        m.rc.setAttribute('x', m.x); m.rc.setAttribute('y', m.y); moved=true;
      }
      if(!moved) break;
    }
  }
  function addGmaps(){
    document.querySelectorAll('a[href*="map.kakao.com/?q="]:not([data-gm])').forEach(function(a){
      a.setAttribute('data-gm','1'); var q=a.getAttribute('href').split('?q=')[1]; if(!q) return;
      var g=document.createElement('a'); g.href='https://www.google.com/maps/search/?api=1&query='+q; g.target='_blank'; g.rel='noopener';
      g.textContent='Google Maps'; g.className='fs-gm notranslate'; g.setAttribute('translate','no');
      a.parentNode.insertBefore(g, a.nextSibling);
    });
  }
  function fixPlaces(){
    addGmaps();
    var D = PL[CUR]; if (!D) return;
    document.querySelectorAll('svg').forEach(function(svg){
      var pins = svg.querySelectorAll('.pin'); if (!pins.length) return;
      svg.classList.add('notranslate'); svg.setAttribute('translate','no');
      var ch=false;
      pins.forEach(function(g){
        var pn = g.querySelector('tspan.pn'); if (!pn || !D.s[pn.textContent]) return; ch=true;
        pn.textContent = D.s[pn.textContent];
        var t = g.querySelector('text'), rc = g.querySelector('rect'), b = t.getBBox();
        if (rc && b.width) { rc.setAttribute('x', b.x-9); rc.setAttribute('y', b.y-4); rc.setAttribute('width', b.width+18); rc.setAttribute('height', b.height+8); }
      });
      if (ch) spread(svg);
      svg.querySelectorAll('path > title').forEach(function(ti){
        var m = ti.textContent.match(/^(\S+) · 백년가게 (\d+)곳$/); if (m && D.f[m[1]]) ti.textContent = D.tip(D.f[m[1]], m[2]);
      });
    });
    document.querySelectorAll('#quick button[data-n]').forEach(function(b){
      var k = b.getAttribute('data-n'); if (D.s[k] && !b.classList.contains('notranslate')) { b.classList.add('notranslate'); b.setAttribute('translate','no'); b.textContent = '#'+D.s[k]; }
    });
    document.querySelectorAll('.rank.rg[data-k]').forEach(function(b){ var k=b.getAttribute('data-k'); if (D.s[k] && b.textContent!==D.s[k]) { b.classList.add('notranslate'); b.setAttribute('translate','no'); b.textContent=D.s[k]; } });
    var q = document.getElementById('q'); if (q && q.placeholder && /[가-힣]/.test(q.placeholder)) q.placeholder = D.ph;
  }
  function ui(){
    mark();
    var w = document.createElement('span'); w.className='fs-lang notranslate'; w.setAttribute('translate','no');
    w.setAttribute('role','group'); w.setAttribute('aria-label','Language / 언어');
    w.innerHTML='<a href="?hl=ko" data-l="ko" lang="ko" aria-label="한국어"><span class="f">한국어</span><span class="s">KO</span></a><a href="?hl=en" data-l="en" lang="en" aria-label="English"><span class="f">English</span><span class="s">EN</span></a><a href="?hl=zh-CN" data-l="zh-CN" lang="zh-CN" aria-label="中文"><span class="f">中文</span><span class="s">中文</span></a><a href="?hl=ja" data-l="ja" lang="ja" aria-label="日本語"><span class="f">日本語</span><span class="s">日本</span></a>';
    var on=w.querySelector('[data-l="'+CUR+'"]'); on.className='on'; on.setAttribute('aria-current','true');
    w.addEventListener('click', function(e){ var t=e.target.closest('a'); if(t) { e.preventDefault(); setLang(t.getAttribute('data-l')); } });
    var host = document.querySelector('header nav') || document.querySelector('.top .nav');
    if (host && host.matches('.nav')) w.style.marginLeft='auto';
    if (host) host.appendChild(w); else { w.className+=' float'; document.body.appendChild(w); }
    if (host && !matchMedia('(display-mode: standalone)').matches) {
      instBtn = document.createElement('button'); instBtn.type='button'; instBtn.className='fs-inst'; instBtn.textContent = ({en:'Install app', ja:'アプリ追加', 'zh-CN':'安装应用'})[NATIVE] || '앱 설치';
      instBtn.style.display = INST ? '' : 'none';
      instBtn.onclick = function(){ if (!INST) return; INST.prompt(); INST.userChoice.finally(function(){ INST = null; instBtn.style.display='none'; }); };
      host.appendChild(instBtn);
    }
    if (CUR!=='ko' && !NATIVE) {
      var note=document.createElement('div'); note.className='fs-tr-note notranslate'; note.setAttribute('translate','no');
      note.textContent=NOTE[CUR];
      var m=document.querySelector('main, .wrap'); if(m && m.parentNode) m.parentNode.insertBefore(note,m);
      var g=document.createElement('div'); g.id='google_translate_element'; g.style.display='none'; document.body.appendChild(g);
      window.googleTranslateElementInit=function(){ new google.translate.TranslateElement({pageLanguage:'ko',includedLanguages:'en,zh-CN,ja,ko',autoDisplay:false},'google_translate_element'); };
      var s=document.createElement('script'); s.src='https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'; document.body.appendChild(s);
      fixPlaces(); var pend=false;
      new MutationObserver(function(){ if(pend) return; pend=true; requestAnimationFrame(function(){ pend=false; fixPlaces(); }); }).observe(document.body,{childList:true,subtree:true});
    }
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', ui); else ui();
})();
