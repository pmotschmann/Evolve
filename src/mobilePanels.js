import { loc } from './locale.js';

// Device-local like the panel heights, independent of the game save.
export const panelPreferences = { separateHeights: true };

// Keep each live panel mounted once, including its scroll position and game controls.
export function initMobilePanels(){
    const main = document.getElementById('main');
    const nav = document.getElementById('mobileNav');
    if (!main || !nav) return;
    const media = matchMedia('(max-width:48rem)');
    const key = 'evolve.mobile.pinned';
    const prefs = Vue.reactive(panelPreferences);
    const separateKey = key + '.separateHeights';
    const resources = document.createElement('div');
    resources.className = 'phoneResources';
    const race = document.getElementById('race');
    const list = document.getElementById('resources');
    const panels = {resources, queue:document.getElementById('sideQueue')};
    const tabs = name => nav.querySelector('[data-panel="'+name+'"]');
    let pinned = '';
    try {
        prefs.separateHeights = localStorage.getItem(separateKey) !== 'false';
        const saved = localStorage.getItem(key);
        if (saved === 'resources' || saved === 'queue') pinned = saved;
    } catch (_) {}
    const icon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10l-1 8 4 4v1H4v-1l4-4zM12 16v6"/></svg>';
    const active = () => nav.querySelector('.is-active').dataset.panel;
    // Store fractions of the space between the game bar and the message strip.
    const sizes = {resources:0.5, queue:0.5, shared:0.5};
    const sizeSlot = () => prefs.separateHeights ? pinned : 'shared';
    const sizeKey = name => key + '.height.' + name;
    for (const name of Object.keys(sizes)) {
        try {
            const saved = Number(localStorage.getItem(sizeKey(name)));
            if (saved >= 0.2 && saved <= 0.75) sizes[name] = saved;
        } catch (_) {}
    }
    const bar = document.getElementById('topBar');
    const messages = document.getElementById('mobileMsg');
    let available = 0, min = 0.2, max = 0.75, fraction = 0.5;
    let drag;
    const clamp = n => Math.max(min,Math.min(max,n));
    function size(value) {
        if (!pinned) return;
        fraction = clamp(value);
        main.style.setProperty('--dock-fraction',fraction);
        const handle = panels[pinned].querySelector('.dockGrip');
        const percent = Math.round(fraction*100) + '%';
        handle.querySelector('span').textContent = percent;
        handle.setAttribute('aria-label',loc('mobile_pin_height',[percent]));
    }
    function measure() {
        if (!media.matches) return;
        const top = bar.getBoundingClientRect().bottom;
        main.style.setProperty('--dock-top',top+'px');
        available = Math.max(1,messages.getBoundingClientRect().top - top);
        // Keep the divider and some content reachable on short screens.
        min = Math.min(0.5,Math.max(0.2,128/available));
        max = Math.max(0.5,Math.min(0.75,1-165/available));
        if (pinned) size(sizes[sizeSlot()]);
    }
    function saveSize(value) {
        size(value);
        const slot = sizeSlot();
        sizes[slot] = fraction;
        try { localStorage.setItem(sizeKey(slot),String(fraction)); } catch (_) {}
    }
    Vue.watch(() => prefs.separateHeights, separate => {
        try { localStorage.setItem(separateKey,String(separate)); } catch (_) {}
        // Start shared mode at the current height without overwriting either preset.
        if (!separate && pinned) saveSize(fraction);
        else measure();
    });
    function cycle() {
        const next = [0.5,1/3,0.25].find(v => clamp(v) < fraction - 0.01);
        saveSize(next || 0.5);
    }
    function attachGrip(handle) {
        const cancel = () => {
            if (!drag || drag.handle !== handle) return;
            drag = null;
            handle.classList.remove('dragging');
            if (pinned) size(sizes[sizeSlot()]);
        };
        handle.addEventListener('pointerdown', e => {
            if (!e.isPrimary || e.button !== 0 || drag) return;
            handle.setPointerCapture(e.pointerId);
            drag = {handle,id:e.pointerId,y:e.clientY,start:fraction,moved:false,cancel};
        });
        const move = e => {
            if (!drag || drag.id !== e.pointerId) return;
            const delta = drag.y - e.clientY;
            if (!drag.moved && Math.abs(delta) < 5) return;
            drag.moved = true;
            handle.classList.add('dragging');
            size(drag.start + delta/available);
        };
        handle.addEventListener('pointermove',move);
        handle.addEventListener('pointerup', e => {
            if (!drag || drag.id !== e.pointerId) return;
            move(e);
            if (drag.moved) saveSize(fraction);
            else cycle();
            drag = null;
            handle.classList.remove('dragging');
        });
        handle.addEventListener('lostpointercapture',cancel);
        handle.addEventListener('pointercancel',cancel);
        handle.addEventListener('contextmenu',e => e.preventDefault());
        // Pointer taps are handled on release. Keyboard and accessibility clicks have detail 0.
        handle.addEventListener('click',e => { if (e.detail === 0) cycle(); });
        handle.addEventListener('keydown',e => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            saveSize(fraction + (e.key === 'ArrowUp' ? 0.05 : -0.05));
        });
    }
    const render = () => {
        if (!media.matches) return;
        if (drag) drag.cancel();
        const current = active();
        const split = !!pinned && current !== pinned;
        main.classList.toggle('hasPin',split);
        measure();
        for (const [name,pane] of Object.entries(panels)) {
            const selected = name === pinned;
            pane.classList.toggle('isUpper',current === name);
            pane.classList.toggle('isPinned',selected && split);
            tabs(name).classList.toggle('pinnedTab',selected);
            const button = pane.querySelector('.dockToggle');
            button.setAttribute('aria-pressed',String(selected));
            button.querySelector('span').textContent = loc(selected ? 'mobile_unpin' : 'mobile_pin');
        }
    };
    function setPinned(name){
        const previous = pinned;
        pinned = name;
        try { localStorage.setItem(key,pinned); } catch (_) {}
        // Keep the current game or settings tab in place. If the requested panel
        // is already on top, exchange the two visible panels instead.
        if (pinned && active() === pinned) tabs(previous || 'game').click();
        else render();
    }
    const headers = {};
    for (const [name,pane] of Object.entries(panels)) {
        const head = document.createElement('div');
        head.className = 'dockHead';
        head.innerHTML = '<strong></strong><button type="button" class="dockToggle">'+icon+'<span></span></button>';
        head.querySelector('strong').textContent = tabs(name).textContent;
        const other = name === 'resources' ? 'queue' : 'resources';
        const swap = document.createElement('button');
        swap.type = 'button';
        swap.className = 'dockSwap';
        swap.innerHTML = '<span></span><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 7h17l-4-4M21 17H4l4 4"/></svg>';
        swap.querySelector('span').textContent = tabs(name).textContent;
        swap.title = loc('mobile_pin_swap',[tabs(other).textContent]);
        swap.setAttribute('aria-label',swap.title);
        swap.addEventListener('click',() => {
            setPinned(other);
            headers[other].querySelector('.dockSwap').focus({preventScroll:true});
        });
        head.prepend(swap);
        const handle = document.createElement('button');
        handle.type = 'button';
        handle.className = 'dockGrip';
        handle.innerHTML = '<svg aria-hidden="true" width="52" height="28" viewBox="0 0 52 28" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="2" d="M21 7l5-4 5 4M21 21l5 4 5-4"/><path stroke-width="4" d="M4 14h44"/></svg><span></span>';
        attachGrip(handle);
        head.append(handle);
        headers[name] = head;
        head.querySelector('.dockToggle').addEventListener('click',() => {
            setPinned(name === pinned ? '' : name);
        });
    }
    // Only wrap the live elements while the mobile layout is active. In particular,
    // resizeGame can still move the build queue into its own column on wide screens.
    const observer = new ResizeObserver(measure);
    function arrange(){
        if (!media.matches){
            if (!resources.isConnected) return;
            if (drag) drag.cancel();
            observer.disconnect();
            window.removeEventListener('resize',measure);
            nav.removeEventListener('click',render);
            main.classList.remove('hasPin');
            for (const [name,pane] of Object.entries(panels)){
                headers[name].remove();
                pane.classList.remove('phonePane','isUpper','isPinned');
                tabs(name).classList.remove('pinnedTab');
                tabs(name).querySelector('svg').remove();
                const body = pane.querySelector('.dockBody');
                body.replaceWith(...body.childNodes);
            }
            resources.replaceWith(race);
            panels.queue.after(list);
            return;
        }
        race.before(resources);
        resources.append(race,list);
        for (const [name,pane] of Object.entries(panels)){
            pane.classList.add('phonePane');
            const body = document.createElement('div');
            body.className = 'dockBody';
            body.append(...pane.children);
            pane.append(headers[name],body);
            tabs(name).insertAdjacentHTML('beforeend',icon);
        }
        observer.observe(bar);
        observer.observe(messages);
        window.addEventListener('resize',measure);
        // The existing navigation handler selects the upper panel. Selecting the
        // pinned tab itself expands it until the player switches away.
        nav.addEventListener('click',render);
        render();
    }
    media.addEventListener('change',arrange);
    arrange();
    if (media.matches && pinned) tabs('game').click();
}
