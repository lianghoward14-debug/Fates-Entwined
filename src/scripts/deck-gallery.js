// One view for the two builders. Editing and persistence stay with each mode.
window.FateDeckGallery = (() => {

  const types = ['Supporter','Initiator','Coordinator','Dauntless','Improvisor'];
  const rs = ['star','square','triangle','circle'];
  const sets = {third_great_war:'Third Great War', eventide:'Eventide', expanded_worlds:'Expanded Worlds', reality:'Reality'};
  const stylesheet = new URL('../styles/deck-gallery.css?v=touch1-preset7', document.currentScript.src).href;
  const text = value => window.FateI18n?.t(value) ?? String(value);
  const esc = value => escapeHtml(String(value ?? ''));
  const image = c => `<img src="${esc(c.img)}" alt="${esc(text(c.name))}" draggable="false">`;

  const iconPaths={
    back:'M21 12H3m8-8-8 8 8 8',right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',down:'m5 9 7 7 7-7',
    plus:'M5 12h14M12 5v14',minus:'M5 12h14',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
    trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    save:'M4 3h12l5 5v13H3V3zm3 0v6h9V3M7 21v-8h10v8',
    book:'M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14',
    all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    Supporter:'M12 2c2 2 6 3 9 3 0 9-2 13-9 17C5 18 3 14 3 5c3 0 7-1 9-3Zm0 5v10m-4-7h8',
    Initiator:'M5 19 20 4M13 11l-1-4 5-5h5v5l-5 5zM3 15l6 6M2 22l4-4',
    Coordinator:'M5 22V2m0 2c6-5 8 5 16 0l-3 5 3 5c-8 5-11-5-16 0',
    Dauntless:'M2 2l5 1 11 14-2 1L3 7zM15 20l6-6m-3 3 4 5M13 8l4-5 5-1-1 5-5 5M9 15l-3 3-1-1 3-4M3 14l6 6m-3-3-4 5',
    Improvisor:'m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8ZM4 2v4M2 4h4m14 14v4m-2-2h4',
    star:'m12 2 3 6.5 7 .8-5.2 5 1.5 7-6.3-3.5-6.3 3.5 1.5-7-5.2-5 7-.8z',square:'M4 4h16v16H4z',triangle:'M12 3 22 20H2z',circle:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
    aff:'M12 2 3 6l1 10 8 6 8-6 1-10zM12 2v20M3 6l9 6 9-6',sort:'M7 3v18l-4-4m4 4 4-4M13 5h9M13 10h7M13 15h5',
    deck:'M8 3h12v15H8zM4 6v15h12',
    copies:'M3 7l9-5 9 5-9 5zM3 12l9 5 9-5M3 17l9 5 9-5',
    info:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M12 11v6m0-10v.3',
  };
  const ico=(key,size=21)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${rs.includes(key)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[key]}"/></svg>`;
  const corner = `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 24V1H24"/></svg>`;

  const rarity = r => `<span class="rar ${r}" title="${esc(text(getCardRarityLabel(r)))}">${ico(r,16)}</span>`;
  const button = (action,icon,label,cls='btn',tip='') => `<button type="button" data-action="${action}" class="${cls}"
    ${tip ? `title="${esc(tip)}" aria-label="${esc(tip)}"` : ''}>${icon ? ico(icon) : ''}${esc(label)}</button>`;
  function dropdown(key,icon,label,choices) {
    const items = Object.entries({'':label,...choices}).map(([value,name],i) => {
      let mark = '';
      if (key==='aff') mark = value ? `<img src="${esc(AFF_ICON_IMG[value])}" alt="">` : ico(icon);
      if (key==='rarity') mark = value ? rarity(value) : ico(icon);
      return `<div role="option" id="${key}-item-${i}" data-value="${value}" data-label="${esc(name)}"
        aria-selected="${!value}">${mark}<span>${esc(name)}</span></div>`;
    });
    return `<div class="choose ${key}" data-filter="${key}">
      <button type="button" role="combobox" aria-label="${esc(label)}" aria-expanded="false" aria-controls="${key}-options">
        ${ico(icon)}<span>${esc(label)}</span>${ico('down',16)}
      </button>
      <div role="listbox" id="${key}-options" aria-label="${esc(label)}" hidden>${items.join('')}</div>
    </div>`;
  }

  // Keep keyboard focus on the trigger so Escape cancels the menu before the game's Back shortcut.
  function bindDropdown(menu, onChange) {
    const trigger = menu.querySelector('button'), list = menu.querySelector('[role=listbox]');
    const items = [...list.children];
    let active, selected = items[0];
    function highlight(item) {
      active?.classList.remove('active');
      active = item;
      active.classList.add('active');
      trigger.setAttribute('aria-activedescendant',active.id);
    }
    function escape(event) {
      if (event.key!=='Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    function close() {
      list.hidden = true;
      trigger.setAttribute('aria-expanded','false');
      trigger.removeAttribute('aria-activedescendant');
      window.removeEventListener('keydown',escape,true);
    }
    function open() {
      trigger.focus({preventScroll:true});
      list.hidden = false;
      trigger.setAttribute('aria-expanded','true');
      highlight(selected);
      window.addEventListener('keydown',escape,true);
    }
    function setValue(value) {
      close();
      selected.setAttribute('aria-selected','false');
      selected = items.find(item=>item.dataset.value===value) || items[0];
      selected.setAttribute('aria-selected','true');
      trigger.querySelector('span').textContent = selected.dataset.label;
    }
    function commit(item) {
      const changed = item!==selected;
      setValue(item.dataset.value);
      if (changed) onChange(menu.dataset.filter,item.dataset.value);
    }
    trigger.addEventListener('click',()=>list.hidden ? open() : close());
    trigger.addEventListener('blur',close);
    list.addEventListener('mousedown',event=>event.preventDefault());
    list.addEventListener('pointermove',event=>{
      const item = event.target.closest('[role=option]');
      if (item && item!==active) highlight(item);
    });
    list.addEventListener('click',event=>{
      const item = event.target.closest('[role=option]');
      if (item) commit(item);
    });
    trigger.addEventListener('keydown',event=>{
      const key = event.key;
      if (event.ctrlKey || event.metaKey) return;
      if (key==='Enter' || key===' ') {
        event.preventDefault();
        if (list.hidden) open(); else commit(active);
        return;
      }
      const index = items.indexOf(list.hidden ? selected : active);
      let next;
      if (key==='ArrowDown') next = items[Math.min(items.length-1,index+1)];
      else if (key==='ArrowUp') next = items[Math.max(0,index-1)];
      else if (key==='Home') next = items[0];
      else if (key==='End') next = items.at(-1);
      else if (key.length===1) next = items.find(item=>item.textContent.trim().toLowerCase().startsWith(key.toLowerCase()));
      if (!next) return;
      event.preventDefault();
      if (list.hidden) open();
      highlight(next);
    });
    return setValue;
  }
  const adjust = cls => `<div class="${cls}">${button('minus','minus','','iconBtn','Remove from Deck')}
    <strong></strong>${button('plus','plus','','iconBtn','Add to Deck')}</div>`;

  function layout(challenger) {
    return `${challenger ? '' : `<header>
      ${button('back','back','Back','back')}
      <h1>Deck Builder</h1>
      ${button('rules','info','Deck rules','back')}
    </header>`}
    <div class="workspace">
      <section class="spot" aria-live="polite">
        <div class="artstage"><button type="button" data-action="detail" title="Card Information"></button></div>
        <div class="description"><small></small><h2></h2><p></p></div>
        ${adjust('adjust')}
      </section>
      <main>
        <div class="tools">
          <label class="search">${ico('search',23)}<input type="search" maxlength="40" aria-label="Search cards" placeholder="Search names or card text..."></label>
          ${dropdown('aff','aff','All affiliations',sets)}
          ${dropdown('rarity','Improvisor','All rarities',{star:'Star',square:'Square',triangle:'Triangle',circle:'Circle'})}
          ${dropdown('sort','sort','Card number',{name:'Name A–Z',fate:'Highest Fate',cost:'Lowest cost'})}
        </div>
        <nav>${['',...types].map(t => button('filter',t||'all',
          t ? (t==='Dauntless'?t:t+'s') : 'All Cards','tab')).join('')}</nav>
        <div class="grid"></div>
        <footer class="pager">
          ${button('prev','left','','iconBtn','Previous page')}<b></b>${button('next','right','','iconBtn','Next page')}
        </footer>
      </main>
      <aside>
        <div class="corners" aria-hidden="true">${corner.repeat(4)}</div>
        <div class="summary">
          <div class="deckName"><small>Current Deck</small>
            <h2><button type="button" data-action="options" title="Deck options" aria-label="Deck options" aria-haspopup="dialog"><span></span>${ico('down',17)}</button></h2>
          </div>
          ${button('clear','','Clear','btn clear')}
          <div class="dial"><strong></strong><span>/ 40</span></div>
          <div class="stats"><span>${ico('Supporter',19)}<b></b> Supporters</span><span>${ico('Initiator',19)}<b></b> Characters</span></div>
        </div>
        <div class="list"></div>
        <div class="actions">
          ${button('browse','book',challenger?'My Decks':'My Presets')}
          ${button('delete','trash','Delete Preset')}
          ${button('save','save','Save as Preset','btn primary')}
        </div>
      </aside>
    </div>`;
  }

  function mount(parent, challenger) {
    const pageSize = challenger ? 16 : 15;
    const existing = parent.querySelector(':scope > .deck-gallery');
    if (existing) return existing.gallery;
    const host = document.createElement('div');
    host.className = 'deck-gallery';
    if (challenger) {
      const desert = new URL(INGAME_BG_PATH(22), document.baseURI);
      host.style.setProperty('--deck-landscape', `url("${desert.href}")`);
    }
    const root = host.attachShadow({mode:'open'});
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = stylesheet;
    const scene = document.createElement('div');
    scene.className = 'scene' + (challenger ? ' challenger' : '');
    scene.innerHTML = layout(challenger);
    scene.hidden = true;
    css.onload = () => { scene.hidden = false; };
    root.append(css, scene);
    parent.replaceChildren(host);
    const $ = selector => scene.querySelector(selector);
    const tabs = [...scene.querySelectorAll('.tab')];
    const search = $('input'), grid = $('.grid'), list = $('.list'), spot = $('.spot');
    const deck = () => challenger ? _cdbCurrentDeckIds : (G.dbCurrentPlayer===0 ? G.p1Deck : G.p2Deck);
    const loaded = () => challenger ? USER_PROFILE.challengerPresets?.[_cdbCurrentDeckId] : PRESET_DECKS[G._loadedPresetId];
    const canOverwrite = () => !!loaded() && (challenger || !loaded().builtin);
    const pool = () => challenger ? getChallengerCardPool() : CARDS.filter(c => !c.deckToken && !isRetiredCardForBuilder(c));
    const byId = new Map(CARDS.map(c => [c.id,c]));
    const filters = {aff:'',rarity:'',sort:'',type:''};
    let selected, page = 0, owned, counts, cards;
    let selectedByClick = false;
    const menus = [...scene.querySelectorAll('.choose')].map(menu => {
      const setValue = bindDropdown(menu,(key,value)=>{
        filters[key] = value;
        page = 0;
        renderCollection();
      });
      return () => setValue(filters[menu.dataset.filter]);
    });

    function fit() {
      if (!host.clientWidth || !host.clientHeight) return;
      const height = challenger ? 970 : 1080;
      const scale = Math.min(host.clientWidth / 1920,host.clientHeight / height);
      scene.style.transform = `translate(-50%,-50%) scale(${scale})`;
      // Leave space for the floating chat launcher at smaller window sizes.
      scene.style.setProperty('--chat-gap', Math.max(0, Math.ceil(62/scale) - 30) + 'px');
    }
    new ResizeObserver(fit).observe(host);
    fit();
    window.FateI18n?.watchScreen(root);

    function selectCard(card, byClick = false) {
      selected = card;
      selectedByClick = byClick;
      if (byClick && card) window.playSfx?.('cardPreview');
      spot.hidden = !card;
      for(const item of scene.querySelectorAll('[data-id]')) {
        item.classList.toggle('selected',item.dataset.id===card?.id);
      }
      if (!card) return;
      $('.artstage button').innerHTML = image(card);
      $('.description small').innerHTML = `${rarity(card.rarity)} ${esc(card.type)} <i>◆</i> ${esc(sets[card.aff] || card.aff)}`;
      $('.description h2').textContent = card.ability || card.name;
      $('.description p').textContent = card.effect || '';
      $('.description').scrollTop = 0;
      updateAdjust();
    }

    function updateAdjust() {
      if (!selected) return;
      const n = counts[selected.id] || 0;
      const limit = selected.rarity==='star' ? 1 : 3;
      const max = challenger ? Math.min(limit,owned[selected.id] || 0) : limit;
      $('.adjust strong').textContent = `${n} / ${max} in deck`;
      $('.adjust [data-action=minus]').disabled = !n;
      const plus = $('.adjust [data-action=plus]');
      plus.disabled = n>=max || deck().length>=40 ||
        (selected.rarity==='star' && deck().some(id => byId.get(id)?.rarity==='star'));
    }

    function renderCollection() {
      const query = search.value.trim().toLowerCase();
      const filtered = cards.filter(c => (!filters.aff || filters.aff===c.aff) &&
        (!filters.rarity || filters.rarity===c.rarity) && (!filters.type || (c.type===filters.type && !(filters.type==='Supporter' && c.deckToken))) &&
        (cardMatchesDeckBuilderSearch(c,query) || (window.FateI18n?.getLanguage()!=='en' &&
          [c.name,c.effect,c.ability].some(v => text(v).toLowerCase().includes(query)))));
      if (filters.sort==='name') filtered.sort((a,b) => text(a.name).localeCompare(text(b.name)));
      if (filters.sort==='cost') filtered.sort((a,b) => a.cost-b.cost);
      if (filters.sort==='fate') filtered.sort((a,b) => b.fate-a.fate);
      const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
      page = Math.max(0, Math.min(page,pages-1));
      const start = page * pageSize, shown = filtered.slice(start,start+pageSize);
      tabs.forEach((tab,i) => {
        const active = filters.type===(types[i-1]||'');
        tab.classList.toggle('active',active);
        tab.setAttribute('aria-pressed',String(active));
      });
      grid.innerHTML = shown.map(c=>`<button type="button" class="tile" data-id="${c.id}"
        title="${esc(c.name)} · ${esc(c.ability)}">${image(c)}<span class="qty"></span></button>`).join('');
      if (!shown.length) {
        grid.innerHTML = `<div class="noCards">${challenger && !cards.length ? 'Open booster packs to unlock cards.' :
          'No matching cards.'+button('reset','','Reset filters')}</div>`;
      }
      $('.pager b').textContent = `${page+1} / ${pages}`;
      $('[data-action=prev]').disabled = page===0;
      $('[data-action=next]').disabled = page+1>=pages;
      renderCounts();
      selectCard(shown.includes(selected) ? selected : shown[0] || selected);
    }

    function renderCounts() {
      for (const tile of grid.querySelectorAll('[data-id]')) {
        const id = tile.dataset.id, count = counts[id] || 0;
        const badge = tile.querySelector('.qty');
        badge.hidden = !challenger && !count;
        badge.textContent = challenger ? `${count} / ${owned[id] || 0}` : `×${count}`;
        badge.classList.toggle('zero', !count);
      }
    }

    function renderDeck() {
      const ids = deck();
      const support = ids.filter(id => byId.get(id)?.type==='Supporter').length;
      const name = loaded()?.name || (challenger ? _cdbCurrentName : 'New Deck');
      const heading = $('.deckName h2');
      heading.title = name;
      heading.querySelector('span').textContent = name;
      heading.querySelector('button').disabled = !challenger && !loaded();
      $('[data-action=clear]').hidden = !ids.length && !loaded();
      $('.dial strong').textContent = ids.length;
      $('.dial').style.setProperty('--arc', ids.length * 9 + 'deg');
      $('.stats span:first-child b').textContent = support;
      $('.stats span:last-child b').textContent = ids.length - support;
      const saveButton = $('[data-action=save]');
      const editable = canOverwrite();
      $('[data-action=delete]').hidden = !editable;
      saveButton.parentElement.classList.toggle('has-preset', editable);
      const label = editable ? 'Overwrite Preset' : 'Save as Preset';
      if (saveButton.lastChild.textContent !== label) saveButton.lastChild.textContent = label;
      // Reuse rows so repeated +/- clicks retain focus and list position.
      const rows = new Map([...list.querySelectorAll('.row')].map(row => [row.dataset.id,row]));
      list.querySelector('.noCards')?.remove();
      const unique = new Set(ids);
      list.style.setProperty('--row-count', Math.max(1, Math.min(15, unique.size)));
      let index = 0;
      for(const id of unique) {
        const c = byId.get(id);
        if (!c) continue;
        let row = rows.get(id);
        if (!row) {
          row = document.createElement('div');
          row.className = 'row';
          row.dataset.id = id;
          const displayName = c.name.replace('(choyo)', '(Choyo)');
          row.title = displayName;
          row.innerHTML = `<span class="portrait">${image(c)}</span>
            <button type="button" class="rowName">${rarity(c.rarity)}<b>${esc(displayName)}</b></button>${adjust('step')}`;
        }
        if (row!==list.children[index]) list.insertBefore(row,list.children[index] || null);
        row.querySelector('strong').textContent = counts[id];
        row.classList.toggle('selected',id===selected?.id);
        rows.delete(id);
        index++;
      }
      for (const row of rows.values()) row.remove();
      if (!ids.length) list.innerHTML = '<div class="noCards">Your deck is empty.</div>';
    }

    function refresh(collection=false) {
      counts = getDeckCardCounts(deck());
      if (collection || !cards) {
        owned = challenger ? (window.FateChallengerAccess?.collection() || USER_PROFILE.ownedCards || {}) : null;
        const visible = c => !challenger || owned[c.id] > 0;
        cards = sortCardsByArtNumber(pool().filter(visible)).concat(TOKEN_DISPLAY_ORDER.filter(visible));
        if (!cards.includes(selected)) selected = null;
        renderCollection();
      } else {
        renderCounts();
        updateAdjust();
      }
      renderDeck();
    }

    function reset(value='') {
      page = 0;
      selected = null;
      search.value = '';
      filters.type = types.includes(value) ? value : '';
      filters.rarity = rs.includes(value) ? value : '';
      filters.aff = Object.hasOwn(sets,value) ? value : '';
      filters.sort = '';
      menus.forEach(sync=>sync());
    }

    function setFilter(value) {
      const query = search.value;
      reset(value);
      search.value = query;
      renderCollection();
    }

    const browse = () => challenger ? browseChallengerDecks() : browsePresets();
    const save = () => {
      if (canOverwrite()) return challenger ? cdbOverwriteDeck() : overwriteLoadedPreset();
      return challenger ? cdbSaveDeck() : saveCurrentDeckAsPreset();
    };
    function rules() {
      showModal('Deck rules', `<div class="deck-rules">
        <dl>
          <div><dt>${ico('deck')}Deck size</dt><dd>Exactly 40 cards</dd></div>
          <div><dt>${ico('copies')}Copies of each card</dt><dd>Up to 3</dd></div>
          <div><dt>${ico('star')}Star cards</dt><dd>Up to 1 per deck</dd></div>
        </dl>
        ${challenger ? '<p class="collection-limit">Only cards in your collection can be added.</p>' : ''}
        <h3>Card controls</h3>
        <p>Click a card to preview it on the left. Click it again to open Card Information.</p>
        <p>${window.FateMobileInput?.isTouchLayout() ? 'Tap a card to add it. Hold or double-tap to inspect. Use minus to remove.' : 'Right-click a card to add it, or right-click a deck entry to remove it.'}</p>
      </div>`, [{label:'Close',action:closeModal}], {skipDecorate:true});
    }
    function options() {
      const action = fn => () => { closeModal(); fn(); };
      const choices = [{label:'Close', action:closeModal}];
      if (challenger) choices.push({label:'Deck rules',action:action(rules)});
      if (loaded()) choices.push({label:'Delete Preset',danger:true,action:action(challenger ? cdbDeleteDeck : deleteLoadedPresetFromBuilder)});
      showModal('Deck options', esc($('.deckName h2').title), choices);
    }

    function edit(card,adding) {
      if (!card || (!adding && !counts[card.id])) return;
      selectedByClick = false;
      if (selected!==card) selectCard(card);
      const change = challenger ? (adding ? cdbAdd : cdbRemove) : (adding ? addToDeck : removeFromDeck);
      change(card.id);
    }
    function clickCard(card) {
      if (!card) return;
      // The automatic preview at the start of a page isn't a first click.
      if (selected !== card || !selectedByClick) return selectCard(card, true);
      inspect(card);
    }
    function inspect(card) {
      if (!card) return;
      selectedByClick = false;
      // Challenger goes through openCardDetail, which already plays this cue.
      if (challenger) return openChallengerDeckBuilderCardDetail(card);
      window.playSfx?.('cardInfoOpen');
      openDeckBuilderCardDetail(card);
    }
    function move(step) {
      if ($(step < 0 ? '[data-action=prev]' : '[data-action=next]').disabled) return;
      page += step;
      window.playSfx?.('navClick');
      renderCollection();
    }
    search.addEventListener('input', () => { page=0; renderCollection(); });
    // Wait out a second tap before changing the deck. Flush distinct taps in order.
    let pending;
    function finishTap(add) {
      const tap = pending;
      if (!tap) return;
      clearTimeout(tap.timer);
      pending = null;
      if (add && host.isConnected && host.getClientRects().length) edit(tap.card,true);
    }
    scene.addEventListener('click', event => {
      const target = event.target.closest('button');
      const item = event.target.closest('[data-id]');
      const card = item ? byId.get(item.dataset.id) : selected;
      const touch = window.FateMobileInput?.touchEvent(event);
      if (touch && item && grid.contains(item)) {
        if (pending?.card === card) {
          finishTap(false);
          return inspect(card);
        }
        finishTap(true);
        selectCard(card);
        pending = {card, timer:setTimeout(()=>finishTap(true),290)};
        return;
      }
      finishTap(true);
      if (touch && (target?.dataset.action==='detail' || (item && !target?.dataset.action))) return inspect(card);
      switch (target?.dataset.action) {
        case 'back': showScreen('s-title'); break;
        case 'rules': rules(); break;
        case 'filter':
          window.playSfx?.('categorySwitch');
          filters.type = types[tabs.indexOf(target)-1] || '';
          page=0;
          renderCollection();
          break;
        case 'reset': reset(); renderCollection(); break;
        case 'prev': move(-1); break;
        case 'next': move(1); break;
        case 'browse': browse(); break;
        case 'delete':
          if (canOverwrite()) challenger ? cdbDeleteDeck() : deleteLoadedPresetFromBuilder();
          break;
        case 'save': save(); break;
        case 'options': options(); break;
        case 'clear':
          if (deck().length || loaded()) {
            if (challenger) cdbClear(); else clearDeck();
            window.playSfx?.('deckRemove');
          }
          break;
        case 'plus': case 'minus': edit(card,target.dataset.action==='plus'); break;
        case 'detail': clickCard(selected); break;
        default:
          if (item) clickCard(card);
      }
    });
    scene.addEventListener('contextmenu', event => {
      const item = event.target.closest('[data-id]');
      if (!item) return;
      event.preventDefault();
      const card = byId.get(item.dataset.id);
      if (window.FateMobileInput?.touchEvent(event)) {
        finishTap(pending?.card !== card);
        return inspect(card);
      }
      edit(card, grid.contains(item));
    });
    scene.addEventListener('keydown', event => {
      if (event.target.matches('input,[role=combobox]') || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key==='ArrowRight' || event.key==='ArrowLeft') {
        event.preventDefault();
        move(event.key==='ArrowRight' ? 1 : -1);
      }
    });
    host.gallery = {refresh, reset, setFilter};
    return host.gallery;
  }

  function deleteSummary(preset, message) {
    const ids = preset.ids || [];
    const face = CARDS.find(c => c.id === preset.faceCardId) || CARDS.find(c => c.id === ids[0]);
    return `<div class="deck-delete-summary">
      <div class="deck-delete-entry">
        ${face?.img ? image(face) : ico('book',42)}
        <div><strong>${esc(preset.name)}</strong><span>${ids.length} cards</span></div>
      </div>
      <p>${esc(message)}</p>
    </div>`;
  }

  return {mount, deleteSummary};
})();

