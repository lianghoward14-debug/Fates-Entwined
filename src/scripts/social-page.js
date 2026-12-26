// The local roster and the online service share one Social screen.
(function () {
  'use strict';
  const symbols = {
    back: '<path d="M21 12H3m7-7-7 7 7 7"/>',
    mail: '<rect x="2" y="4.5" width="20" height="15" rx="1.8"/><path d="m3 6 9 7 9-7M3 18l6-7m12 7-6-7"/>',
    exit: '<path d="M13 4H4v16h9m-3-8h12m-5-5 5 5-5 5"/>',
    friends:'<circle cx="9" cy="7.5" r="4"/><path d="M1.5 20a7.5 7 0 0 1 15 0Zm14-16a4 4 0 0 1 0 7.5M18 14q4.5 1.5 4.5 6H20"/>',
    globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12h20M4 6q8 4 16 0M4 18q8-4 16 0"/>',
    chat: '<path d="M4.5 3.5h15a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H11l-6.5 4v-4a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2Z"/><path d="M7 9h10m-10 4h6"/>',
    add: '<circle cx="8.5" cy="7.5" r="4"/><path d="M1.5 20a7 7 0 0 1 14 0M16 11h7m-3.5-3.5v7"/>',
    remove: '<circle cx="8.5" cy="7.5" r="4"/><path d="M1.5 20a7 7 0 0 1 14 0M16 11h7"/>',
    plus: '<path d="M4 12h16M12 4v16"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    cross: '<path d="m5 5 14 14M19 5 5 19"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    flag: '<path d="M5 22V3m0 1c6-5 10 4 16 0v10c-6 4-10-5-16 0"/><path fill="currentColor" stroke="none" d="m13 6 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z"/>',
    crown: '<path d="m3 6 5 5 4-7 4 7 5-5-2 11H5ZM6 20h12"/>'
  };
  function icon(key) {
    return `<svg class="fs-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${symbols[key]}</svg>`;
  }
  // Twin standards and the four-pointed Fate star.
  const crest = `<svg class="fs-crest" aria-hidden="true" viewBox="0 0 120 132" fill="none" stroke="currentColor">
    <circle cx="60" cy="66" r="51" stroke-opacity=".46"/><circle cx="60" cy="66" r="47" stroke-dasharray="1 5"/>
    <path d="M60 2v128M2 66h116M22 28l76 76M22 104l76-76" stroke-opacity=".25"/>
    <path d="m60 1 3 9-3 6-3-6ZM60 131l3-9-3-6-3 6ZM1 66l6-2 4 2-4 2Zm118 0-6-2-4 2 4 2Z" fill="currentColor"/>
    <g id="fs-standard">
      <path d="M54 34C38 28 32 54 14 44l8 13-5 14c15 5 23-18 37-12Z" fill="currentColor" stroke="none"/>
      <path d="M49 39c-10 2-13 13-25 11M49 53c-9-1-17 12-25 12" stroke="#332638" stroke-width="1.5"/>
      <path d="m54 33 10 66" stroke-width="2.6"/><path d="m53 25 3 5-2 5-3-4Z" fill="currentColor"/>
    </g>
    <use href="#fs-standard" transform="translate(120 0) scale(-1 1)"/>
    <path d="m60 53 5 21 16 6-16 5-5 22-5-22-16-5 16-6Z" fill="currentColor" stroke="#271e2a" stroke-width="2"/>
    <path d="M60 70l3 10-3 9-3-9Z" fill="#271e2a" stroke="none"/>
  </svg>`;
  const esc = value => escapeHtml(String(value ?? ''));
  function avatar(person) {
    return `<span class="fs-avatar" data-status="${esc(person.presence)}" title="${esc(person.presence)}">
      <span class="fs-portrait" style="${esc(person.frame)}"><img src="${esc(person.photo || 'blank.png')}" style="${esc(person.crop)}" alt="" draggable="false" onerror="this.onerror=null;this.src='blank.png'"></span>
    </span>`;
  }
  function name(person) {
    return `<strong class="fs-name" translate="no" title="${esc(person.name)}">${esc(person.name)}</strong>`;
  }
  function header(account) {
    return `<header class="fs-header">
      <h1>Social</h1>
      ${account ? `<div class="fs-account">
        ${avatar(account)}
        <div>${name(account)}<small><span translate="no">${esc(account.code)}</span>${account.google ? '<span>Google Account</span>' : ''}</small></div>
      </div>` : ''}
      <button data-action="requests" aria-label="Pending friend requests" title="Pending friend requests">${icon('mail')}<span>Pending</span><b id="pending-friends-badge"></b></button>
      ${account?.google ? `<button data-action="signOut" title="Sign Out" aria-label="Sign Out">${icon('exit')}<span>Sign Out</span></button>` : ''}
      <button class="fs-back" data-action="back" aria-label="Back">${icon('back')}<span>Back</span></button>
    </header>`;
  }
  function signIn() {
    return `${header()}<section class="fs-signin">
      <div class="fs-welcome">
        ${crest}
        <h2>Google Sign-In Required</h2>
        <p>Sign into a Google account to use friends, parties, online players, world chat, and shared decks.</p>
        <button class="fs-primary" data-action="signIn"><b aria-hidden="true">G</b><span>Sign In With Google</span></button>
        <div class="fs-services">${icon('friends')}<span>Friends</span>${icon('flag')}<span>Party</span>${icon('globe')}<span>Online Players</span></div>
      </div>
    </section>`;
  }
  function seat(person) {
    if (!person) return `<button class="fs-seat fs-vacant" data-action="pickFriend">
      ${icon('plus')}<span><strong>Open Seat</strong><small>Invite a friend</small></span>
    </button>`;
    return `<div class="fs-seat">${avatar(person)}<div>${name(person)}
      <small>${person.leader ? icon('crown')+'<span>Leader</span>' : ''}
        ${person.status && (!person.leader || person.status !== 'Leader') ? `<span>${esc(person.status)}</span>` : ''}
        ${person.showElo ? `<span>${person.elo} ELO</span>` : ''}
      </small></div></div>`;
  }
  function invitation(person) {
    return `<div class="fs-invite" data-key="${esc(person.key)}">${avatar(person)}
      <div>${name(person)}<small>Party Request</small></div>
      <button class="fs-gold" data-action="acceptParty">Accept</button>
      <button data-action="declineParty">Decline</button>
    </div>`;
  }
  function party({members, invites = [], canStart}) {
    return `<section class="fs-party${members.length ? ' fs-active' : ''}" aria-label="Party">
      <h2>${crest}Party <small translate="no">${members.length} / 2</small></h2>
      ${members.length ? `<div class="fs-seats">${seat(members[0])}${seat(members[1])}</div>
        <div class="fs-party-actions">
          ${canStart ? '<button class="fs-primary" data-action="start">Start Match</button>' : ''}
          <button data-action="leave">Leave Party</button>
        </div>` :
        `<p>Create a two-player party, then enter the same queue to match only with that party member.</p>
        <button class="fs-primary" data-action="create">${icon('plus')}<span>Create Party</span></button>`}
    </section>
    ${invites.length ? `<div class="fs-invites" aria-live="polite">${invites.map(invitation).join('')}</div>` : ''}`;
  }
  function rank(person) {
    const tier = window.getRank?.(person.elo);
    const mark = window.renderRankIconMark?.(person.elo, 'sm') || '';
    const label = esc(tier?.name || person.rank || 'Footman');
    return `<span class="fs-rank" title="${label}">${mark}<span>${label}</span></span>`;
  }
  function row(person, friend, full) {
    const unread = person.unread || 0;
    const inviteDisabled = full || person.inParty;
    const actions = friend ? `
        <button data-action="message" aria-label="Message" title="Message">${icon('chat')}${unread ? `<b>${unread > 9 ? '9+' : unread}</b>` : ''}</button>
        <button data-action="invite" aria-label="Invite to Party" title="${full ? 'Party is full' : 'Invite to Party'}" ${inviteDisabled ? 'disabled' : ''}>${icon('flag')}</button>
        <button data-action="remove" aria-label="Remove Friend" title="Remove Friend">${icon('remove')}</button>`
      : person.self ? '<span class="fs-you">You</span>'
      : person.friend ? `<span class="fs-check" title="Friends" aria-label="Friends">${icon('check')}</span>`
      : `<button data-action="addPlayer" title="Add Friend" aria-label="Add Friend">${icon('add')}</button>`;
    return `<div class="fs-player${person.self ? ' fs-self' : ''}" data-key="${esc(person.key)}">
      <button data-action="profile">
        ${avatar(person)}
        <span class="fs-details">${name(person)}
          <small><span>${person.elo} ELO</span>${person.code ? `<span translate="no">${esc(person.code)}</span>` : `<span>${esc(person.presence)}</span>`}</small>
        </span>
        ${friend ? '' : rank(person)}
      </button>
      <div class="fs-actions">${actions}</div>
    </div>`;
  }
  function pager(page, pages, action) {
    return pages > 1 ? `<div class="fs-pages">
      <button data-action="${action}" data-key="-1" ${page === 0 ? 'disabled' : ''}>Prev</button>
      <span>Page ${page + 1} / ${pages}</span>
      <button data-action="${action}" data-key="1" ${page >= pages-1 ? 'disabled' : ''}>Next</button>
    </div>` : '';
  }
  function directory(model) {
    const {friends, players, members, account} = model;
    const placeholder = account.google ? 'Friend ID or exact username' : 'Add friend by username...';
    return `${header(account)}<div class="fs-main">
    ${party(model)}
    <div class="fs-directory">
      <section class="fs-panel fs-friends">
        <h2>${icon('friends')}<span>Friends</span><small>${model.friendCount}</small></h2>
        <form class="fs-add">
          <input id="social-add-input" aria-label="${placeholder}" placeholder="${placeholder}" maxlength="${account.google ? 32 : 24}" autocomplete="off" spellcheck="false" required>
          <button class="fs-gold" type="submit" aria-label="Add Friend">${icon('add')}<span>Add Friend</span></button>
        </form>
        <div class="fs-list">${friends.map(p => row(p, true, members.length >= 2)).join('') ||
          `<div class="fs-empty">${icon('friends')}<strong>No friends yet.</strong><span>Add someone or browse online players.</span></div>`}</div>
        ${pager(model.friendPage, model.friendPages, 'friendsPage')}
      </section>
      <section class="fs-panel fs-online">
        <h2>${icon('globe')}<span>Online Players</span><small>${model.onlineCount}</small></h2>
        <div class="fs-list">${players.map(p => row(p, false)).join('') || '<div class="fs-empty">No one else online.</div>'}</div>
        ${pager(model.onlinePage, model.onlinePages, 'onlinePage')}
      </section>
    </div></div>`;
  }
  function requestItem(person, selected) {
    const status = person.presence === 'online' ? 'Online' : person.presence === 'in-game' ? 'In Game' : 'Offline';
    return `<button class="fs-request" data-sender="${esc(person.key)}" aria-pressed="${selected}">
      ${avatar(person)}
      <span class="fs-identity">${name(person)}<span class="fs-status">${status}</span></span>
      ${icon('next')}
    </button>`;
  }
  function dossier(person) {
    return `<article class="fs-dossier">
      ${avatar(person)}${name(person)}
      ${person.code ? `<span class="fs-code" translate="no">${esc(person.code)}</span>` : ''}
      <div class="fs-stats">${rank(person)}<span class="fs-rating">${esc(person.elo)} <span>ELO</span></span></div>
      <div class="fs-replies">
        <button class="fs-gold" data-reply="accept">${icon('check')}<span>Accept</span></button>
        <button data-reply="decline">${icon('cross')}<span>Decline</span></button>
      </div>
    </article>`;
  }
  function refreshRequests() {
    document.querySelector('#modal.on .fs-requests')?.refresh?.();
  }
  function openRequests(getPeople, actions) {
    const shell = `<section class="fs-requests" role="dialog" aria-modal="true" aria-labelledby="fs-request-heading">
      <header>${icon('mail')}<h2 id="fs-request-heading">Friend Requests</h2>
        <span class="fs-total" aria-live="polite"></span>
        <button data-dismiss aria-label="Close">${icon('cross')}</button>
      </header>
      <div class="fs-inbox"></div>
    </section>`;
    showModal('Friend Requests', shell, [], {
      skipDecorate:true,
      onOpen() {
        const root = document.querySelector('#modal .fs-requests');
        root.closest('.modal').classList.add('fs-requests-modal');
        const inbox = root.querySelector('.fs-inbox');
        const total = root.querySelector('.fs-total');
        const close = root.querySelector('[data-dismiss]');
        let selected, position = 0, busy = false, lastHtml = '';
        // Keep the same sender through presence updates and newly arriving requests.
        root.refresh = () => {
          if (!root.closest('#modal.on')) return;
          const people = getPeople();
          const index = people.findIndex(p => p.key === selected);
          position = index >= 0 ? index : Math.max(0, Math.min(position, people.length - 1));
          const person = people[position];
          selected = person?.key;
          const html = person ? `<div class="fs-queue"><div class="fs-incoming">Incoming</div>
            <div class="fs-senders">${people.map(p => requestItem(p, p === person)).join('')}</div>
          </div>${dossier(person)}` :
            `<div class="fs-clear">${icon('check')}<span>No pending requests.</span><button data-dismiss>Close</button></div>`;
          if (html === lastHtml) return;
          lastHtml = html;
          const focused = inbox.contains(document.activeElement) ? document.activeElement : null;
          const list = inbox.querySelector('.fs-senders');
          const top = list?.scrollTop || 0, left = list?.scrollLeft || 0;
          total.textContent = people.length;
          inbox.innerHTML = html;
          const senders = inbox.querySelector('.fs-senders');
          if (senders) {
            senders.scrollTop = top;
            senders.scrollLeft = left;
          }
          inbox.querySelectorAll('[data-reply]').forEach(button => button.disabled = busy);
          if (focused) {
            const target = [...inbox.querySelectorAll('[data-sender]')].find(b => b.dataset.sender === focused.dataset.sender)
              || inbox.querySelector('[aria-pressed="true"]') || close;
            target.focus({preventScroll:true});
          }
        };
        root.onclick = async event => {
          const button = event.target.closest('button');
          if (!button || button.disabled) return;
          if (button.hasAttribute('data-dismiss')) {
            closeModal();
            document.querySelector('#s-social [data-action="requests"]')?.focus({preventScroll:true});
            return;
          }
          if (busy) return;
          if (button.hasAttribute('data-sender')) {
            if (selected === button.dataset.sender) return;
            selected = button.dataset.sender;
            window.playSfx?.('socialAction');
            root.refresh();
            return;
          }
          const reply = button.dataset.reply;
          if (!reply || !selected) return;
          busy = true;
          inbox.setAttribute('aria-busy', 'true');
          inbox.querySelectorAll('[data-reply]').forEach(b => b.disabled = true);
          try {
            await actions[reply](selected);
          } catch (error) {
            console.warn('Friend request update failed', error);
            window.toast?.('Could not update friend request');
          } finally {
            busy = false;
            inbox.removeAttribute('aria-busy');
            root.refresh();
            inbox.querySelectorAll('[data-reply]').forEach(b => b.disabled = false);
            inbox.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest', inline:'nearest'});
          }
        };
        root.refresh();
        close.focus({preventScroll:true});
      }
    });
  }
  function pickFriend(people, invite) {
    const choices = people.filter(p => !p.inParty);
    if (!choices.length) {
      document.getElementById('social-add-input')?.focus();
      return;
    }
    const rows = choices.map(p => `<button type="button" data-invite="${esc(p.key)}">
      ${avatar(p)}${name(p)}<span>${icon('flag')}<span>Invite to Party</span></span>
    </button>`).join('');
    showModal('Invite a friend', `<div class="fs-picker">${rows}</div>`, [{label:'Cancel', action:closeModal}], {
      onOpen() {
        const picker = document.querySelector('#modal .fs-picker');
        picker.querySelector('button').focus();
        picker.onclick = event => {
          const button = event.target.closest('[data-invite]');
          if (!button) return;
          closeModal();
          invite(button.dataset.invite);
        };
      }
    });
  }
  // Presence, portraits and party updates can change while a player is typing.
  function mount(content, html, actions, owner) {
    const sameOwner = content.dataset.owner === owner;
    const focus = sameOwner && content.contains(document.activeElement) ? document.activeElement : null;
    const key = focus?.closest('[data-key]')?.dataset.key;
    const oldInput = sameOwner && content.querySelector('#social-add-input');
    const scroll = [...content.querySelectorAll('.fs-list')].map(list => list.scrollTop);
    const inviteScroll = content.querySelector('.fs-invites')?.scrollTop;
    content.dataset.owner = owner;
    content.innerHTML = html;
    const input = content.querySelector('#social-add-input');
    if (input && oldInput) {
      input.value = oldInput.value;
      input.setSelectionRange(oldInput.selectionStart, oldInput.selectionEnd);
    }
    if (sameOwner) {
      content.querySelectorAll('.fs-list').forEach((list, i) => list.scrollTop = scroll[i] || 0);
      const invites = content.querySelector('.fs-invites');
      if (invites) invites.scrollTop = inviteScroll || 0;
      if (focus) {
        const target = focus === oldInput ? input : [...content.querySelectorAll('[data-action]')].find(
          el => el.dataset.action === focus.dataset.action && el.closest('[data-key]')?.dataset.key === key
        );
        target?.focus({preventScroll:true});
      }
    } else {
      content.scrollTop = 0;
    }
    window.updatePendingBadge?.();
    const commands = {
      back: () => showScreen('s-title'),
      requests: () => window.showPendingFriends(),
      signIn: () => window.fateSignInWithGoogle(),
      signOut: () => window.fateSignOut(),
      pickFriend: () => pickFriend(actions.partyChoices(), actions.invite),
      ...actions
    };
    content.onclick = event => {
      const button = event.target.closest('button[data-action]');
      if (!button || button.disabled) return;
      commands[button.dataset.action]?.(button.closest('[data-key]')?.dataset.key);
    };
    content.onsubmit = event => {
      event.preventDefault();
      window.socialAddFriendFromInput();
    };
  }
  window.FateSocialPage = {directory, signIn, mount, openRequests, refreshRequests};
})();

