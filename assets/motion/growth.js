(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const flow = document.querySelector('[data-growth-flow]');
  const story = document.querySelector('[data-growth-week]');
  let inView = false;
  let paused = false;

  const syncFlow = () => {
    if (!flow) return;
    flow.classList.toggle('is-running', inView && !paused && !reduce.matches && !document.hidden);
    const button = flow.querySelector('[data-motion-toggle]');
    button.hidden = reduce.matches;
    button.textContent = paused ? 'Resume motion' : 'Pause motion';
    button.setAttribute('aria-pressed', String(paused));
  };

  if (flow) {
    flow.querySelector('[data-motion-toggle]').addEventListener('click', () => {
      paused = !paused;
      syncFlow();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        syncFlow();
      }, { threshold: 0.05 }).observe(flow);
    } else {
      inView = true;
    }
    syncFlow();
    document.addEventListener('visibilitychange', syncFlow);
  }

  const captions = [
    'Start with an empty calendar.',
    'LinkedIn outreach brings the first interested prospects.',
    'Email adds new leads alongside LinkedIn.',
    'Calls bring more interested prospects into the pipeline.',
    'Events add warm connections alongside outbound leads.',
    'Every lead enters the CRM for qualification and follow-up.',
    'Two buyers agree to meet your sales team.',
  ];
  reduce.addEventListener('change', syncFlow);
  if (!story) return;

  const chapters = [...story.querySelectorAll('.growth-week__chapters span')];
  const tasks = [...story.querySelectorAll('.growth-calendar__task')];
  const leads = tasks.filter(task => task.hasAttribute('data-lead'));
  const meetings = tasks.filter(task => !task.hasAttribute('data-lead'));
  const empty = story.querySelector('[data-week-empty]');
  const crm = story.querySelector('[data-week-crm]');
  const grid = story.querySelector('.growth-calendar--connected .growth-calendar__grid');

  const updateLabels = (stage, visibleLeads, visibleMeetings) => {
    story.querySelector('[data-lead-count]').textContent = String(visibleLeads);
    story.querySelector('[data-meeting-count]').textContent = String(visibleMeetings);
    chapters.forEach((chapter, index) => chapter.classList.toggle('is-current', index === stage));
    story.querySelector('[data-week-caption]').textContent = captions[stage];
  };
  const showStatic = () => {
    story.classList.remove('is-scroll-story', 'is-gsap-story');
    tasks.forEach(task => {
      task.classList.add('is-shown');
      task.setAttribute('aria-hidden', 'false');
    });
    empty.hidden = true;
    crm.hidden = true;
    updateLabels(6, leads.length, meetings.length);
  };
  showStatic();
  try {
    if (localStorage.getItem('ligeniqo-motion') === 'off') return;
  } catch { /* Storage may be blocked; still respect the system preference. */ }
  // If either local library fails to load, the complete illustration remains readable.
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(min-height: 660px) and (prefers-reduced-motion: no-preference)', () => {
    story.classList.add('is-scroll-story', 'is-gsap-story');
    empty.hidden = false;
    crm.hidden = false;
    gsap.set(tasks, { opacity: 0, x: 0, y: 0, scale: 1 });
    gsap.set(crm, { autoAlpha: 0, scale: 0.96 });
    const travelers = meetings.map((meeting, index) => {
      const source = leads.find(lead => lead.dataset.channel === (index === 0 ? 'linkedin' : 'email'));
      const traveler = source.cloneNode(true);
      traveler.className = 'growth-calendar__task growth-week__traveler';
      traveler.removeAttribute('data-lead');
      traveler.setAttribute('aria-hidden', 'true');
      traveler.style.cssText = '';
      grid.append(traveler);
      return { traveler, source, meeting };
    });
    gsap.set(travelers.map(item => item.traveler), { autoAlpha: 0 });
    const clock = { time: 0 };
    const thresholds = [0, 0.65, 1.65, 2.65, 3.35, 4.25, 5.8];
    const timeline = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: {
        id: 'ligeniqo-lead-story', trigger: story,
        start: 'top top', end: 'bottom bottom', scrub: 0.45,
        invalidateOnRefresh: true,
      },
      onUpdate: () => {
        const stage = thresholds.reduce((active, time, index) => clock.time >= time ? index : active, 0);
        let leadCount = 0;
        let meetingCount = 0;
        tasks.forEach(task => {
          const shown = Number(gsap.getProperty(task, 'opacity')) >= 0.6;
          task.setAttribute('aria-hidden', String(!shown));
          if (shown && task.hasAttribute('data-lead')) leadCount++;
          if (shown && !task.hasAttribute('data-lead')) meetingCount++;
        });
        updateLabels(stage, leadCount, meetingCount);
      },
    });
    timeline.to(clock, { time: 7.4, duration: 7.4, ease: 'none' }, 0);
    timeline.to(empty, { autoAlpha: 0, duration: 0.25 }, 0.6);
    const sources = { linkedin: 1, email: 2, calls: 3, events: 4 };
    const arrivals = { linkedin: 0.7, email: 1.7, calls: 2.7, events: 3.4 };
    Object.entries(sources).forEach(([channel, chapter]) => {
      const group = leads.filter(lead => lead.dataset.channel === channel);
      timeline.fromTo(group, {
        x: (_, task) => {
          const source = chapters[chapter].getBoundingClientRect();
          return source.left + source.width / 2 - grid.getBoundingClientRect().left - task.offsetLeft - task.offsetWidth / 2;
        },
        y: (_, task) => chapters[chapter].getBoundingClientRect().top - grid.getBoundingClientRect().top - task.offsetTop,
        scale: 0.92, opacity: 0,
      }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.65, stagger: 0.12 }, arrivals[channel]);
    });
    timeline.to(crm, { autoAlpha: 1, scale: 1, duration: 0.35 }, 4.25);
    timeline.to(crm, { autoAlpha: 0, scale: 0.97, duration: 0.3 }, 5.7);
    // Two illustrative prospects travel from their channel, through CRM, into meetings.
    travelers.forEach(({ traveler, source, meeting }, index) => {
      const offset = index * 0.18;
      const centered = (target, axis) => {
        const size = axis === 'x' ? 'offsetWidth' : 'offsetHeight';
        const pos = axis === 'x' ? 'offsetLeft' : 'offsetTop';
        return target[pos] + target[size] / 2 - traveler[size] / 2;
      };
      timeline.set(traveler, {
        width: () => source.offsetWidth, height: () => source.offsetHeight,
        x: () => source.offsetLeft, y: () => source.offsetTop, autoAlpha: 1,
      }, 4.5 + offset);
      timeline.to(traveler, {
        x: () => centered(crm, 'x') + (index ? 30 : -30),
        y: () => centered(crm, 'y') + 36, scale: 0.85, duration: 0.65,
      }, 4.5 + offset);
      timeline.to(traveler, {
        x: () => centered(meeting, 'x'), y: () => centered(meeting, 'y'),
        scale: 1, duration: 0.7, ease: 'power2.inOut',
      }, 5.35 + offset);
      timeline.to(traveler, { autoAlpha: 0, duration: 0.2 }, 6.0 + offset);
      timeline.fromTo(meeting, { opacity: 0, scale: 0.95, y: 6 }, {
        opacity: 1, scale: 1, y: 0, duration: 0.35,
      }, 6.0 + offset);
    });
    timeline.progress(timeline.scrollTrigger.progress);
    if (!timeline.progress()) updateLabels(0, 0, 0);
    return () => {
      travelers.forEach(({ traveler }) => traveler.remove());
      showStatic();
    };
  });
  // Font and image loading can change the scene's position after initial setup.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
})();
