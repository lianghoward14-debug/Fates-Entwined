// Winter Showcase. The Challenger economy owns all purchases, grants and listings.
window.FateChallengerStore = (() => {
  'use strict';
  const glyph={
   packs:'<path d="M6 7h12v15H6zM9 4h12v14M3 19V4h3M12 10l2.5 4-2.5 4-2.5-4Z"/>',
   market:'<path d="M3 9l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM4 12v9h16v-9M9 21v-6h6v6M9 9l1-6m5 6-1-6"/>',
   open:'<path d="M2 8h20v4H2zM4 12v9h16v-9M12 8v13M12 8C-1 9 7-5 12 8c5-13 13 1 0 0Z"/>',
   arrow:'<path d="m9 5 7 7-7 7"/>',
   crown:'<path d="m3 6 5 5 4-8 4 8 5-5-2 11H5zM6 20h12"/><path fill="currentColor" d="m12 10 1 2-1 2-1-2Z"/>',
   sun:'<circle cx="12" cy="12" r="5"/>'+Array.from({length:12},(_,i)=>'<path d="M12 2v3" transform="rotate('+i*30+' 12 12)"/>').join(''),
   snow:Array.from({length:6},(_,i)=>'<path d="M12 12V1m-2.6 2.6L12 6l2.6-2.4" transform="rotate('+i*60+' 12 12)"/>').join(''),
   helm:'<circle cx="12" cy="12" r="8.5"/><path d="m17 5-3 9-7 5 3-9zM10 10l4 4M12 1v3m0 16v3M1 12h3m16 0h3"/>',
   profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1c0-8 16-8 16 0v1Z"/>',
   refresh:'<path d="M3 10a9 9 0 0 1 16-3l2 3m0-6v6h-6M21 14A9 9 0 0 1 5 17l-2-3m0 6v-6h6"/>',
   history:'<path d="M3 11a9 9 0 1 1 1 6M2 5v6h6m4-4v6l4 2"/>',
   card:'<rect x="5" y="2" width="14" height="20" rx="1.5"/><path d="m12 7 3 5-3 5-3-5Z"/>',
   close:'<path d="m5 5 14 14m0-14L5 19"/>'
  };
  const icon=id=>'<svg class="si" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyph[id]+'</svg>';

  const dust=Array.from({length:82},(_,i)=>'<i style="left:'+((371*i*i+731*i+55)%997)/10+'%;top:'+((9301*i+217*i*i)%991)/10+'%;opacity:'+(i%9+1)/13+';width:'+(1+i%3)+'px"></i>').join('');
  const compass = (() => {
   const rays=Array.from({length:120},(_,i)=>'<path transform="rotate('+i*3+' 250 250)" d="M250 30v'+(i%10?i%5?6:14:24)+'"/>').join('');
   const stars=Array.from({length:8},(_,i)=>'<g transform="rotate('+i*45+' 250 250)"><path d="M250 3l10 26-10 25-10-25Z"/><path fill="currentColor" d="M250 2v52l-6-25Z"/></g>').join('');
   const spokes=Array.from({length:24},(_,i)=>'<path transform="rotate('+i*15+' 250 250)" d="M250 56 263 177 250 226 237 177Z"/>').join('');
   return '<svg viewBox="0 0 500 500" class="orbit ice" fill="none" stroke="currentColor"><circle cx="250" cy="250" r="222"/><circle cx="250" cy="250" r="217"/><circle cx="250" cy="250" r="198"/><circle cx="250" cy="250" r="181" stroke-dasharray="3 4"/>'+rays+stars+spokes+'</svg>';
  })();
  let selected = 'base';
  const local = (en, ja, zh) => {
    const language = window.FateI18n?.getLanguage();
    return language === 'ja' ? ja : language === 'zh-CN' ? zh : en;
  };
  // Read the game's live functions when rendering, after the online modules load.
  function catalog() {
    return [
      { id:'base', name:'Fates Entwined', category:local('Base Set','基本セット','基础系列'), symbol:'crown',
        scene:10, image:'Illustration3.png', size:8, price:PACK_COST_STARLIGHT, stock:'unopenedPacks',
        buy:buyPack, open:openNextPack, cards:getPackCardPool,
        story:local('From the shores of Pacifica to the streets of Telegraph, discover the characters at the heart of Fates Entwined.',
          'パシフィカの海岸からテレグラフの街角まで、Fates Entwined の物語を紡ぐ人々に出会おう。',
          '从帕西菲卡的海岸到电报街，结识《命运交织》的核心人物。') },
      { id:'snow', name:local('Snow on the Carpathians','カルパティアの雪','喀尔巴阡之雪'), category:local('Expansion I','拡張セット I','扩展包 I'), symbol:'snow',
        scene:15, image:'booster2.png', size:3, price:BOOSTER2_COST_STARLIGHT, stock:'unopenedBooster2Packs',
        buy:buyBooster2Pack, open:openNextBooster2Pack, cards:getBooster2CardPool,
        story:local('Return to the snowy forests of Wodny Potok, where an ancient sadness haunts Felicyta’s childhood memories.',
          '雪に覆われたヴォドニ・ポトクの森へ。フェリツィタの幼い日の記憶には、遠い昔の悲しみが宿る。',
          '重返沃德尼波托克的雪林。古老的忧伤萦绕在费利齐塔的童年回忆中。') },
      { id:'sun', name:local('El Sol Nunca Se Pone','太陽は決して沈まない','永不落日'), category:local('Expansion II','拡張セット II','扩展包 II'), symbol:'sun',
        scene:19, image:'booster4.png?v=20261024', size:3, price:BOOSTER4_COST_STARLIGHT, stock:'unopenedBooster4Packs',
        buy:buyBooster4Pack, open:openNextBooster4Pack, cards:getBooster4CardPool,
        story:local('The farmers and workers of Caribbea rise against the Old Elite. Join the struggle for a new beginning.',
          'カリベアの農民と労働者が旧支配層に立ち向かう。新しい時代を切り開く戦いに加わろう。',
          '加勒比亚的农民和工人奋起反抗旧权贵。加入这场争取新生的斗争。') },
      { id:'brave', name:local('Brave Horizons','ブレイブ・ホライズンズ','勇敢的地平线'), category:local('Character Pack','キャラクターパック','角色包'), symbol:'helm',
        scene:1, image:'booster3.png?v=2026090102', size:3, price:BOOSTER3_COST_STARLIGHT, stock:'unopenedBooster3Packs',
        buy:buyBooster3Pack, open:openNextBooster3Pack, cards:getBooster3CardPool,
        story:local('Meet the voyagers, artists and tacticians who look beyond familiar shores to make their own future.',
          '慣れ親しんだ岸辺を離れ、自らの手で未来を切り開く航海者、芸術家、戦術家たちに出会おう。',
          '结识那些离开熟悉的海岸、开创自己未来的航海家、艺术家和战术家。') },
      { id:'profile', name:local('Profile Picture','プロフィール画像','头像'), category:local('Profile','プロフィール','个人资料'), symbol:'profile',
        scene:11, image:'booster1.png', size:2, price:PROFILE_PACK_COST_STARLIGHT, stock:'unopenedProfilePacks',
        buy:buyProfilePack, open:openNextProfilePack,
        story:local('Unlock two profile pictures featuring characters from the world of Fates Entwined.',
          'Fates Entwined のキャラクターのプロフィール画像を2枚入手しよう。',
          '解锁两张《命运交织》角色头像。') }
    ];
  }

  const owned = pack => Number(USER_PROFILE[pack.stock]) || 0;
  const total = packs => packs.reduce((sum, pack) => sum + owned(pack), 0);
  const amount = price => `<span class="amount">${STARLIGHT_ICON}${price}</span>`;
  const art = pack => `<span class="wrapper"><img draggable="false" src="${pack.image}" alt=""></span>`;
  const contents = pack => pack.cards
    ? local(`${pack.size} cards`,`カード${pack.size}枚`,`${pack.size} 张卡牌`)
    : local('2 portraits','画像2枚','2 张头像');
  const openLabel = pack => `${icon('open')}${local('Open','開封','开启')} ×${owned(pack)}`;
  const packsLabel = () => local('My Packs','所持パック','我的卡包');
  const marketLabel = () => local('Marketplace','マーケット','交易市场');
  const cardsLabel = () => local('View cards','カード一覧','查看卡牌');

  function feature(root, pack) {
    root.dataset.pack = pack.id;
    root.querySelectorAll('[data-pick]').forEach(button => {
      const active = button.dataset.pick === pack.id;
      button.classList.toggle('chosen', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const title = pack.name === 'Snow on the Carpathians' ? 'Snow on the <br>Carpathians' : pack.name;
    root.querySelector('.winter-art').style.backgroundImage = `url("${FATE_BACKGROUND_URL('ingamebackgrouds/igb'+pack.scene+'.png')}")`;
    root.querySelector('.feature-art .wrapper img').src = pack.image;
    root.querySelector('.feature-copy').innerHTML = `
      <span class="eyebrow">${icon(pack.symbol)}${pack.category}</span>
      <h1>${title}</h1>
      <p>${pack.story}</p>
      <div class="facts">${icon('packs')}${local(contents(pack)+' per pack','1パックにつき'+contents(pack),'每包 '+contents(pack))}
        ${pack.cards ? `<u aria-hidden="true">◆</u><button data-panel="cards">${cardsLabel()} ${icon('arrow')}</button>` : ''}
      </div>
      <div class="actions">
        <button class="gold buy" data-buy="${pack.id}"><span></span>${amount(pack.price)}</button>
        ${owned(pack) ? `<button class="ghost open" data-open="${pack.id}">${openLabel(pack)}</button>` : ''}
      </div>`;
    syncPrice(root,pack);
  }

  function syncPrice(root, pack) {
    const button = root.querySelector('[data-buy]');
    const complete = !pack.cards && getUnownedPfpIds().length === 0;
    const short = Math.max(0, pack.price - (Number(USER_PROFILE.starlight) || 0));
    button.disabled = complete || short > 0;
    button.firstElementChild.textContent = complete ? local('Complete','入手済み','已集齐')
      : short ? local(`Need ${short} more`,`あと${short}必要`,`还差 ${short}`)
      : local('Buy Pack','購入','购买卡包');
  }

  function inventory(packs) {
    const rows = packs.filter(owned).map(p => `
      <button class="ws-stock" data-open="${p.id}">${art(p)}
        <span class="name"><strong>${p.name}</strong><small>${contents(p)}</small></span>
        <span class="ghost">${openLabel(p)}</span>
      </button>`);
    return rows.join('') || `<p class="ws-empty">${local('No unopened packs.','未開封のパックはありません。','暂无未开启的卡包。')}</p>`;
  }

  function marketplace() {
    return `<div class="ws-market-tools">
        <button class="ghost" data-market="refresh">${icon('refresh')}Refresh</button>
        <button class="ghost" data-market="sell">${icon('card')}Sell a Card</button>
        <button class="ghost" data-market="portrait">${icon('profile')}Sell Profile Picture</button>
        <button class="ghost" data-market="history">${icon('history')}Transactions</button>
      </div>
      <div id="market-redeem-panel" class="market-redeem-panel"></div>
      <div id="marketplace-listings" tabindex="0" aria-label="Marketplace"></div>`;
  }

  // Panels stay inside the store. Trading confirmations and card information
  // continue to use the game's existing modal above them.
  function closePanel(root, restoreFocus=true) {
    const shade = root?.querySelector('.ws-shade');
    if (!shade) return;
    const source = root.querySelector(`[data-panel="${shade.dataset.view}"]`);
    shade.remove();
    root.querySelector('.selector').inert = false;
    root.querySelector('.feature').inert = false;
    if (restoreFocus) {
      playSfx('menuClose');
      source?.focus({preventScroll:true});
    }
  }

  function openPanel(root, view, packs) {
    const pack = packs.find(p => p.id === selected);
    const market = view === 'market';
    const heading = market ? marketLabel() : view === 'owned' ? packsLabel() : pack.name;
    let body;
    if (view === 'cards') {
      const contents = pack.cards();
      const hasCircles = contents.some(c=>c.rarity==='circle');
      const note = hasCircles ? '<p>'+local('Each Circle has a 10% chance to be replaced by a token.','サークル1枚ごとに10%の確率でトークンに置き換わります。','每张圆形卡有10%的概率被替换为衍生卡。')+'</p>' : '';
      body = note + '<div class="ws-cards">' + (hasCircles ? contents.concat(TOKEN_GALLERY) : contents).map(c => `
        <button data-card="${escapeHtml(String(c.id))}" title="${escapeHtml(c.name)}">
          <img src="${escapeHtml(c.img)}" draggable="false" loading="lazy" alt="${escapeHtml(c.name)}">
        </button>`).join('') + '</div>';
    } else body = market ? marketplace() : inventory(packs);
    root.querySelector('.selector').inert = true;
    root.querySelector('.feature').inert = true;
    root.insertAdjacentHTML('beforeend', `
      <div class="ws-shade" data-view="${view}">
        <section class="ws-panel" role="dialog" aria-labelledby="ws-title">
          <div class="bar"><h2 id="ws-title">${heading}</h2>
            <button data-close aria-label="Close">${icon('close')}</button>
          </div>
          ${body}
        </section>
      </div>`);
    root.querySelector('[data-close]').focus({preventScroll:true});
    if (market) renderMarketplaceListings();
  }

  // Measure the unzoomed pane. Hidden tabs can report zero during startup.
  function fitStore(pane, width, height) {
    if (!width || !height) return;
    const ratio = width / height;
    // Match the two aspect-ratio breakpoints in challenger-store.css.
    const scale = ratio <= 0.9 ? width / 760
      : ratio <= 1.4 ? width / 1120
      : Math.min(width / 1600, height / 770);
    pane.style.setProperty('--store-scale', String(scale));
  }
  const storeSize = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) {
      fitStore(target, contentRect.width, contentRect.height);
    }
  });

  function render(pane) {
    storeSize.disconnect();
    fitStore(pane, pane.clientWidth, pane.clientHeight);
    storeSize.observe(pane);
    const keepMarket = !!pane.querySelector('.ws-shade[data-view="market"]');
    const packs = catalog();
    const active = packs.find(p => p.id === selected);
    pane.innerHTML = `
      <section class="winter-store">
        <div class="winter-art"></div>
        <div class="dust" aria-hidden="true">${dust}</div>
        <aside class="selector">
          <h1>${icon('packs')}${local('Booster Packs','ブースターパック','补充包')}</h1>
          <div class="options">${packs.map(p => `
            <button data-pick="${p.id}" class="option" aria-label="${p.name}, ${contents(p)}, ${p.price} Starlight">${art(p)}
              <span class="name"><strong>${p.name}</strong><small>${contents(p)}</small></span>${amount(p.price)}
            </button>`).join('')}
          </div>
          <div class="rail-actions">
            <button class="ghost inv" data-panel="owned">${icon('open')}${packsLabel()}<em>${total(packs)}</em></button>
            <button class="ghost trade" data-panel="market">${icon('market')}${marketLabel()}</button>
          </div>
        </aside>
        <div class="feature">
          <div class="feature-art" aria-hidden="true">${compass}${art(active)}</div>
          <div class="feature-copy" aria-live="polite"></div>
        </div>
      </section>`;
    const root = pane.querySelector('.winter-store');
    feature(root,active);
    if (keepMarket) openPanel(root,'market',packs);
    root.addEventListener('click', event => {
      const target = event.target.closest('button');
      if (event.target.matches('.ws-shade')) return closePanel(root);
      if (!target || target.disabled) return;
      const data = target.dataset;
      if ('close' in data) return closePanel(root);
      if (data.pick || data.panel || data.market === 'refresh') playMenuSfx();
      if (data.pick) {
        selected = data.pick;
        feature(root,packs.find(p => p.id === selected));
      } else if (data.panel) {
        openPanel(root,data.panel,packs);
      } else if (data.open) {
        const pack = packs.find(p => p.id === data.open);
        closePanel(root,false);
        selected = pack.id;
        if (owned(pack)) {
          if (pack.id === 'profile') playSfx('packOpen');
          pack.open();
        }
      } else if (data.buy) {
        const pack = packs.find(p => p.id === data.buy);
        const before = owned(pack);
        pack.buy();
        if (owned(pack) <= before) return;
        playSfx('place');
        // Buying rebuilds the store, so animate the replacement controls.
        const current = mounted();
        current?.querySelector('[data-buy]')?.classList.add('ws-purchased');
        current?.querySelector('.inv')?.classList.add('ws-purchased');
      } else if (data.card) {
        openCardDetail(CARDS.find(c => String(c.id) === data.card));
      } else if (data.market === 'refresh') renderMarketplaceListings();
      else if (data.market === 'sell' || data.market === 'portrait') {
        if (data.market === 'sell') openSellCardModal();
        else openSellPfpModal();
        // Empty inventories show a toast instead of a modal with its own sound.
        if (!document.querySelector('#modal.on')) playMenuSfx();
      }
      else if (data.market === 'history') showMarketplaceTransactions();
    });
  }

  const mounted = () => document.querySelector('#ch-content .winter-store');
  // Handle the store layer before the game's document-level navigation keys.
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector('#modal.on, #pack-opening-overlay.on')) return;
    const shade = document.querySelector('#s-challenger.active .ch-tab-pane.active .ws-shade');
    if (!shade) return;
    event.preventDefault();
    event.stopPropagation();
    closePanel(shade.closest('.winter-store'));
  }, true);
  window.addEventListener('fate-challenger-tab-changed', event => {
    const root = mounted();
    if (event.detail.tab !== 'store') return closePanel(root,false);
    selected = 'base';
    if (root && root.dataset.pack !== selected) feature(root,catalog().find(p => p.id === selected));
  });
  window.addEventListener('fate-language-change', () => {
    const root = mounted();
    if (root) render(root.parentElement);
  });
  function syncBalance() {
    const root = mounted();
    if (root) syncPrice(root,catalog().find(p => p.id === selected));
  }
  return {render, syncBalance};
})();
