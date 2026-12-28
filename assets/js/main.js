'use strict';

// Theme
const page = document.documentElement;
const toggle = document.querySelector('#theme');

function updateThemeLabel() {
  const name = page.dataset.theme === 'dark' ? 'light' : 'dark';
  toggle.title = 'Switch to ' + name + ' mode';
  toggle.setAttribute('aria-label', toggle.title);
}

toggle.addEventListener('click', () => {
  page.dataset.theme = page.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('theme', page.dataset.theme);
  } catch {
    // Theme changes still work when local storage is disabled.
  }
  updateThemeLabel();
});
updateThemeLabel();

// Sticky header and navigation
const sections = [...document.querySelectorAll('main section')];
const links = document.querySelectorAll('nav a');
const header = document.querySelector('header');

function updateNavigation() {
  header.classList.toggle('scrolled', window.scrollY > 2);
  let id = sections.filter(section => section.getBoundingClientRect().top <= 135).pop()?.id || 'about';

  if (window.scrollY + innerHeight >= page.scrollHeight - 4) {
    const target = sections.find(section => '#' + section.id === location.hash);
    id = target && target.getBoundingClientRect().top >= 75 ? target.id : 'resume';
  }

  links.forEach(link => {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('load', updateNavigation);
window.addEventListener('hashchange', updateNavigation);
window.addEventListener('resize', updateNavigation);
updateNavigation();

// Keep native details controls for keyboard users and browsers without animation support.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('#projects details').forEach(project => {
  const summary = project.querySelector('summary');
  const panel = project.querySelector('.project-panel');
  let motion = null;
  let expanding = project.open;

  summary.addEventListener('click', event => {
    if (!panel.animate || (reducedMotion.matches && !motion)) return;
    event.preventDefault();

    // Reverse the running animation in place if the user clicks again.
    expanding = motion ? !expanding : !project.open;
    project.classList.toggle('closing', !expanding);
    if (motion) {
      motion.reverse();
      return;
    }

    // Keep details open until the closing animation has finished.
    project.open = true;
    const fullHeight = panel.getBoundingClientRect().height;
    const closed = { height: '0px', opacity: 0 };
    const open = { height: fullHeight + 'px', opacity: 1 };

    motion = panel.animate(expanding ? [closed, open] : [open, closed], {
      duration: 330,
      easing: 'cubic-bezier(.25, .75, .3, 1)',
      fill: 'both'
    });

    motion.onfinish = () => {
      project.open = expanding;
      project.classList.remove('closing');
      motion.cancel();
      motion = null;
      updateNavigation();
    };
  });
});
