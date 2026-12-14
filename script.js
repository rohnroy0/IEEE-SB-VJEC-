document.addEventListener('DOMContentLoaded', () => {
    const loader = document.getElementById('loader');
    const mobileToggle = document.querySelector('.mobile-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const header = document.querySelector('.header');
    const body = document.body;
    let isNavigating = false;

    // 1. Page Loader Logic
    const hideLoader = () => {
        requestAnimationFrame(() => {
            loader.classList.add('hidden');
            body.classList.remove('loading');
        });
    };

    window.addEventListener('load', hideLoader);

    // Present the latest award, then the existing branch award, once per session.
    const awardDialog = document.getElementById('award-celebration');
    const awardClose = document.getElementById('award-close');
    const awardLink = document.getElementById('award-achievement-link');
    if (awardDialog && awardClose) {
        // Escape the animated hero column so fixed positioning centers against the viewport.
        body.append(awardDialog);
        let previousFocus = null;
        let previousOverflow = '';
        let achievementIndex = 0;
        let awardRotation = null;
        let backgroundElements = [];
        const awardPoster = document.getElementById('award-poster');
        const awardTitle = document.getElementById('award-caption-title');
        const awardDetail = document.getElementById('award-caption-detail');
        const awardKicker = document.getElementById('award-caption-kicker');
        const awardSeenKey = 'ieeeAwardSpotlightSeen-darrel-chong-2026-auto';
        const renderAward = () => {
            const isBronze = achievementIndex === 0;
            awardPoster.setAttribute('href', isBronze
                ? 'assets/achievements/darrel-chong-bronze-2026.jpg'
                : 'assets/achievements/ieee-outstanding-student-branch-award-2026.png');
            awardTitle.textContent = isBronze
                ? 'DARREL CHONG STUDENT ACTIVITY AWARD'
                : 'OUTSTANDING STUDENT BRANCH AWARD';
            awardDetail.textContent = isBronze ? 'BRONZE WINNER - 2026' : 'IEEE INDIA COUNCIL - 2026';
            awardKicker.textContent = isBronze
                ? 'CELEBRATING INNOVATION & IMPACT'
                : 'A PROUD MILESTONE FOR OUR BRANCH';
            awardDialog.setAttribute('aria-label', isBronze
                ? '2026 Darrel Chong Student Activity Award — Bronze Winner'
                : 'IEEE India Council Outstanding Student Branch Award 2026');
            awardClose.setAttribute('aria-label', 'Close achievement announcements');
            awardLink.href = isBronze ? 'achievements.html#darrel-chong-2026' : 'achievements.html#outstanding-branch-2026';
        };
        const hasSeenAward = () => {
            try { return sessionStorage.getItem(awardSeenKey) === 'true'; }
            catch { return false; }
        };
        const markAwardSeen = () => {
            try { sessionStorage.setItem(awardSeenKey, 'true'); }
            catch { /* Keep the spotlight usable when storage is unavailable. */ }
        };

        const closeAward = () => {
            if (awardDialog.getAttribute('aria-hidden') === 'true') return;
            markAwardSeen();
            window.clearInterval(awardRotation);
            awardDialog.classList.remove('award-is-visible');
            awardDialog.setAttribute('aria-hidden', 'true');
            body.style.overflow = previousOverflow;
            backgroundElements.forEach(([element, wasInert]) => { element.inert = wasInert; });
            if (previousFocus && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
        };

        const revealAward = () => {
            previousFocus = document.activeElement;
            previousOverflow = body.style.overflow;
            renderAward();
            backgroundElements = [...body.children]
                .filter(element => element !== awardDialog && !['SCRIPT', 'STYLE'].includes(element.tagName))
                .map(element => [element, element.inert]);
            backgroundElements.forEach(([element]) => { element.inert = true; });
            awardDialog.setAttribute('aria-hidden', 'false');
            awardDialog.classList.add('award-is-visible');
            body.style.overflow = 'hidden';
            awardClose.focus({ preventScroll: true });
            awardRotation = window.setInterval(() => {
                if (document.hidden) return;
                achievementIndex = (achievementIndex + 1) % 2;
                renderAward();
            }, 7000);
        };

        awardClose.addEventListener('click', closeAward);
        awardLink?.addEventListener('click', markAwardSeen);
        awardDialog.addEventListener('click', (event) => {
            if (event.target === awardDialog) closeAward();
        });
        document.addEventListener('keydown', (event) => {
            if (awardDialog.getAttribute('aria-hidden') === 'true') return;
            if (event.key === 'Escape') {
                closeAward();
                return;
            }
            if (event.key !== 'Tab') return;
            const focusable = [...awardDialog.querySelectorAll('button:not([disabled]), a[href]')]
                .filter(element => element.getClientRects().length > 0);
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });

        const scheduleAward = () => {
            if (!hasSeenAward()) window.setTimeout(revealAward, 850);
        };
        if (document.readyState === 'complete') scheduleAward();
        else window.addEventListener('load', scheduleAward, { once: true });
    }
    
    // Handle Bfcache (Back button)
    window.addEventListener('pageshow', (event) => {
        isNavigating = false; // Reset navigation lock
        if (event.persisted) {
            hideLoader();
        }
    });

    // 2. Mobile Menu Toggle logic
    const toggleMenu = () => {
        const isOpen = mobileToggle.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        header.classList.toggle('menu-active');
        body.classList.toggle('overflow-hidden');
        
        // Push state so back button can close menu
        if (isOpen) {
            history.pushState({ menuOpen: true }, '');
        }
    };

    const closeAllMenus = () => {
        mobileToggle.classList.remove('active');
        mobileMenu.classList.remove('active');
        header.classList.remove('menu-active');
        body.classList.remove('overflow-hidden');
        if (mobileDropdownToggle) {
            mobileDropdownToggle.classList.remove('active');
            mobileSubmenu.classList.remove('active');
        }
        
        // Desktop dropdown fix - absolute lock for 1 second
        document.querySelectorAll('.nav-links li.dropdown').forEach(dropdown => {
            dropdown.classList.add('hide-menu');
            
            // Force arrow reset visually
            const toggleIcon = dropdown.querySelector('.dropdown-toggle i');
            if (toggleIcon) {
                toggleIcon.style.transition = 'none';
                toggleIcon.style.transform = '';
                // force reflow
                toggleIcon.offsetHeight;
                toggleIcon.style.transition = '';
            }
            
            // Remove the lock after a small window enough for scrolling/navigation to settle
            setTimeout(() => {
                dropdown.classList.remove('hide-menu');
            }, 1000);
        });
    };

    mobileToggle.addEventListener('click', toggleMenu);

    // Handle back button to close menu
    window.addEventListener('popstate', (event) => {
        if (mobileMenu.classList.contains('active')) {
            mobileToggle.classList.remove('active');
            mobileMenu.classList.remove('active');
            header.classList.remove('menu-active');
            body.classList.remove('overflow-hidden');
        }
    });

    // Close menu on resize (prevents desktop/mobile layout issues)
    window.addEventListener('resize', () => {
        if (window.innerWidth > 992 && mobileMenu.classList.contains('active')) {
            mobileToggle.classList.remove('active');
            mobileMenu.classList.remove('active');
            header.classList.remove('menu-active');
            body.classList.remove('overflow-hidden');
            if (history.state && history.state.menuOpen) {
                history.back();
            }
        }
    });

    // Mobile Dropdown (Chapters) logic
    const mobileDropdownToggle = document.querySelector('.mobile-dropdown-toggle');
    const mobileSubmenu = document.querySelector('.mobile-submenu');

    if (mobileDropdownToggle) {
        mobileDropdownToggle.addEventListener('click', (e) => {
            e.preventDefault();
            mobileDropdownToggle.classList.toggle('active');
            mobileSubmenu.classList.toggle('active');
        });
    }

    // Close menus on any navigation link click
    document.querySelectorAll('.nav-links a, .mobile-nav-links a, .dropdown-menu a, .mobile-submenu a').forEach(link => {
        // Skip the dropdown toggles themselves as they need to open/close sections
        if (link.classList.contains('mobile-dropdown-toggle') || link.classList.contains('dropdown-toggle')) {
            return;
        }

        link.addEventListener('click', () => {
            closeAllMenus();
        });
    });

    // 3. Scroll Header Effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 4. Smooth Content Transition for Link Clicks
    
    document.querySelectorAll('a').forEach(link => {
        const href = link.getAttribute('href');

        // Only trigger for local .html links that are not fragments
        if (href && href.endsWith('.html') && !href.startsWith('#') && link.id !== 'award-achievement-link') {
            link.addEventListener('click', (e) => {
                if (isNavigating) {
                    e.preventDefault();
                    return;
                }

                // If menu is open, we're likely clicking a link to navigate
                // No need to prevent default if history.back() is handled by browser
                
                e.preventDefault();
                const target = link.href;
                isNavigating = true;

                // Show loader
                loader.classList.remove('hidden');
                body.classList.add('loading');

                // Navigate
                setTimeout(() => {
                    window.location.href = target;
                }, 150);
            });
        }
    });

    // 5. Intersection Observer for Scroll Animations
    const observerOptions = {
        threshold: 0.05,
        rootMargin: '0px 0px -50px 0px' // Trigger slightly before it enters the full viewport
    };

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const countTo = parseInt(target.getAttribute('data-target'));
                const duration = 2000; // 2 seconds for snappier feel
                let startTime = null;

                const animate = (currentTime) => {
                    if (!startTime) startTime = currentTime;
                    const progress = Math.min((currentTime - startTime) / duration, 1);
                    const currentCount = Math.floor(progress * countTo);

                    target.textContent = currentCount;

                    if (progress < 1) {
                        requestAnimationFrame(animate);
                    } else {
                        target.textContent = countTo;
                    }
                };

                requestAnimationFrame(animate);
                counterObserver.unobserve(target); // Only animate once
            }
        });
    }, observerOptions);

    document.querySelectorAll('.counter').forEach(counter => {
        counterObserver.observe(counter);
    });

    const standardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.event-card, .section-header, .vision-card, .mission-card, .offer-item, .society-item, .stat-item').forEach(el => {
        standardObserver.observe(el);
    });

    // 6. Search Functionality
    const searchInputs = document.querySelectorAll('.search-input');
    const searchData = [
        { title: "Home", url: "index.html", keywords: "home main vjec landing" },
        { title: "Chapters & Societies", url: "chapters.html", keywords: "chapters societies cs ras cis wie pes ias pels cass sps" },
        { title: "Computer Society (CS)", url: "chapters.html#cs", keywords: "computer society cs programming software" },
        { title: "Robotics & Automation (RAS)", url: "chapters.html#ras", keywords: "robotics automation ras hardware robots" },
        { title: "Computational Intelligence (CIS)", url: "chapters.html#cis", keywords: "computational intelligence cis ai machine learning" },
        { title: "Women in Engineering (WIE)", url: "chapters.html#wie", keywords: "women in engineering wie female tech" },
        { title: "Power & Energy Society (PES)", url: "chapters.html#pes", keywords: "power energy pes electrical" },
        { title: "Industry Applications Society (IAS)", url: "chapters.html#ias", keywords: "industry applications ias" },
        { title: "Power Electronics Society (PELS)", url: "chapters.html#pels", keywords: "power electronics pels hardware" },
        { title: "Circuits & Systems Society (CASS)", url: "chapters.html#cass", keywords: "circuits systems cass hardware analog" },
        { title: "Signal Processing Society (SPS)", url: "chapters.html#sps", keywords: "signal processing sps" },
        { title: "The Team", url: "team.html", keywords: "team members execom chairs webmaster faculty branch counselor" },
        { title: "Achievements", url: "achievements.html", keywords: "achievements awards prizes recognition" },
        { title: "Contact Us", url: "contact.html", keywords: "contact email phone location map reach" },
        { title: "Upcoming Events", url: "events.html", keywords: "events upcoming summer school internship workshop webinar seminar" },
        { title: "Summer Camp 2026", url: "https://summerschool.ieeesbvjec.in", keywords: "event summer school camp intensive technical program workshop computational intelligence cis ai" },
        { title: "Hands-On Summer Internship", url: "events.html", keywords: "event internship program project mentorship skills ai machine learning data science web development" },
        { title: "Two-Week Internship Training Programme on IoT Robotics, Drone & 3D Printing", url: "events.html", keywords: "event internship iot robotics drone 3d printing industrial robot hands-on training programme" },
        { title: "AIDEXX - Technical Workshops", url: "events.html", keywords: "event aidexx technical workshops python data science artificial intelligence machine learning git github cis" },
        { title: "Who We Are (About)", url: "index.html#about", keywords: "about vision mission history who we are" }

    ];

    searchInputs.forEach(input => {
        const resultsContainer = input.nextElementSibling;
        
        input.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            
            if (query.length === 0) {
                resultsContainer.classList.add('hidden');
                resultsContainer.innerHTML = '';
                return;
            }

            const matches = searchData.filter(item => 
                item.title.toLowerCase().includes(query) || 
                item.keywords.toLowerCase().includes(query)
            );

            if (matches.length > 0) {
                resultsContainer.innerHTML = matches.map(match => 
                    `<a href="${match.url}" class="search-result-item">
                        ${match.title}
                    </a>`
                ).join('');
                resultsContainer.classList.remove('hidden');
            } else {
                resultsContainer.innerHTML = `<div class="search-result-item" style="color: var(--gray);">No results found</div>`;
                resultsContainer.classList.remove('hidden');
            }
        });

        // Hide results when clicking outside
        document.addEventListener('click', (e) => {
            if (!input.contains(e.target) && !resultsContainer.contains(e.target)) {
                resultsContainer.classList.add('hidden');
            }
        });
        
        // Show results when focusing back if there's text
        input.addEventListener('focus', () => {
            if (input.value.trim().length > 0) {
                resultsContainer.classList.remove('hidden');
            }
        });
    });

    // 7. Auto-manage Upcoming Events based on date
    const manageEvents = () => {
        const upcomingSection = document.getElementById('upcoming-events') || document.getElementById('events');
        if (!upcomingSection) return;
        
        const upcomingEventsGrid = upcomingSection.querySelector('.events-grid');
        if (!upcomingEventsGrid) return;
        
        const pastEventsGrid = document.querySelector('#past-projects .events-grid');
        
        const upcomingCards = Array.from(upcomingEventsGrid.querySelectorAll('.event-card'));
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        const monthMap = {
            'JAN': 0, 'FEB': 1, 'MAR': 2, 'APR': 3, 'MAY': 4, 'JUN': 5,
            'JUL': 6, 'AUG': 7, 'SEP': 8, 'OCT': 9, 'NOV': 10, 'DEC': 11,
            'JANUARY': 0, 'FEBRUARY': 1, 'MARCH': 2, 'APRIL': 3, 'JUNE': 5, 'JULY': 6
        };

        upcomingCards.forEach(card => {
            const dayEl = card.querySelector('.day');
            const monthEl = card.querySelector('.month');
            const yearEl = card.querySelector('.year');
            
            if (!dayEl || !monthEl) return;
            
            const dayText = dayEl.textContent.trim();
            const dayMatch = dayText.match(/\d+/g);
            let day = 1;
            if (dayMatch && dayMatch.length > 0) {
                day = parseInt(dayMatch[dayMatch.length - 1], 10);
            }
            
            const badges = card.querySelectorAll('.badge');
            badges.forEach(badge => {
                if (badge.innerHTML.includes('fa-calendar-alt')) {
                    const text = badge.textContent.trim();
                    const rangeMatch = text.match(/(\d+)\s*[–-]\s*(\d+)/);
                    if (rangeMatch) {
                        day = parseInt(rangeMatch[2], 10);
                    }
                }
            });
            
            const monthText = monthEl.textContent.trim().toUpperCase().substring(0, 3);
            const month = monthMap[monthText] !== undefined ? monthMap[monthText] : 0;
            const year = yearEl ? parseInt(yearEl.textContent, 10) : new Date().getFullYear();
            
            const eventDate = new Date(year, month, day);
            
            if (eventDate < currentDate) {
                if (pastEventsGrid) {
                    card.style.opacity = '0.9';
                    
                    const eventDateDiv = card.querySelector('.event-date');
                    if (eventDateDiv) {
                        eventDateDiv.style.background = 'rgba(255,255,255,0.1)';
                        eventDateDiv.style.borderColor = 'rgba(255,255,255,0.2)';
                        
                        if (!yearEl) {
                            const newYearEl = document.createElement('span');
                            newYearEl.className = 'year';
                            newYearEl.textContent = year;
                            eventDateDiv.appendChild(newYearEl);
                        }
                    }
                    
                    const eventInfo = card.querySelector('.event-info');
                    const registerLinks = eventInfo.querySelectorAll('a');
                    registerLinks.forEach(a => {
                        if (a.textContent.toLowerCase().includes('register') || a.classList.contains('btn-glow')) {
                            if (a.parentElement.tagName === 'DIV' && a.parentElement.children.length === 1) {
                                a.parentElement.remove();
                            } else {
                                a.remove();
                            }
                        }
                    });
                    
                    const completedDiv = document.createElement('div');
                    completedDiv.style.marginTop = '2rem';
                    completedDiv.innerHTML = `
                        <span class="badge" style="display: inline-block; background: rgba(74, 222, 128, 0.1); color: #4ade80; padding: 8px 16px; border-radius: 30px; font-size: 0.9rem; font-weight: 600; border: 1px solid rgba(74, 222, 128, 0.3);">
                            <i class="fas fa-check-circle" style="margin-right: 6px;"></i>
                            Successfully Completed
                        </span>
                    `;
                    eventInfo.appendChild(completedDiv);
                    
                    pastEventsGrid.insertBefore(card, pastEventsGrid.firstChild);
                } else {
                    card.remove();
                }
            }
        });
        
        if (upcomingEventsGrid.querySelectorAll('.event-card').length === 0) {
            upcomingSection.style.display = 'none';
        }
    };

    manageEvents();
});

