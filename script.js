
'use strict';

/* ==========================================================
   PORTFOLIO LINKS
   ========================================================== */

const config = {
    email: 'mailto:frohar.ferdous@outlook.com',
    linkedin: 'https://www.linkedin.com/in/frohar-ferdous/',
    github: 'https://github.com/froharferdous',
    resume: 'assets/frohar-ferdous-resume.pdf'
};

const labels = {
    email: 'Email',
    linkedin: 'LinkedIn',
    github: 'GitHub',
    resume: 'View Resume'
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


/* ==========================================================
   MOBILE NAVIGATION
   ========================================================== */

(() => {

    const menu = document.getElementById('menu');
    const nav = document.getElementById('navigation');

    if (!menu || !nav) return;

    const mobile = window.matchMedia('(max-width: 640px)');


    /* Open or close navigation */

    function setOpen(open) {

        menu.setAttribute('aria-expanded', String(open));

        nav.hidden = mobile.matches && !open;

        nav.classList.toggle('open', mobile.matches && open);

    }


    /* Synchronise navigation with screen size */

    function sync() {

        menu.hidden = !mobile.matches;

        setOpen(false);

    }


    /* Menu button */

    menu.addEventListener('click', () => {

        setOpen(
            menu.getAttribute('aria-expanded') !== 'true'
        );

    });


    /* Close menu when a navigation link is selected */

    nav.querySelectorAll('a').forEach(link => {

        link.addEventListener('click', () => {

            setOpen(false);

        });

    });


    /* Close menu using Escape */

    document.addEventListener('keydown', event => {

        if (
            event.key === 'Escape' &&
            mobile.matches &&
            menu.getAttribute('aria-expanded') === 'true'
        ) {

            setOpen(false);

            menu.focus();

        }

    });


    /* Detect screen size changes */

    mobile.addEventListener('change', sync);

    sync();

})();


/* ==========================================================
   PROJECT CATEGORY FILTERS
   ========================================================== */

(() => {

    const filters = document.getElementById('filters');

    const status = document.getElementById('filter-status');

    const projects = [
        ...document.querySelectorAll('.project[data-category]')
    ];

    if (!filters) return;

    filters.hidden = false;

    if (status) status.hidden = false;


    /* Filter projects by selected category */

    function filterProjects(category) {

        let count = 0;

        projects.forEach(project => {

            const visible =
                category === 'all' ||
                project.dataset.category
                    .split(/\s+/)
                    .includes(category);

            project.hidden = !visible;

            if (visible) count++;

        });


        /* Update active filter button */

        filters.querySelectorAll('[data-filter]')
            .forEach(button => {

                button.setAttribute(
                    'aria-pressed',
                    String(button.dataset.filter === category)
                );

            });


        /* Update project count */

        if (status) {

            status.textContent =
                `Showing ${count} of ${projects.length} projects`;

        }

    }


    /* Handle filter selection */

    filters.addEventListener('click', event => {

        const button = event.target.closest('[data-filter]');

        if (button) {

            filterProjects(button.dataset.filter);

        }

    });


    /* Show all projects initially */

    filterProjects('all');

})();


/* ==========================================================
   WEBSITE APPEARANCE

   - Automatic system theme detection
   - Manual light and dark mode selection
   - Persistent visitor preferences
   - Live system theme synchronisation
   ========================================================== */

(() => {

    const root = document.documentElement;

    const selector = document.getElementById('theme-select');

    const system = window.matchMedia(
        '(prefers-color-scheme: dark)'
    );

    const key = 'portfolio-theme';

    const valid = [
        'system',
        'light',
        'dark'
    ];


    /* Retrieve saved theme preference */

    function readPreference() {

        try {

            const saved = localStorage.getItem(key);

            return valid.includes(saved)
                ? saved
                : 'system';

        } catch {

            return 'system';

        }

    }


    /* Current theme preference */

    let preference = readPreference();


    /* Apply selected appearance */

    function apply() {

        root.dataset.theme =
            preference === 'system'
                ? (system.matches ? 'dark' : 'light')
                : preference;


        /* Synchronise theme selector */

        if (selector) {

            selector.value = preference;

        }


        /* Update browser theme colour */

        const meta = document.querySelector(
            'meta[name="theme-color"]'
        );

        const colour = getComputedStyle(root)
            .getPropertyValue('--paper')
            .trim();

        if (meta && colour) {

            meta.content = colour;

        }

    }


    /* Handle manual theme selection */

    if (selector) {

        selector.addEventListener('change', () => {

            if (!valid.includes(selector.value)) return;

            preference = selector.value;

            apply();

            try {

                localStorage.setItem(key, preference);

            } catch {

                // Theme remains functional without storage.

            }

        });

    }


    /* Follow operating system theme changes */

    system.addEventListener('change', () => {

        if (preference === 'system') {

            apply();

        }

    });


    /* Synchronise theme across browser tabs */

    window.addEventListener('storage', event => {

        if (event.key === key || event.key === null) {

            preference = readPreference();

            apply();

        }

    });


    /* Initialise website appearance */

    apply();

})();


/* ==========================================================
   WEB3FORMS CONTACT FORM

   - Asynchronous submission
   - CAPTCHA validation
   - Submission feedback
   - Duplicate submission prevention
   ========================================================== */

(() => {

    const form = document.getElementById('contact-form');

    const button = document.getElementById('submit-button');

    const status = document.getElementById('form-status');

    if (!form || !button || !status) return;


    /* Display submission feedback */

    function feedback(message, success) {

        status.textContent = message;

        status.classList.toggle('success', success);

        status.classList.toggle('error', !success);

    }


    /* Handle form submission */

    form.addEventListener('submit', async event => {

        event.preventDefault();


        /* Prevent duplicate submissions */

        if (button.disabled) return;


        /* Retrieve form information */

        const data = new FormData(form);


        /* Validate CAPTCHA */

        if (
            form.querySelector('.h-captcha') &&
            !data.get('h-captcha-response')
        ) {

            feedback(
                'Please complete the CAPTCHA before sending your message.',
                false
            );

            return;

        }


        /* Update submission button */

        button.disabled = true;

        button.textContent = 'Sending...';

        status.textContent = '';

        status.classList.remove('success', 'error');


        /* Submit form to Web3Forms */

        try {

            const response = await fetch(form.action, {

                method: 'POST',

                body: data,

                headers: {
                    Accept: 'application/json'
                }

            });

            const result = await response.json();


            /* Check submission result */

            if (!response.ok || result.success !== true) {

                throw new Error('Submission unsuccessful');

            }


            /* Successful submission */

            feedback(
                'Thank you for your message. I will get back to you as soon as possible.',
                true
            );

            form.reset();

        } catch {

            /* Failed submission */

            feedback(
                'Your message could not be sent. Please try again or contact me directly by email.',
                false
            );

        } finally {

            /* Reset CAPTCHA */

            if (
                window.hcaptcha &&
                typeof window.hcaptcha.reset === 'function'
            ) {

                window.hcaptcha.reset();

            }


            /* Restore submission button */

            button.disabled = false;

            button.textContent = 'Send message';

        }

    });

})();


/* ==========================================================
   AUTOMATIC COPYRIGHT YEAR
   ========================================================== */

const year = document.getElementById('year');

if (year) {

    year.textContent = new Date().getFullYear();

}
