'use strict';

// Portfolio links
const config = {
    email: 'mailto:frohar.ferdous@outlook.com',
    linkedin: 'https://www.linkedin.com/in/frohar-ferdous/',
    github: 'https://github.com/froharferdous',
    resume: 'assets/Frohar-Ferdous-Resume-Public.pdf'
};
const labels = {
    email: 'Email', linkedin: 'LinkedIn',
    github: 'GitHub', resume: 'View Resume'
};

document.querySelectorAll('[data-link]').forEach(link => {
    const key = link.dataset.link;
    const value = config[key];
    if (!value) return;
    link.href = value;
    link.textContent = labels[key];
    link.removeAttribute('aria-disabled');
    if (key !== 'email') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.removeAttribute('download');
    }
});

// Mobile navigation
(() => {
    const menu = document.getElementById('menu');
    const nav = document.getElementById('navigation');
    if (!menu || !nav) return;
    const mobile = window.matchMedia('(max-width: 640px)');
    function setOpen(open) {
        menu.setAttribute('aria-expanded', String(open));
        nav.hidden = mobile.matches && !open;
        nav.classList.toggle('open', mobile.matches && open);
    }
    function sync() {
        menu.hidden = !mobile.matches;
        setOpen(false);
    }
    menu.addEventListener('click', () => {
        setOpen(menu.getAttribute('aria-expanded') !== 'true');
    });
    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setOpen(false));
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && mobile.matches && menu.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            menu.focus();
        }
    });
    mobile.addEventListener('change', sync);
    sync();
})();

// Project filters
(() => {
    const filters = document.getElementById('filters');
    const status = document.getElementById('filter-status');
    const projects = [...document.querySelectorAll('.project[data-category]')];
    if (!filters) return;
    filters.hidden = false;
    if (status) status.hidden = false;
    function filterProjects(category) {
        let count = 0;
        projects.forEach(project => {
            const visible = category === 'all' || project.dataset.category.split(/\s+/).includes(category);
            project.hidden = !visible;
            if (visible) count++;
        });
        filters.querySelectorAll('[data-filter]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.filter === category));
        });
        if (status) status.textContent = `Showing ${count} of ${projects.length} projects`;
    }
    filters.addEventListener('click', event => {
        const button = event.target.closest('[data-filter]');
        if (button) filterProjects(button.dataset.filter);
    });
    filterProjects('featured');
})();

// Website appearance: system, light and dark
(() => {
    const root = document.documentElement;
    const selector = document.getElementById('theme-select');
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const key = 'portfolio-theme';
    const valid = ['system', 'light', 'dark'];
    function readPreference() {
        try {
            const saved = localStorage.getItem(key);

            return valid.includes(saved)
                ? saved
                : 'light';

        } catch {
            return 'light';
        }
    }
    let preference = readPreference();
    function apply() {
        root.dataset.theme = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
        if (selector) selector.value = preference;
        const meta = document.querySelector('meta[name="theme-color"]');
        const colour = getComputedStyle(root).getPropertyValue('--paper').trim();
        if (meta && colour) meta.content = colour;
    }
    if (selector) selector.addEventListener('change', () => {
        if (!valid.includes(selector.value)) return;
        preference = selector.value;
        apply();
        try { localStorage.setItem(key, preference); } catch { /* optional storage */ }
    });
    system.addEventListener('change', () => { if (preference === 'system') apply(); });
    window.addEventListener('storage', event => {
        if (event.key === key || event.key === null) { preference = readPreference(); apply(); }
    });
    apply();
})();

// Web3Forms contact form
(() => {
    const form = document.getElementById('contact-form');
    const button = document.getElementById('submit-button');
    const status = document.getElementById('form-status');
    if (!form || !button || !status) return;
    function feedback(message, success) {
        status.textContent = message;
        status.classList.toggle('success', success);
        status.classList.toggle('error', !success);
    }
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (button.disabled) return;
        const data = new FormData(form);
        if (form.querySelector('.h-captcha') && !data.get('h-captcha-response')) {
            feedback('Please complete the CAPTCHA before sending your message.', false);
            return;
        }
        button.disabled = true;
        button.textContent = 'Sending...';
        status.textContent = '';
        status.classList.remove('success', 'error');
        try {
            const response = await fetch(form.action, {
                method: 'POST', body: data,
                headers: { Accept: 'application/json' }
            });
            const result = await response.json();
            if (!response.ok || result.success !== true) throw new Error('Submission unsuccessful');
            feedback('Thank you for your message. I will get back to you as soon as possible.', true);
            form.reset();
        } catch {
            feedback('Your message could not be sent. Please try again or contact me directly by email.', false);
        } finally {
            if (window.hcaptcha && typeof window.hcaptcha.reset === 'function') window.hcaptcha.reset();
            button.disabled = false;
            button.textContent = 'Send message';
        }
    });
})();

// Footer year
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
