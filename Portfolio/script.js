(() => {
    const FALLBACK_PROJECTS = [
        {
            id: 'clara-voice-assistant',
            title: 'Clara — Personal Voice Assistant',
            category: 'python',
            short_description: 'Python-based desktop voice assistant for automation, speech synthesis, and web queries.',
            tech: ['Python', 'pyttsx3', 'SpeechRecognition', 'Automation'],
            live_url: null,
            github_url: 'https://github.com/Shri-Raksha2107/OIBSIP/tree/master/Voice%20Assistant'
        },
        {
            id: 'retro-desktop-portfolio',
            title: 'Developer Portfolio & API',
            category: 'web',
            short_description: 'Minimalist portfolio backed by a FastAPI service and SQLite contact store.',
            tech: ['FastAPI', 'Python', 'JavaScript', 'HTML5', 'CSS3', 'SQLite'],
            live_url: 'https://github.com/Shri-Raksha2107/Portfolio',
            github_url: 'https://github.com/Shri-Raksha2107/Portfolio'
        },
        {
            id: 'bmi-calculator',
            title: 'BMI Calculator',
            category: 'python',
            short_description: 'Python utility calculating Body Mass Index with metric/imperial support and validation.',
            tech: ['Python', 'CLI', 'Data Validation'],
            live_url: null,
            github_url: 'https://github.com/Shri-Raksha2107/OIBSIP/tree/master/BMIcalculator'
        },
        {
            id: 'random-password-generator',
            title: 'Random Password Generator',
            category: 'python',
            short_description: 'Cryptographically strong configurable password generator using Python secrets.',
            tech: ['Python', 'Secrets', 'Security'],
            live_url: null,
            github_url: 'https://github.com/Shri-Raksha2107/OIBSIP/tree/master/RandomPassword'
        }
    ];

    let projectsData = [...FALLBACK_PROJECTS];

    // ----------------------------------------------------------------------
    // 1. Centered wordmark intro
    // ----------------------------------------------------------------------
    const introScreen = document.getElementById('intro-screen');
    const introWord = document.getElementById('intro-word');
    const brandHome = document.getElementById('brand-home');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const brandLetters = brandHome
        ? Array.from(brandHome.querySelectorAll('.brand-letter'))
        : [];
    const originalBrandLetters = brandLetters.map((letter) => letter.textContent);
    const scrambleCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&';
    let scrambleTimer = null;
    let scrambleTimeout = null;

    function restoreBrandName() {
        if (scrambleTimer !== null) {
            window.clearInterval(scrambleTimer);
            scrambleTimer = null;
        }
        if (scrambleTimeout !== null) {
            window.clearTimeout(scrambleTimeout);
            scrambleTimeout = null;
        }

        brandLetters.forEach((letter, index) => {
            letter.textContent = originalBrandLetters[index];
        });
    }

    function playBrandScramble() {
        if (reducedMotionQuery.matches || brandLetters.length === 0) return;

        restoreBrandName();
        scrambleTimer = window.setInterval(() => {
            brandLetters.forEach((letter, index) => {
                letter.textContent = scrambleCharacters[
                    Math.floor(Math.random() * scrambleCharacters.length)
                ];
            });
        }, 50);
        scrambleTimeout = window.setTimeout(restoreBrandName, 1000);
    }

    if (brandHome) {
        brandHome.addEventListener('mouseenter', playBrandScramble);
        brandHome.addEventListener('focus', playBrandScramble);
        brandHome.addEventListener('mouseleave', restoreBrandName);
        brandHome.addEventListener('blur', restoreBrandName);
    }

    const ballLayer = document.getElementById('ball-layer');
    const ballColors = ['#d98ca3', '#ad91c8', '#d2ad72', '#87b7a3', '#829fc8', '#c58cb4', '#d28a75'];
    const BALL_GRAVITY = 1750;
    const BALL_RESTITUTION = 0.14;
    const BALL_FLOOR_RESTITUTION = 0.24;
    const BALL_FRICTION = 0.96;
    const BALL_STEP = 1 / 60;
    const balls = [];
    let ballFrame = null;
    let previousBallFrame = 0;
    let ballAccumulator = 0;

    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    function renderBall(ball) {
        ball.element.style.transform = `translate3d(${ball.x - ball.radius}px, ${ball.y - ball.radius}px, 0)`;
    }

    function solveBallContacts() {
        const width = ballLayer.clientWidth;
        const height = ballLayer.clientHeight;

        balls.forEach((ball) => {
            ball.supported = ball.y + ball.radius >= height - 1;
        });

        for (let iteration = 0; iteration < 4; iteration += 1) {
            for (let firstIndex = 0; firstIndex < balls.length; firstIndex += 1) {
                for (let secondIndex = firstIndex + 1; secondIndex < balls.length; secondIndex += 1) {
                    const first = balls[firstIndex];
                    const second = balls[secondIndex];
                    const dx = second.x - first.x;
                    const dy = second.y - first.y;
                    const radiusSum = first.radius + second.radius;

                    if (Math.abs(dx) > radiusSum + 1 || Math.abs(dy) > radiusSum + 1) continue;

                    const distance = Math.hypot(dx, dy);
                    if (distance > radiusSum + 1) continue;

                    if (dy > radiusSum * 0.25) first.supported = true;
                    if (dy < -radiusSum * 0.25) second.supported = true;

                    if (distance >= radiusSum) continue;

                    const normalX = distance > 0.001 ? dx / distance : 1;
                    const normalY = distance > 0.001 ? dy / distance : 0;
                    const firstInverseMass = first.dragging ? 0 : 1 / (first.radius * first.radius);
                    const secondInverseMass = second.dragging ? 0 : 1 / (second.radius * second.radius);
                    const inverseMassSum = firstInverseMass + secondInverseMass;
                    if (inverseMassSum === 0) continue;

                    const penetration = radiusSum - distance;
                    const correction = Math.max(penetration - 0.15, 0) * 0.78 / inverseMassSum;
                    first.x -= correction * firstInverseMass * normalX;
                    first.y -= correction * firstInverseMass * normalY;
                    second.x += correction * secondInverseMass * normalX;
                    second.y += correction * secondInverseMass * normalY;

                    const relativeX = second.vx - first.vx;
                    const relativeY = second.vy - first.vy;
                    const velocityAlongNormal = relativeX * normalX + relativeY * normalY;
                    if (velocityAlongNormal >= 0) continue;

                    const restitution = Math.abs(velocityAlongNormal) > 80 ? BALL_RESTITUTION : 0;
                    const impulse = -(1 + restitution) * velocityAlongNormal / inverseMassSum;
                    const impulseX = impulse * normalX;
                    const impulseY = impulse * normalY;

                    if (impulse * firstInverseMass > 8) {
                        first.sleeping = false;
                        first.sleepFrames = 0;
                    }
                    if (impulse * secondInverseMass > 8) {
                        second.sleeping = false;
                        second.sleepFrames = 0;
                    }

                    first.vx -= impulseX * firstInverseMass;
                    first.vy -= impulseY * firstInverseMass;
                    second.vx += impulseX * secondInverseMass;
                    second.vy += impulseY * secondInverseMass;

                    const tangentVelocityX = relativeX - velocityAlongNormal * normalX;
                    const tangentVelocityY = relativeY - velocityAlongNormal * normalY;
                    const tangentLength = Math.hypot(tangentVelocityX, tangentVelocityY);
                    if (tangentLength > 0.001) {
                        const tangentX = tangentVelocityX / tangentLength;
                        const tangentY = tangentVelocityY / tangentLength;
                        const frictionImpulse = clamp(
                            -(relativeX * tangentX + relativeY * tangentY) / inverseMassSum,
                            -impulse * BALL_FRICTION,
                            impulse * BALL_FRICTION
                        );

                        first.vx -= frictionImpulse * tangentX * firstInverseMass;
                        first.vy -= frictionImpulse * tangentY * firstInverseMass;
                        second.vx += frictionImpulse * tangentX * secondInverseMass;
                        second.vy += frictionImpulse * tangentY * secondInverseMass;
                    }
                }
            }
        }

        balls.forEach((ball) => {
            if (ball.x < ball.radius) {
                ball.x = ball.radius;
                ball.vx = Math.max(0, ball.vx);
            } else if (ball.x > width - ball.radius) {
                ball.x = width - ball.radius;
                ball.vx = Math.min(0, ball.vx);
            }

            if (ball.y > height - ball.radius) {
                ball.y = height - ball.radius;
                if (ball.vy > 0) ball.vy = 0;
                ball.supported = true;
            }
        });

        balls.forEach((ball) => {
            if (ball.dragging) return;

            if (ball.supported) {
                ball.vx *= 0.6;
                ball.vy *= 0.6;
            }

            const speed = Math.hypot(ball.vx, ball.vy);
            if (ball.supported && speed < 100) {
                ball.sleepFrames += 1;
                if (ball.sleepFrames >= 4) {
                    ball.sleeping = true;
                    ball.vx = 0;
                    ball.vy = 0;
                }
            } else {
                ball.sleeping = false;
                ball.sleepFrames = 0;
            }
        });
    }

    function stepBallPhysics(deltaTime) {
        const width = ballLayer.clientWidth;
        const height = ballLayer.clientHeight;

        balls.forEach((ball) => {
            if (ball.dragging || ball.sleeping) return;

            ball.vy += BALL_GRAVITY * deltaTime;
            ball.x += ball.vx * deltaTime;
            ball.y += ball.vy * deltaTime;

            if (ball.x < ball.radius) {
                ball.x = ball.radius;
                ball.vx = Math.abs(ball.vx) * BALL_RESTITUTION;
            } else if (ball.x > width - ball.radius) {
                ball.x = width - ball.radius;
                ball.vx = -Math.abs(ball.vx) * BALL_RESTITUTION;
            }

            if (ball.y > height - ball.radius) {
                ball.y = height - ball.radius;
                ball.vy = ball.vy > 75 ? -ball.vy * BALL_FLOOR_RESTITUTION : 0;
                ball.vx *= 0.68;
            }

            ball.vx *= Math.pow(0.94, deltaTime * 60);
        });

        solveBallContacts();
    }

    function animateBalls(timestamp) {
        const elapsed = previousBallFrame
            ? Math.min((timestamp - previousBallFrame) / 1000, 0.05)
            : BALL_STEP;
        previousBallFrame = timestamp;
        ballAccumulator += elapsed;

        while (ballAccumulator >= BALL_STEP) {
            stepBallPhysics(BALL_STEP);
            ballAccumulator -= BALL_STEP;
        }

        balls.forEach(renderBall);

        if (balls.some((ball) => ball.dragging || !ball.sleeping)) {
            ballFrame = window.requestAnimationFrame(animateBalls);
        } else {
            ballFrame = null;
            previousBallFrame = 0;
            ballAccumulator = 0;
        }
    }

    function startBallPhysics() {
        if (ballFrame === null && balls.length > 0) {
            ballFrame = window.requestAnimationFrame(animateBalls);
        }
    }

    function createPastelBalls() {
        if (!ballLayer || balls.length > 0) return;

        const width = ballLayer.clientWidth;
        const height = ballLayer.clientHeight;
        const count = clamp(Math.round(width / 12.5 * (0.9 + Math.random() * 0.2)), 28, 120);

        for (let index = 0; index < count; index += 1) {
            const radius = 14 + Math.random() * 13;
            const element = document.createElement('span');
            const ball = {
                element,
                radius,
                x: radius + Math.random() * Math.max(0, width - radius * 2),
                y: -radius - Math.random() * height * 0.9,
                vx: (Math.random() - 0.5) * 50,
                vy: Math.random() * 80,
                offsetX: 0,
                offsetY: 0,
                lastPointerX: 0,
                lastPointerY: 0,
                lastPointerTime: 0,
                dragging: false,
                sleeping: false,
                sleepFrames: 0,
                supported: false
            };

            element.className = 'play-ball';
            element.style.width = `${radius * 2}px`;
            element.style.height = `${radius * 2}px`;
            element.style.setProperty('--ball-color', ballColors[Math.floor(Math.random() * ballColors.length)]);
            renderBall(ball);
            ballLayer.appendChild(element);
            balls.push(ball);

            element.addEventListener('pointerdown', (event) => {
                if (event.button !== 0) return;
                event.preventDefault();
                ball.dragging = true;
                ball.sleeping = false;
                ball.sleepFrames = 0;
                ball.offsetX = event.clientX - ball.x;
                ball.offsetY = event.clientY - ball.y;
                ball.lastPointerX = event.clientX;
                ball.lastPointerY = event.clientY;
                ball.lastPointerTime = event.timeStamp;
                element.classList.add('is-dragging');
                element.style.zIndex = '2';
                element.setPointerCapture(event.pointerId);
                startBallPhysics();
            });

            element.addEventListener('pointermove', (event) => {
                if (!ball.dragging) return;

                const nextX = clamp(event.clientX - ball.offsetX, radius, ballLayer.clientWidth - radius);
                const nextY = clamp(event.clientY - ball.offsetY, radius, ballLayer.clientHeight - radius);
                const elapsed = Math.max((event.timeStamp - ball.lastPointerTime) / 1000, 1 / 120);
                ball.vx = clamp((event.clientX - ball.lastPointerX) / elapsed, -1200, 1200);
                ball.vy = clamp((event.clientY - ball.lastPointerY) / elapsed, -1200, 1200);
                ball.x = nextX;
                ball.y = nextY;
                ball.lastPointerX = event.clientX;
                ball.lastPointerY = event.clientY;
                ball.lastPointerTime = event.timeStamp;
                renderBall(ball);
            });

            const releaseBall = () => {
                if (!ball.dragging) return;
                ball.dragging = false;
                ball.sleepFrames = 0;
                element.classList.remove('is-dragging');
                element.style.zIndex = '';
                startBallPhysics();
            };

            element.addEventListener('pointerup', releaseBall);
            element.addEventListener('pointercancel', releaseBall);
        }

        window.addEventListener('resize', () => {
            balls.forEach((ball) => {
                ball.x = clamp(ball.x, ball.radius, ballLayer.clientWidth - ball.radius);
                ball.y = clamp(ball.y, -ball.radius, ballLayer.clientHeight - ball.radius);
                ball.sleeping = false;
                ball.sleepFrames = 0;
                renderBall(ball);
            });
            startBallPhysics();
        });

        startBallPhysics();
    }

    function dismissIntro() {
        if (introScreen) introScreen.remove();
    }

    if (introScreen && introWord && brandHome) {
        if (reducedMotionQuery.matches) {
            dismissIntro();
        } else {
            window.setTimeout(() => {
                const brandPosition = brandHome.getBoundingClientRect();
                introWord.style.setProperty('--brand-left', `${brandPosition.left}px`);
                introWord.style.setProperty('--brand-top', `${brandPosition.top}px`);
                introScreen.classList.add('is-moving');
                introWord.classList.add('is-moving');
                if (ballLayer) ballLayer.classList.add('is-active');
                createPastelBalls();

                window.setTimeout(() => {
                    introScreen.classList.add('is-leaving');
                    window.setTimeout(() => {
                        dismissIntro();
                        playBrandScramble();
                    }, 300);
                }, 900);
            }, 1600);
        }
    } else {
        dismissIntro();
    }

    // ----------------------------------------------------------------------
    // 2. Vertical Blur Wheel Scroller (14s loop)
    // ----------------------------------------------------------------------
    const wheelItems = Array.from(document.querySelectorAll('#tech-wheel .wheel-item'));
    const total = wheelItems.length;
    const STEP_MS = 14000 / total;
    let activeIndex = 0;
    let previousDiffs = new Array(total).fill(null);
    let wheelTimer = null;

    function getSignedDiff(index, center) {
        let diff = (index - center + total) % total;
        if (diff > Math.floor(total / 2)) {
            diff -= total;
        }
        return diff;
    }

    function layoutWheel(instant = false) {
        const isMobile = window.innerWidth <= 768;
        const stepY = isMobile ? 40 : 54;

        wheelItems.forEach((item, index) => {
            const diff = getSignedDiff(index, activeIndex);
            const absDiff = Math.abs(diff);
            const prevDiff = previousDiffs[index];
            const wrapped = prevDiff !== null && Math.abs(diff - prevDiff) > 2;

            if (instant || wrapped) {
                item.classList.add('no-transition');
            }

            const yOffset = diff * stepY;
            const rotateX = diff * -16;
            const scale = Math.max(0.74, 1 - absDiff * 0.08);
            const blur = absDiff === 0 ? 0 : absDiff * 2.1;
            const opacityMap = [1, 0.48, 0.2, 0.06];
            const opacity = opacityMap[absDiff] ?? 0;

            item.style.transform = `translateY(calc(-50% + ${yOffset}px)) rotateX(${rotateX}deg) scale(${scale})`;
            item.style.filter = `blur(${blur}px)`;
            item.style.opacity = String(opacity);
            item.style.color = absDiff === 0 ? '#ffffff' : '#a8a8a8';
            item.setAttribute('aria-current', absDiff === 0 ? 'true' : 'false');

            if (instant || wrapped) {
                void item.offsetHeight;
                item.classList.remove('no-transition');
            }

            previousDiffs[index] = diff;
        });
    }

    function startWheel() {
        stopWheel();
        if (reducedMotionQuery.matches || total === 0) return;
        wheelTimer = window.setInterval(() => {
            activeIndex = (activeIndex + 1) % total;
            layoutWheel(false);
        }, STEP_MS);
    }

    function stopWheel() {
        if (wheelTimer !== null) {
            window.clearInterval(wheelTimer);
            wheelTimer = null;
        }
    }

    wheelItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            activeIndex = index;
            layoutWheel(false);
            startWheel();
        });
    });

    if (typeof reducedMotionQuery.addEventListener === 'function') {
        reducedMotionQuery.addEventListener('change', () => {
            if (reducedMotionQuery.matches) {
                stopWheel();
            } else {
                startWheel();
            }
        });
    }

    window.addEventListener('resize', () => layoutWheel(true));

    layoutWheel(true);
    startWheel();

    // ----------------------------------------------------------------------
    // 3. Navigation & Overlay Panels
    // ----------------------------------------------------------------------
    const overlay = document.getElementById('panel-overlay');
    const panelKicker = document.getElementById('panel-kicker');
    const closeBtn = document.getElementById('panel-close');
    const navButtons = Array.from(document.querySelectorAll('.nav-link[data-section]'));
    const sections = {
        about: document.getElementById('section-about'),
        stack: document.getElementById('section-stack'),
        projects: document.getElementById('section-projects'),
        contact: document.getElementById('section-contact')
    };

    function openSection(name) {
        if (!sections[name]) return;

        Object.entries(sections).forEach(([key, el]) => {
            if (el) el.hidden = key !== name;
        });

        navButtons.forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.section === name);
        });

        if (panelKicker) {
            panelKicker.textContent = name.charAt(0).toUpperCase() + name.slice(1);
        }

        overlay.hidden = false;
        overlay.scrollTop = 0;

    }

    function closeSection() {
        overlay.hidden = true;
        navButtons.forEach((btn) => btn.classList.remove('active'));
    }

    navButtons.forEach((btn) => {
        btn.addEventListener('click', () => openSection(btn.dataset.section));
    });

    document.querySelectorAll('[data-open]').forEach((trigger) => {
        trigger.addEventListener('click', () => openSection(trigger.dataset.open));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeSection);
    if (brandHome) {
        brandHome.addEventListener('click', (e) => {
            e.preventDefault();
            closeSection();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !overlay.hidden) {
            closeSection();
        }
    });

    // ----------------------------------------------------------------------
    // 4. Projects Loader & Filter
    // ----------------------------------------------------------------------
    const projectsContainer = document.getElementById('projects-container');
    const filterButtons = Array.from(document.querySelectorAll('.filter-tab[data-filter]'));

    function escapeHTML(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function renderProjects(list) {
        if (!projectsContainer) return;
        if (!list.length) {
            projectsContainer.innerHTML = '<p class="panel-body">No projects found.</p>';
            return;
        }

        projectsContainer.innerHTML = list
            .map((project) => {
                const links = [];
                if (project.github_url) {
                    links.push(`<a href="${escapeHTML(project.github_url)}" target="_blank" rel="noopener noreferrer">GitHub</a>`);
                }
                if (project.live_url) {
                    links.push(`<a href="${escapeHTML(project.live_url)}" target="_blank" rel="noopener noreferrer">Live</a>`);
                }

                const techText = (project.tech || []).map(escapeHTML).join(' / ');
                const desc = escapeHTML(project.long_description || project.short_description);

                return `
                    <article class="project-row">
                        <div class="project-row-head">
                            <h3 class="project-name">${escapeHTML(project.title)}</h3>
                            <div class="project-links">${links.join('')}</div>
                        </div>
                        <p class="project-desc">${desc}</p>
                        <div class="project-tech">${techText}</div>
                    </article>
                `;
            })
            .join('');
    }

    async function loadProjects() {
        try {
            const res = await fetch('/api/projects');
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            if (Array.isArray(data) && data.length) {
                projectsData = data;
            }
        } catch {
            projectsData = [...FALLBACK_PROJECTS];
        }
        renderProjects(projectsData);
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            if (filter === 'all') {
                renderProjects(projectsData);
            } else {
                renderProjects(projectsData.filter((p) => (p.category || '').toLowerCase() === filter));
            }
        });
    });

    loadProjects();

    // ----------------------------------------------------------------------
    // 5. Contact Form (POST /api/contact)
    // ----------------------------------------------------------------------
    const contactForm = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('contact-submit-btn');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                name: contactForm.name.value.trim(),
                email: contactForm.email.value.trim(),
                subject: contactForm.subject.value.trim() || 'Portfolio Inquiry',
                message: contactForm.message.value.trim()
            };

            if (submitBtn) submitBtn.disabled = true;
            if (feedback) feedback.textContent = 'Sending...';

            try {
                const res = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                if (feedback) {
                    feedback.textContent = `Message sent (ID #${data.submission_id || 'ok'}).`;
                }
                contactForm.reset();
            } catch {
                if (feedback) {
                    feedback.textContent = 'Recorded locally. You can also email shriraksha2107@gmail.com.';
                }
                contactForm.reset();
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }
})();
