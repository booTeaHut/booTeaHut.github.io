/* Maundy | BootstrapMade.com | https://bootstrapmade.com/license/
   Boo Tea Hut • static forms and preview-safe analytics */
(() => {
  'use strict';

  const settings = {
    measurementId: 'G-TXJ7DY893V'
  };

  const routes = {
    club: { address: 'join@booteahut.com', subject: 'First Sip Club', request: 'Please add me to the First Sip Club for menu and opening updates.' },
    crew: { address: 'careers@booteahut.com', subject: 'Barista application', request: 'I’d like to interview for a daytime bikini barista position.' }
  };
  const labels = {
    email: 'Email', preferred_city: 'Preferred location', drink: 'Usual drink',
    name: 'Name', phone: 'Phone for calls', portfolio: 'Portfolio or social link',
    visit_time: 'Visit time', days: 'Available days',
    availability: 'Available shifts', intro: 'Introduction', adult: '18 or older',
    other_opportunities: 'Email me about modeling, promotions and events with partner brands'
  };

  // Do not record downloads, localhost previews, or design reviews as real traffic.
  const live = ['booteahut.com', 'www.booteahut.com'].includes(location.hostname);
  if (live) {
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + settings.measurementId;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', settings.measurementId, { allow_ad_personalization_signals: false });
    document.head.append(tag);
  }

  function track(event, fields) {
    if (live && typeof window.gtag === 'function') window.gtag('event', event, fields);
  }

  // Analytics gets a form identifier and fixed menu choices only. Never include free text.
  function listData(key, data, entryPoint) {
    const fields = { list_type: key === 'club' ? 'first_sip' : 'barista', entry_point: entryPoint };
    if (key === 'club') {
      if (data.drink) fields.drink_preference = data.drink;
      if (data.preferred_city) fields.city_preference = data.preferred_city;
      if (data.visit_time) fields.visit_time = data.visit_time;
    }
    return fields;
  }

  document.getElementById('year').textContent = new Date().getFullYear();
  const board = document.querySelector('.glass-print');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        board.classList.add('boo-wave');
        observer.disconnect();
      }
    }, { threshold: 0.23 });
    observer.observe(board);
  }

  // Match the seven candidate cities in both forms. Maintain the list in #club-city.
  const workCity = document.getElementById('crew-city');
  for (const option of document.getElementById('club-city').options) {
    if (option.value) workCity.add(option.cloneNode(true));
  }

  function validateShifts(form) {
    const shifts = Array.from(form.querySelectorAll('[name="availability"]'));
    if (!shifts.length) return;
    shifts[0].setCustomValidity(shifts.some(field => field.checked) ? '' : 'Choose at least one time of day.');
  }

  // Contact details stay in the form until final submission. Back preserves both steps.
  const crew = document.getElementById('crew');
  const application = crew.querySelector('form');
  const crewTitle = crew.querySelector('h2');
  const crewDescription = crew.querySelector('#crew-desc');
  const firstTitle = crewTitle.textContent;
  const firstDescription = [...crewDescription.childNodes];
  const firstStep = crew.querySelector('[data-step="1"]');
  const secondStep = crew.querySelector('[data-step="2"]');
  const firstFields = Array.from(firstStep.querySelectorAll('input'));
  function applicationStep(number) {
    const first = number === 1;
    firstStep.hidden = !first;
    secondStep.hidden = first;
    crewTitle.textContent = first ? firstTitle : 'Your shifts.';
    if (first) crewDescription.replaceChildren(...firstDescription);
    else crewDescription.textContent = 'Choose where you’d like to work. We’ll follow up about interviews by email or phone.';
    crew.querySelector('.counter').textContent = number + ' of 2';
    crew.querySelector('.notice').textContent = '';
    if (crew.open) {
      crew.scrollTop = 0;
      crewTitle.focus({preventScroll:true});
    }
  }
  function nextStep() {
    if (!firstFields.every(field => field.reportValidity())) return;
    applicationStep(2);
    if (!crew.dataset.reachedAvailability) {
      crew.dataset.reachedAvailability = 'yes';
      track('application_step', {list_type:'barista', entry_point:crew.dataset.entryPoint, step_number:2});
    }
  }
  firstStep.querySelector('.next').addEventListener('click', nextStep);
  secondStep.querySelector('.back').addEventListener('click', () => applicationStep(1));
  application.noValidate = true;
  application.elements.email.addEventListener('input', () => {
    application.elements.other_opportunities.checked = false;
  });
  crew.addEventListener('close', () => {
    if (!application.hasAttribute('aria-busy')) applicationStep(1);
  });
  // Avoid opening the on-screen keyboard before the visitor reads the introduction.
  if (matchMedia('(pointer:coarse)').matches) {
    document.querySelectorAll('dialog input[autofocus]').forEach(input => {input.autofocus = false;});
  }

  const club = document.getElementById('club');
  const drinkField = club.querySelector('[name="drink"]');
  function markPick() {
    document.querySelectorAll('[data-drink]').forEach(tile => {
      tile.toggleAttribute('data-picked', tile.dataset.drink === drinkField.value);
    });
  }
  drinkField.addEventListener('change', markPick);

  document.querySelectorAll('[data-open]').forEach(button => {
    const panel = document.getElementById(button.dataset.open);
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', panel.id);
    button.addEventListener('click', () => {
      const drink = button.dataset.drink;
      if (drink && !club.querySelector('form').hasAttribute('aria-busy')) {
        drinkField.value = drink;
        markPick();
        track('drink_pick', {drink_preference: drink});
      }
      panel.showModal();
      panel.scrollTop = 0;
      if (routes[panel.id]) {
        const entry = panel === club ? (drink ? 'drink_card' : 'hero')
          : (location.hash === '#apply' ? 'recruiting_link' : 'work');
        panel.dataset.entryPoint = entry;
        delete panel.dataset.reachedAvailability;
        track('interest_open', {list_type: panel === club ? 'first_sip' : 'barista', entry_point: entry});
      }
    });
  });
  document.querySelectorAll('dialog').forEach(panel => {
    panel.querySelectorAll('.dismiss,.done').forEach(button => {
      button.addEventListener('click', () => panel.close());
    });
    panel.addEventListener('click', e => {
      if (e.target !== panel) return;
      const box = panel.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) panel.close();
    });
    panel.addEventListener('close', () => {
      const receipt = panel.querySelector('.receipt');
      if (receipt && !receipt.hidden) {
        receipt.hidden = true;
        panel.querySelector('.form-view').hidden = false;
        panel.setAttribute('aria-labelledby', panel.id + '-title');
        panel.setAttribute('aria-describedby', panel.id + '-desc');
      }
    });
  });

  // A short link for recruitment posts. The normal navigation still shows the role first.
  function openRecruitingLink() {
    if (location.hash !== '#apply' || document.querySelector('dialog[open]')) return;
    const trigger = document.querySelector('[data-open="crew"]');
    document.getElementById('baristas').scrollIntoView({behavior:'instant'});
    trigger.focus({preventScroll:true});
    trigger.click();
    crew.addEventListener('close', () => {
      if (location.hash === '#apply') {
        try { history.replaceState(null, '', '#baristas'); } catch { location.hash = 'baristas'; }
      }
    }, {once:true});
  }
  window.addEventListener('hashchange', openRecruitingLink);

  function draft(key, data) {
    const lines = Object.entries(data).filter(([k,v]) => labels[k] && v)
      .map(([k,v]) => labels[k] + ': ' + v).join('\r\n');
    const { address, subject, request } = routes[key];
    return 'mailto:' + address + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(request + '\r\n\r\n' + lines);
  }

  function showReceipt(panel, data) {
    const receipt = panel.querySelector('.receipt');
    const list = receipt.querySelector('dl');
    list.replaceChildren();
    const summary = panel === club
      ? { 'Drink': data.drink, 'First stop': data.preferred_city, 'Usual time': data.visit_time }
      : { 'Work city': data.preferred_city, 'Days': data.days, 'Shifts': data.availability,
          'Other opportunities': data.other_opportunities };
    if (panel === club && !Object.values(summary).some(Boolean)) summary['List'] = 'First Sip Club';
    for (const [label, value] of Object.entries(summary)) {
      if (!value) continue;
      const term = document.createElement('dt');
      term.textContent = label;
      const detail = document.createElement('dd');
      detail.textContent = value;
      list.append(term,detail);
    }
    panel.querySelector('.form-view').hidden = true;
    receipt.hidden = false;
    receipt.querySelector('h3').id = panel.id + '-confirmed';
    panel.setAttribute('aria-labelledby', panel.id + '-confirmed');
    panel.removeAttribute('aria-describedby');
    if (panel.open) { panel.scrollTop = 0; receipt.focus(); }
  }

  document.querySelectorAll('form[data-route]').forEach(form => {
    const panel = form.closest('dialog');
    const key = form.dataset.route;
    validateShifts(form);
    form.addEventListener('change', () => validateShifts(form));
    // Each list has its own public Formspark URL in index.html. A blank action enables the email fallback.
    const endpoint = (form.getAttribute('action') || '').trim();
    const enabled = /^https:\/\/submit-form\.com\/[\w-]+\/?$/.test(endpoint);
    const notice = form.querySelector('.notice');
    const hint = form.querySelector('.hint');
    const button = form.querySelector('[type="submit"]');
    const caption = button.querySelector('span');
    const original = caption.textContent;
    if (enabled) {
      hint.hidden = true;
    } else {
      hint.hidden = false;
      caption.textContent = key === 'club' ? 'Continue by email' : 'Apply by email';
    }
    function restoreHint() {
      hint.hidden = enabled;
      notice.textContent = '';
    }
    form.addEventListener('input', restoreHint);
    panel.addEventListener('close', restoreHint);
    if (!enabled) form.querySelector('.direct').firstChild.textContent = 'Send to ';
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (button.disabled) return;
      if (key === 'crew') {
        if (!firstStep.hidden) { nextStep(); return; }
        if (firstFields.some(field => !field.validity.valid)) {
          applicationStep(1);
          nextStep();
          return;
        }
      }
      if (!form.reportValidity()) return;
      const entries = new FormData(form);
      const data = Object.fromEntries(entries);
      if (data._honeypot) return;
      delete data._honeypot;
      Object.keys(data).forEach(k => { data[k] = data[k].trim(); });
      // Keep the same fixed source in Formspark and GA4. No URL or free text.
      data.entry_point = panel.dataset.entryPoint;
      const fields = listData(key, data, data.entry_point);
      if (key === 'crew') {
        data.availability = entries.getAll('availability').join(', ');
        data.other_opportunities = entries.has('other_opportunities') ? 'Yes' : 'No';
        if (data.other_opportunities === 'Yes') {
          data.opt_in_scope = 'Email from Boo Tea Hut about modeling, promotions and events with partner brands';
        }
      }
      // Comparable columns in both Formspark exports, including multi-shift applicants.
      for (const period of ['Morning', 'Midday', 'Afternoon']) {
        const selected = key === 'club' ? data.visit_time === period : entries.getAll('availability').includes(period);
        const unknown = key === 'club' && (!data.visit_time || data.visit_time === 'Varies');
        data[period.toLowerCase()] = unknown ? 'Unspecified' : selected ? 'Yes' : 'No';
      }
      if (!enabled) {
        track('email_draft_requested',fields);
        hint.hidden = true;
        notice.textContent = 'Send the draft in your email app to finish. If it didn’t open, use the address below.';
        window.location.href = draft(key, data);
        return;
      }
      notice.textContent = '';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 14000);
      form.setAttribute('aria-busy','true');
      const controls = Array.from(form.querySelectorAll('input:enabled, textarea:enabled, select:enabled, button:enabled'));
      controls.forEach(field => { field.disabled = true; });
      caption.textContent = 'Sending…';
      try {
        const response = await fetch(endpoint, {
          method: 'POST', headers: { 'Accept':'application/json', 'Content-Type':'application/json' },
          body: JSON.stringify({ ...data, list: routes[key].subject, _email: {subject: 'Boo Tea Hut | ' + routes[key].subject} }),
          signal: controller.signal,
          referrerPolicy: 'strict-origin'
        });
        if (!response.ok) throw new Error('Could not submit');
        const result = await response.json();
        if (!result || result.error || result.success === false) throw new Error('Not accepted');
        track('generate_lead',fields);
        form.reset();
        markPick();
        if (panel.open) showReceipt(panel,data);
      } catch {
        if (panel.open) notice.textContent = 'We couldn’t confirm your ' + (key === 'crew' ? 'application' : 'signup') + '. Please try again or email us below.';
      } finally {
        clearTimeout(timer);
        controls.forEach(field => { field.disabled = false; });
        caption.textContent = original;
        form.removeAttribute('aria-busy');
        validateShifts(form);
        if (key === 'crew' && !crew.open) applicationStep(1);
      }
    });
  });
  openRecruitingLink();
})();
