/* FoodSearch KR 언어 전환 (한국어 / English / 中文) - Google 번역 사용 */
(function(){
  var m0 = document.cookie.match(/googtrans=\/ko\/([A-Za-z-]+)/);
  var CUR = m0 ? m0[1] : 'ko';
  if (CUR!=='en' && CUR!=='zh-CN') CUR='ko';
  var css = document.createElement('style');
  css.textContent = '.fs-lang{display:inline-flex;gap:2px;margin-left:14px;background:#fff;border-radius:999px;padding:3px;box-shadow:0 1px 4px rgba(0,0,0,.18);font-size:13px;line-height:1;vertical-align:middle;white-space:nowrap}'+
    '.fs-lang a{padding:5px 9px;border-radius:999px;color:#495057!important;font-weight:700!important;margin:0!important;cursor:pointer;text-decoration:none!important;font-size:13px!important}'+
    '.fs-lang a.on{background:#e8590c;color:#fff!important}'+
    '.fs-lang.float{position:fixed;top:10px;right:10px;z-index:9999;margin:0}'+
    '@media(max-width:560px){.fs-lang a{padding:5px 7px;font-size:12px!important}header nav a{margin-left:10px!important}}'+
    'iframe.skiptranslate,.VIpgJd-ZVi9od-ORHb-OEVmcd,#goog-gt-tt,.VIpgJd-yAWNEb-L7lbkb{display:none!important}body{top:0!important}'+
    '.VIpgJd-yAWNEb-VIpgJd-fmcmS-sn54Q{background:none!important;box-shadow:none!important}'+
    '.fs-tr-note{max-width:820px;margin:8px auto;padding:8px 14px;font-size:13px;color:#495057;background:#fff4e6;border-radius:8px}';
  document.head.appendChild(css);
  function clearCk(){ var h=location.hostname, x=';path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie='googtrans='+x; document.cookie='googtrans='+x+';domain='+h; document.cookie='googtrans='+x+';domain=.'+h; }
  function setLang(l){
    if (l===CUR) return;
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
    'zh-CN': '本页面由 Google 翻译从韩语自动翻译。店名和地址可能以原文显示。'
  };
  function ui(){
    mark();
    var w = document.createElement('span'); w.className='fs-lang notranslate'; w.setAttribute('translate','no');
    w.innerHTML='<a data-l="ko" lang="ko">한국어</a><a data-l="en" lang="en">English</a><a data-l="zh-CN" lang="zh-CN">中文</a>';
    w.querySelector('[data-l="'+CUR+'"]').className='on';
    w.addEventListener('click', function(e){ var t=e.target.closest('a'); if(t) { e.preventDefault(); setLang(t.getAttribute('data-l')); } });
    var host = document.querySelector('header nav') || document.querySelector('.top .nav');
    if (host && host.matches('.nav')) w.style.marginLeft='auto';
    if (host) host.appendChild(w); else { w.className+=' float'; document.body.appendChild(w); }
    if (CUR!=='ko') {
      var note=document.createElement('div'); note.className='fs-tr-note notranslate'; note.setAttribute('translate','no');
      note.textContent=NOTE[CUR];
      var m=document.querySelector('main, .wrap'); if(m && m.parentNode) m.parentNode.insertBefore(note,m);
      var g=document.createElement('div'); g.id='google_translate_element'; g.style.display='none'; document.body.appendChild(g);
      window.googleTranslateElementInit=function(){ new google.translate.TranslateElement({pageLanguage:'ko',includedLanguages:'en,zh-CN,ko',autoDisplay:false},'google_translate_element'); };
      var s=document.createElement('script'); s.src='https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'; document.body.appendChild(s);
    }
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', ui); else ui();
})();
