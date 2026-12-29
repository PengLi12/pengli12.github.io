// 官网轻量国际化：按文本节点/属性精确匹配中文原文查表，右上角提供语言切换
(function () {
  var dict = window.CB_I18N || {};
  var SUPPORTED = ['zh-Hans', 'zh-Hant', 'en', 'ja', 'ko'];

  function detect() {
    var saved = null;
    try { saved = localStorage.getItem('cb_lang'); } catch (e) {}
    if (saved && SUPPORTED.indexOf(saved) >= 0) return saved;
    var nav = (navigator.language || 'zh-CN').toLowerCase();
    if (nav.indexOf('zh') === 0) {
      if (nav.indexOf('hant') >= 0 || nav.indexOf('tw') >= 0 || nav.indexOf('hk') >= 0 || nav.indexOf('mo') >= 0) return 'zh-Hant';
      return 'zh-Hans';
    }
    if (nav.indexOf('ja') === 0) return 'ja';
    if (nav.indexOf('ko') === 0) return 'ko';
    if (nav.indexOf('en') === 0) return 'en';
    return 'zh-Hans';
  }

  var LANG = detect();
  window.cbLang = LANG;

  function t(s) {
    if (LANG === 'zh-Hans' || !s) return s;
    var m = dict[LANG];
    if (m && Object.prototype.hasOwnProperty.call(m, s)) return m[s];
    return s;
  }
  window.t = t;

  var HAN = /[\u4e00-\u9fff]/;

  function translateTextNode(node) {
    var raw = node.nodeValue;
    if (!raw || !HAN.test(raw)) return;
    var s = raw.trim();
    if (!s) return;
    var tr = t(s);
    if (tr !== s) {
      var i = raw.indexOf(s);
      node.nodeValue = raw.slice(0, i) + tr + raw.slice(i + s.length);
    }
  }

  var ATTRS = ['alt', 'title', 'placeholder', 'aria-label', 'content'];
  function translateAttrs(el) {
    if (!el.getAttribute) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var v = el.getAttribute(a);
      if (v && HAN.test(v)) {
        var s = v.trim();
        var tr = t(s);
        if (tr !== s) el.setAttribute(a, tr);
      }
    }
  }

  var LANG_OPTS = [['zh-Hans', '简体中文'], ['zh-Hant', '繁體中文'], ['en', 'English'], ['ja', '日本語'], ['ko', '한국어']];

  function injectLangCss() {
    if (document.getElementById('cb-lang-style')) return;
    var style = document.createElement('style');
    style.id = 'cb-lang-style';
    style.textContent = ''
      + '.cb-lang-wrap{position:relative;flex-shrink:0;margin-left:2px}'
      + '.cb-lang-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 10px;'
      + 'border:1px solid var(--line,#e6e6eb);border-radius:8px;background:#fff;color:var(--ink,#1d1d1f);'
      + 'font-size:12.5px;line-height:1;font-family:inherit;font-weight:400;cursor:pointer;white-space:nowrap;'
      + 'transition:border-color .15s,background .15s;-webkit-tap-highlight-color:transparent}'
      + '.cb-lang-btn:hover{border-color:#d6d6dc}'
      + '.cb-lang-btn svg{display:block;flex:0 0 auto}'
      + '.cb-lang-globe{width:14px;height:14px;stroke:currentColor;fill:none;opacity:.75}'
      + '.cb-lang-chev{width:10px;height:10px;stroke:currentColor;fill:none;opacity:.55;transition:transform .18s}'
      + '.cb-lang-wrap.open .cb-lang-chev{transform:rotate(180deg)}'
      + '.cb-lang-label{display:inline-block;line-height:1}'
      + '.cb-lang-menu{position:absolute;top:calc(100% + 6px);right:0;min-width:128px;padding:4px;'
      + 'background:#fff;border:1px solid var(--line,#e6e6eb);border-radius:10px;'
      + 'box-shadow:0 10px 28px rgba(0,0,0,.12);display:none;z-index:120}'
      + '.cb-lang-wrap.open .cb-lang-menu{display:block}'
      + '.cb-lang-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:7px 10px;'
      + 'border:0;border-radius:6px;background:none;color:var(--ink,#1d1d1f);font-size:12.5px;line-height:1.4;'
      + 'font-family:inherit;text-align:left;white-space:nowrap;cursor:pointer}'
      + '.cb-lang-item:hover{background:#f2f2f7}'
      + '.cb-lang-item.active{color:var(--blue,#0a84ff);font-weight:500}'
      + '@media(max-width:720px){'
      + '.cb-lang-wrap{margin-left:0}'
      + '.cb-lang-btn{height:28px;padding:0 8px;gap:4px;font-size:11.5px}'
      + '.cb-lang-globe{width:12px;height:12px}'
      + '.cb-lang-chev{width:9px;height:9px}'
      + '}';
    document.head.appendChild(style);
  }

  function addSelector() {
    if (document.getElementById('cb-lang')) return;
    injectLangCss();
    var nav = document.querySelector('header .nav') || document.querySelector('header') || document.body;
    var cur = LANG_OPTS[0][1];
    for (var k = 0; k < LANG_OPTS.length; k++) {
      if (LANG_OPTS[k][0] === LANG) { cur = LANG_OPTS[k][1]; break; }
    }

    var wrap = document.createElement('div');
    wrap.id = 'cb-lang';
    wrap.className = 'cb-lang-wrap';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cb-lang-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Language');
    btn.innerHTML = '<svg class="cb-lang-globe" viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'
      + '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/>'
      + '<path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>'
      + '<span class="cb-lang-label"></span>'
      + '<svg class="cb-lang-chev" viewBox="0 0 24 24" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
    btn.querySelector('.cb-lang-label').textContent = cur;

    var menu = document.createElement('div');
    menu.className = 'cb-lang-menu';
    menu.setAttribute('role', 'listbox');
    for (var i = 0; i < LANG_OPTS.length; i++) {
      var item = document.createElement('button');
      item.type = 'button';
      item.className = 'cb-lang-item' + (LANG_OPTS[i][0] === LANG ? ' active' : '');
      item.setAttribute('role', 'option');
      item.setAttribute('data-val', LANG_OPTS[i][0]);
      item.setAttribute('aria-selected', LANG_OPTS[i][0] === LANG ? 'true' : 'false');
      item.textContent = LANG_OPTS[i][1];
      item.addEventListener('click', function () {
        try { localStorage.setItem('cb_lang', this.getAttribute('data-val')); } catch (e) {}
        location.reload();
      });
      menu.appendChild(item);
    }

    function setOpen(open) {
      if (open) wrap.classList.add('open'); else wrap.classList.remove('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!wrap.classList.contains('open'));
    });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });

    wrap.appendChild(btn);
    wrap.appendChild(menu);
    nav.appendChild(wrap);
  }

  function run() {
    if (LANG !== 'zh-Hans') {
      document.documentElement.setAttribute('lang', LANG);
      if (document.title) {
        var tt = t(document.title.trim());
        if (tt) document.title = tt;
      }
      var all = document.querySelectorAll('[alt],[title],[placeholder],[aria-label],meta[content]');
      for (var i = 0; i < all.length; i++) translateAttrs(all[i]);
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          var p = n.parentNode;
          if (!p) return NodeFilter.FILTER_REJECT;
          var tag = p.nodeName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (var j = 0; j < nodes.length; j++) translateTextNode(nodes[j]);
    }
    addSelector();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
