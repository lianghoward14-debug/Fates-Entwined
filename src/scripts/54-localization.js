(function () {
  'use strict';
  const storageKey = 'fate_language';
  const normalize = value => String(value).replace(/\s+/g, ' ').trim();
  const key = value => normalize(value).toLowerCase();
  const japanesePairs = [...(window.FateJapaneseContent || []), ...Object.entries(window.FateJapaneseCatalog || {}), ...(window.FateJapaneseLore || [])];
  const chinesePairs = window.FateChineseContent || [];
  let pairs = japanesePairs;
  let catalog = new Map(pairs.filter(([en]) => !/ZXQ\d+QXZ/.test(en)).map(([en, ja]) => [key(en), ja]));
  const reverse = new Map([...japanesePairs, ...chinesePairs].filter(([en]) => !/ZXQ\d+QXZ/.test(en)).map(([en, ja]) => [key(ja), en]));
  const cache = new Map();
  const originals = new WeakMap();
  const attributes = new WeakMap();
  const missing = new Set();
  const escaped = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const makeTemplates = pairs => pairs.filter(([en]) => /ZXQ\d+QXZ/.test(en)).map(([en, ja]) => {
    const ids = [];
    const chunks = normalize(en).split(/(ZXQ\d+QXZ)/g);
    const literal = chunks.filter(s => !/^ZXQ\d+QXZ$/.test(s)).join('');
    const pattern = chunks.map(s => {
      if (/^ZXQ\d+QXZ$/.test(s)) { ids.push(s); return '(.+?)'; }
      return escaped(s);
    }).join('');
    return { regex:new RegExp('^' + pattern + '$', 'i'), ids, ja, weight:literal.length };
  }).filter(t => t.weight >= 5).sort((a, b) => b.weight - a.weight);
  let templates = makeTemplates(pairs);
  const baseProtectedSelector = '[translate="no"],[data-no-translate],[contenteditable],#title-language-btn,#title-chinese-btn,.war2-player-identity>b,.tp-name,.pb-name,.profile-name,.social-friend-name,.social-online-card-name,.social-dm-name,.social-dm-text,.social-dm-header-name,.ingame-chat-name,.wc-msg-text,.wc-msg-name,.party-member-copy > strong,.social-online-info > div:first-child';
  let protectedSelector = baseProtectedSelector;
  let excluded;

  const attributeNames = ['title', 'aria-label', 'placeholder', 'alt'];
  let language = 'en';
  try { language = ['ja', 'zh-CN'].includes(localStorage.getItem(storageKey)) ? localStorage.getItem(storageKey) : 'en'; } catch (_) {}
  const isWebsiteClient = () => !window.FateElectronZoom && !window.FateDesktopUpdater;
  function websiteJapanesePrivacyActive() {
    return language === 'ja' && isWebsiteClient();
  }
  const blockedCinematicSubtitles = new Set([
    'I got fired from my job over Chinese lesbians',
    'Agree to these terms, or you might find an exploding pineapple on your doorstep one day',
    'you look exactly like the last 97 men I decapitated!',
    'Anyone wanna fill me in on who this Hitler guy was',
    "I know it sucks watching me dismemeber, decapitate, and disembowel your mother like that, but for Christ's sake, she was a zombie!",
    "There's no point trying to run. I'll just put a bullet through your skull.",
    "The next time Zsofia even thinks about touching my waffles, im stabbing her!",
    'Do you think I can blackmail the principal by leaving my bra inside his office?',
    "No, I'm not driving you to the gay strip club again",
    'Soldiers, The only red i want to see in Beijing, is the blood of a dead commie!',
    'Eating your own shit is High T, it has zinc and magnesium .',
    'I will burn this planet down before I spend another minute among these foids',
    'Unmatched speed and agility - her body count is in the thousands',
    'Berkeley hoodie? Check. Boba addiction? Check. Anime fan? Check. Bonus section: virgin and leetcode? Check.',
    "That giant cleaver is cool and all but what's the point if I just blow your brains out from over here?"
  ]);
  const blockedChatterClips = new Set([
    'lydia:0','lydia:1','lydia:2','lydia:4',
    'phil:3','phil:4',
    'mark:0','mark:1','mark:2','mark:4',
    'jake:0','jake:1','jake:2','jake:3','jake:4',
    'jimmy:0','jimmy:1','jimmy:2','jimmy:3','jimmy:4',
    'santiago:3','maja:0','maja:4','rozsiZsofia:0',
    'taylor:2','taylor:3','taylor:4',
    'majaUniversity:0','majaUniversity:2','majaUniversity:3','majaUniversity:4',
    'hugh:3','boleslaw:3','boleslaw:4'
  ]);
  function applyWebsiteJapanesePrivacy() {
    const active = websiteJapanesePrivacyActive();
    document.documentElement.classList.toggle('fate-web-ja-privacy', active);
    const worldChat = document.getElementById('world-chat-widget');
    if (worldChat) {
      worldChat.hidden = active;
      worldChat.style.display = active ? 'none' : '';
      worldChat.setAttribute('aria-hidden', String(active));
    }
    ['ig-chat-tab-world', 'ingame-chat-view-world'].forEach(id => {
      const node = document.getElementById(id);
      if (node) node.hidden = active;
    });
    document.querySelectorAll('#sp-wc-input, .side-panel-world-chat, [data-chat-view="world"]').forEach(node => {
      node.hidden = active;
    });
    if (active) {
      window.FateIdleChatter?.reset?.();
      window.switchInGameChatTab?.('lobby');
    }
  }
  function translatedCore(core, depth) {
    const direct = catalog.get(key(core));
    if (direct) return direct;
    if (depth < 2) {
      // Wrappers are presentation punctuation, not part of authored dialogue.
      const quote = core.match(/^([“"‘'])([\s\S]+)([”"’'])$/);
      if (quote) { const middle = translatedCore(quote[2], depth + 1); if (middle) return '「' + middle + '」'; }
      for (const t of templates) {
        const match = normalize(core).match(t.regex);
        if (!match) continue;
        const values = new Map(t.ids.map((id, i) => [id, catalog.get(key(match[i + 1])) || match[i + 1]]));
        return t.ja.replace(/ZXQ\d+QXZ/g, id => values.get(id) || id);
      }
      const suffix = core.match(/^(.+?)(\s*[:：]|\s*\(\d+\)|\s*[.!…])$/);
      if (suffix) { const label = catalog.get(key(suffix[1])); if (label) return label + suffix[2].replace(':', '：'); }
      // Joined AI dialogue and multi-paragraph effect descriptions.
      const sentences = core.split(/(?<=[.!?])\s+|\n+/);
      if (sentences.length > 1) {
        const translated = sentences.map(s => translatedCore(s, depth + 1) || s);
        if (translated.some((s, i) => s !== sentences[i])) return translated.join('\n');
      }
    }
    return null;
  }
  function translate(value) {
    const source = String(value == null ? '' : value);
    if (language === 'en' || !/[a-z]/i.test(source)) return source;
    if (cache.has(source)) return cache.get(source);
    const core = source.trim();
    let result = translatedCore(core, 0);
    if (!result) {
      const patterns = language === 'zh-CN' ? [
        [/^Turn (\d+)(\/\d+)?$/i, (_, n, total) => '回合 ' + n + (total || '')],
        [/^(?:Zone|Realm|Front) ([IVX\d]+)$/i, (_, n) => '区域 ' + n],
        [/^Player (\d+) Wins!$/i, (_, n) => '玩家' + n + '获胜！'],
        [/^Pass to Player (\d+)$/i, (_, n) => '交给玩家' + n],
        [/^P(\d+) Deck$/i, (_, n) => '玩家' + n + '的卡组'],
        [/^(\d+)\s*\/\s*(\d+) cards$/i, (_, n, max) => n + ' / ' + max + ' 张'],
        [/^Controls (\d+) of (\d+) Zones$/i, (_, n, total) => '控制' + total + '个区域中的' + n + '个'],
        [/^Version (.+)$/i, (_, version) => '版本 ' + version]
      ] : [
        [/^Turn (\d+)(\/\d+)?$/i, (_, n, total) => 'ターン ' + n + (total || '')],
        [/^(?:Zone|Realm|Front) ([IVX\d]+)$/i, (_, n) => 'ゾーン ' + n],
        [/^Player (\d+) Wins!$/i, (_, n) => 'プレイヤー' + n + 'の勝利！'],
        [/^Pass to Player (\d+)$/i, (_, n) => 'プレイヤー' + n + 'に交代'],
        [/^P(\d+) Deck$/i, (_, n) => 'プレイヤー' + n + 'のデッキ'],
        [/^(\d+)\s*\/\s*(\d+) cards$/i, (_, n, max) => n + ' / ' + max + ' 枚'],
        [/^Controls (\d+) of (\d+) Zones$/i, (_, n, total) => total + 'ゾーン中' + n + 'ゾーンを支配'],
        [/^Version (.+)$/i, (_, version) => 'バージョン ' + version]
      ];
      for (const [pattern, replacement] of patterns) if (pattern.test(core)) { result = core.replace(pattern, replacement); break; }
    }
    if (!result && missing.size < 2000 && /[a-z]{3}/i.test(core)) missing.add(core);
    const rendered = result ? source.slice(0, source.indexOf(core)) + result + source.slice(source.indexOf(core) + core.length) : source;
    if (cache.size > 6000) cache.clear();
    cache.set(source, rendered);
    return rendered;
  }
  function sourceText(node) {
    if (!node) return '';
    if (node.nodeType === 3) { const p = originals.get(node); return p && p.rendered === node.nodeValue ? p.source : (reverse.get(key(node.nodeValue)) || node.nodeValue); }
    return Array.from(node.childNodes || [], sourceText).join('');
  }
  function updateText(node) {
    if (!node.parentElement || node.parentElement.closest(excluded)) return;
    const prior = originals.get(node);
    const source = prior && node.nodeValue === prior.rendered ? prior.source : (language === 'en' ? reverse.get(key(node.nodeValue)) || node.nodeValue : node.nodeValue);
    const rendered = translate(source);
    if (rendered !== node.nodeValue) node.nodeValue = rendered;
    if (rendered !== source) originals.set(node, { source, rendered });
    else originals.delete(node);
  }
  function updateAttributes(el) {
    if (el.closest('script,style,' + protectedSelector)) return;
    const prior = attributes.get(el) || {};
    for (const name of attributeNames) {
      if (!el.hasAttribute(name)) { delete prior[name]; continue; }
      const current = el.getAttribute(name);
      const source = prior[name] && current === prior[name].rendered ? prior[name].source : current;
      const rendered = translate(source);
      if (rendered !== current) el.setAttribute(name, rendered);
      if (rendered !== source) prior[name] = { source, rendered }; else delete prior[name];
    }
    attributes.set(el, prior);
  }
  function visit(root) {
    if (root.nodeType === 3) { updateText(root); return; }
    if (root.nodeType !== 1 || root.closest('script,style,' + protectedSelector)) return;
    updateAttributes(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) { return node.nodeType === 1 && node.matches('script,style,' + protectedSelector) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    while (walker.nextNode()) {
      if (walker.currentNode.nodeType === 3) updateText(walker.currentNode); else updateAttributes(walker.currentNode);
    }
  }
  const observer = new MutationObserver(records => {
    if (language === 'en') return;
    observer.disconnect();
    try {
      const roots = new Set();
      records.forEach(record => {
        if (record.type === 'childList') record.addedNodes.forEach(node => roots.add(node)); else roots.add(record.target);
      });
      roots.forEach(root => {
        if (!root.isConnected) return;
        for (let parent = root.parentNode; parent; parent = parent.parentNode) {
          if (roots.has(parent)) return;
        }
        visit(root);
      });
      if (websiteJapanesePrivacyActive()) applyWebsiteJapanesePrivacy();
    } finally { observe(); }
  });
  // Observe only opted-in screens. Closed dialogs must be collectible.
  const screens = new Set();
  function visitScreens(){
    for(const ref of screens){
      const root = ref.deref();
      if(!root?.host.isConnected){ screens.delete(ref); continue; }
      for(const child of root.children)visit(child);
    }
  }
  function watchScreen(root){
    const ref = new WeakRef(root);
    screens.add(ref);
    if(language !== 'en'){
      for(const child of root.children)visit(child);
      observer.observe(root, screenOptions);
    }
  }
  const screenOptions = {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:attributeNames};
  function observe() {
    for(const ref of screens){
      const root = ref.deref();
      if(!root?.host.isConnected){ screens.delete(ref); continue; }
      if(language !== 'en')observer.observe(root,screenOptions);
    }
    if (language !== 'en') observer.observe(document.body, { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:attributeNames });
  }
  // Translated headings can wrap differently. Fit the shared store column
  // from its physical viewport position rather than a fixed header allowance.
  let layoutFrame = 0;
  function storeIsVisible() {
    return document.getElementById('s-challenger')?.classList.contains('active')
      && document.getElementById('ch-content')?.dataset.activeTab === 'store';
  }
  function fitStoreViewport() {
    layoutFrame = 0;
    if (!storeIsVisible()) return;
    const column = document.querySelector('#s-challenger .ch-store-market-column');
    if (!column || !column.getClientRects().length) return;
    if (!window.matchMedia('(min-width:1181px) and (min-height:720px)').matches) {
      column.style.removeProperty('height'); column.style.removeProperty('max-height'); return;
    }
    const rect = column.getBoundingClientRect();
    // CSS zoom affects both offsetWidth and client rectangles in Chromium.
    // Use the authored store scale, and never expand past the proven CSS budget.
    const scale = Number(getComputedStyle(column.closest('.ch-store-v3') || column).zoom) || 1;
    const height = Math.max(0, Math.min(
      (window.innerHeight - rect.top - 24) / scale,
      (window.innerHeight - 300 - Math.max(0, rect.top - 277) - (language !== 'en' ? 36 : 0)) / scale
    ));
    const value = height.toFixed(2) + 'px';
    if (column.style.height !== value) {
      column.style.setProperty('height', value, 'important');
      column.style.setProperty('max-height', value, 'important');
    }
  }
  function scheduleLayout() {
    if (storeIsVisible() && !layoutFrame) layoutFrame = requestAnimationFrame(fitStoreViewport);
  }
  window.addEventListener('resize', scheduleLayout);
  window.addEventListener('fate-challenger-tab-changed', scheduleLayout);
  window.addEventListener('fate-screen-changed', scheduleLayout);
  new MutationObserver(records => {
    if (!storeIsVisible()) return;
    if (records.some(record => {
      const node = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      return node?.closest('#s-challenger');
    })) scheduleLayout();
  }).observe(document.body, {
    subtree:true, childList:true, characterData:true
  });
  document.fonts?.ready.then(scheduleLayout);
  function apply() {
    observer.disconnect(); cache.clear(); missing.clear();
    // Restore authored text before changing catalogs, including Chinese-only
    // story sections that Japanese intentionally leaves in English.
    const nextLanguage = language;
    language = 'en';
    protectedSelector = baseProtectedSelector;
    excluded = 'script,style,textarea,input,' + protectedSelector;
    visit(document.body);
    visitScreens();
    language = nextLanguage;
    protectedSelector = baseProtectedSelector + (language === 'ja' ? ',.card-flavor,.card-info-flavor,#s-campaign-intro' : '');
    excluded = 'script,style,textarea,input,' + protectedSelector;
    pairs = language === 'zh-CN' ? chinesePairs : japanesePairs;
    catalog = new Map(pairs.filter(([en]) => !/ZXQ\d+QXZ/.test(en)).map(([en, text]) => [key(en), text]));
    templates = makeTemplates(pairs);
    document.documentElement.lang = language;
    visit(document.body);
    visitScreens();
    const button = document.getElementById('title-language-btn');
    if (button) {
      button.textContent = language === 'ja' ? 'English' : '日本語'; button.lang = language === 'ja' ? 'en' : 'ja';
      button.setAttribute('aria-label', language === 'ja' ? 'Switch to English' : '日本語に切り替える');
      button.setAttribute('aria-pressed', String(language === 'ja'));
    }
    const chineseButton = document.getElementById('title-chinese-btn');
    if (chineseButton) {
      chineseButton.textContent = language === 'zh-CN' ? 'English' : '简体中文';
      chineseButton.lang = language === 'zh-CN' ? 'en' : 'zh-CN';
      chineseButton.setAttribute('aria-label', language === 'zh-CN' ? 'Switch to English' : '切换为简体中文');
      chineseButton.setAttribute('aria-pressed', String(language === 'zh-CN'));
    }
    observe();
    window.FateCardTextureCache?.clear?.();
    window.FateMatchRendererAdapter?.resetBoardViewport?.('language-change');
    applyWebsiteJapanesePrivacy();
    window.dispatchEvent(new CustomEvent('fate-language-change', { detail:{ language } }));
    window.dispatchEvent(new Event('resize'));
  }
  window.FateI18n = Object.freeze({
    t:translate, sourceText, watchScreen,
    getLanguage:() => language,
    report:() => ({language, messages:catalog.size, templates:templates.length, missing:Array.from(missing)}),
    setLanguage(next) { if (!['en', 'ja', 'zh-CN'].includes(next)) return; language = next; try { localStorage.setItem(storageKey, language); } catch (_) {} apply(); },
    toggle() { this.setLanguage(language === 'ja' ? 'en' : 'ja'); }
  });
  window.FatePrivacyPolicy = Object.freeze({
    websiteJapanesePrivacyActive,
    worldChatDisabled:websiteJapanesePrivacyActive,
    chatterDisabled:() => false,
    chatterClipDisabled:key => websiteJapanesePrivacyActive() && blockedChatterClips.has(String(key || '')),
    cinematicSubtitleDisabled:line => websiteJapanesePrivacyActive() && blockedCinematicSubtitles.has(String(line || '').trim()),
    apply:applyWebsiteJapanesePrivacy
  });
  document.getElementById('title-language-btn')?.addEventListener('click', () => window.FateI18n.toggle());
  document.getElementById('title-chinese-btn')?.addEventListener('click', () => window.FateI18n.setLanguage(language === 'zh-CN' ? 'en' : 'zh-CN'));
  apply();
})();
