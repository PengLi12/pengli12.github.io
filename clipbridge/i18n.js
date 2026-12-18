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

  function addSelector() {
    if (document.getElementById('cb-lang')) return;
    var nav = document.querySelector('header .nav') || document.querySelector('header') || document.body;
    var sel = document.createElement('select');
    sel.id = 'cb-lang';
    sel.setAttribute('aria-label', 'Language');
    sel.style.cssText = 'margin-left:14px;padding:4px 8px;border:1px solid #e6e6eb;border-radius:8px;font-size:12.5px;background:#fff;color:#1d1d1f;cursor:pointer;';
    var opts = [['zh-Hans', '简体中文'], ['zh-Hant', '繁體中文'], ['en', 'English'], ['ja', '日本語'], ['ko', '한국어']];
    for (var i = 0; i < opts.length; i++) {
      var o = document.createElement('option');
      o.value = opts[i][0];
      o.textContent = opts[i][1];
      if (opts[i][0] === LANG) o.selected = true;
      sel.appendChild(o);
    }
    sel.addEventListener('change', function () {
      try { localStorage.setItem('cb_lang', sel.value); } catch (e) {}
      location.reload();
    });
    nav.appendChild(sel);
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
