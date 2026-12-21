/* ============================================================
   Scalable Achievements Renderer, Adaptive Gallery (3–5 Slots)
   & Click-to-Expand Lightbox Modal Controller
   ============================================================ */

window.PortfolioApp = window.PortfolioApp || {};

window.PortfolioApp.Achievements = (function () {
    /**
     * Scalable Achievements Data Source
     * Add future entries by appending objects to this array.
     * Each entry supports 1 main featured photo and 3 to 5 activity photos.
     * The adaptive gallery automatically adjusts layout with zero empty slots.
     */
    const achievementsData = [
        {
            id: 'lbs-2026-enterprise-showcase',
            title: 'Leeds Business School 2026 Enterprise Showcase Winner',
            organization: 'Leeds Beckett University',
            year: '2026',
            badge: 'Winner Certificate',
            description:
                'Annual competition hosted by Leeds Business School recognising students with the best business idea, planning, research, practical implementation, and pitch presentation.',
            featuredPhoto: {
                src: 'assets/images/achievements/lbs-2026-showcase-winner-certificate.jpg',
                alt: 'Leeds Business School 2026 Enterprise Futures Showcase Winner Certificate awarded to Muhammad Fiqri Febriansyah',
                caption: 'Official Winner Certificate — Leeds Business School 2026 Enterprise Futures Showcase, MSc Entrepreneurship & Business Development.'
            },
            activityPhotos: [
                {
                    src: 'assets/images/achievements/lbs-2026-showcase-activity-1.jpg',
                    alt: 'Enterprise Showcase winners holding their official certificates at Leeds Beckett University',
                    caption: 'Award recipients presenting their certificates at the Leeds Beckett University showcase.'
                },
                {
                    src: 'assets/images/achievements/lbs-2026-showcase-activity-2.jpg',
                    alt: 'Winners celebrating with £500 prize cheques alongside Leeds Business School faculty and judges',
                    caption: 'Celebrating with £500 prize awards alongside Leeds Business School faculty and judging panel.'
                },
                {
                    src: 'assets/images/achievements/lbs-2026-showcase-activity-3.jpg',
                    alt: 'Muhammad Fiqri Febriansyah receiving the winner certificate and £500 enterprise award cheque',
                    caption: 'Receiving the £500 Enterprise Showcase Winner award and certificate at Leeds Business School.'
                }
            ]
        }
    ];

    const expandSvg =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<polyline points="15 3 21 3 21 9"></polyline>' +
        '<polyline points="9 21 3 21 3 15"></polyline>' +
        '<line x1="21" y1="3" x2="14" y2="10"></line>' +
        '<line x1="3" y1="21" x2="10" y2="14"></line>' +
        '</svg>';

    let activePhotos = [];
    let activeIndex = 0;
    let activeMeta = { title: '', organization: '', year: '' };
    let lastFocusedEl = null;

    function detectFeaturedOrientation(imgEl, triggerEl) {
        function applyClass() {
            if (!imgEl.naturalWidth || !imgEl.naturalHeight) return;
            const isLandscape = imgEl.naturalWidth > imgEl.naturalHeight * 1.05;
            triggerEl.classList.toggle('is-landscape', isLandscape);
        }
        if (imgEl.complete) {
            applyClass();
        } else {
            imgEl.addEventListener('load', applyClass, { once: true });
        }
    }

    function buildAchievementCard(entry) {
        const validActivities = (entry.activityPhotos || []).filter((p) => p && p.src).slice(0, 5);
        const galleryCount = validActivities.length;

        const article = document.createElement('article');
        article.className = 'card achievement-card reveal-item';
        article.setAttribute('data-achievement-id', entry.id);

        // Left Column: Main Featured Photo Slot
        const featuredCol = document.createElement('div');
        featuredCol.className = 'achievement-featured-col';

        const featuredBtn = document.createElement('button');
        featuredBtn.type = 'button';
        featuredBtn.className = 'achievement-featured-trigger';
        featuredBtn.setAttribute('data-lightbox-achievement', entry.id);
        featuredBtn.setAttribute('data-lightbox-index', '0');
        featuredBtn.setAttribute('aria-label', `Expand featured photo: ${entry.title}`);

        const featuredImg = document.createElement('img');
        featuredImg.src = entry.featuredPhoto.src;
        featuredImg.alt = entry.featuredPhoto.alt || entry.title;
        featuredImg.loading = 'eager';
        detectFeaturedOrientation(featuredImg, featuredBtn);

        const badge = document.createElement('span');
        badge.className = 'achievement-featured-badge';
        badge.textContent = entry.badge || 'Featured';

        const zoomPill = document.createElement('span');
        zoomPill.className = 'achievement-zoom-pill';
        zoomPill.innerHTML = `${expandSvg}<span>Expand</span>`;

        featuredBtn.appendChild(featuredImg);
        featuredBtn.appendChild(badge);
        featuredBtn.appendChild(zoomPill);
        featuredCol.appendChild(featuredBtn);

        // Right Column: Metadata, Copy & Adaptive Activity Gallery
        const contentCol = document.createElement('div');
        contentCol.className = 'achievement-content-col';

        const headerBlock = document.createElement('div');
        headerBlock.className = 'achievement-header-block';

        const metaRow = document.createElement('div');
        metaRow.className = 'achievement-meta';

        const yearEl = document.createElement('span');
        yearEl.className = 'achievement-year';
        yearEl.textContent = entry.year;

        const sepEl = document.createElement('span');
        sepEl.className = 'achievement-meta-sep';
        sepEl.setAttribute('aria-hidden', 'true');

        const orgEl = document.createElement('span');
        orgEl.className = 'achievement-org';
        orgEl.textContent = entry.organization;

        metaRow.appendChild(yearEl);
        metaRow.appendChild(sepEl);
        metaRow.appendChild(orgEl);

        const titleEl = document.createElement('h3');
        titleEl.className = 'achievement-title';
        titleEl.textContent = entry.title;

        const descEl = document.createElement('p');
        descEl.className = 'achievement-desc';
        descEl.textContent = entry.description;

        headerBlock.appendChild(metaRow);
        headerBlock.appendChild(titleEl);
        headerBlock.appendChild(descEl);
        contentCol.appendChild(headerBlock);

        // Adaptive Activity Photo Gallery (renders only provided photos; zero empty placeholders)
        if (galleryCount > 0) {
            const gallerySection = document.createElement('div');
            gallerySection.className = 'achievement-gallery-section';

            const galleryHeader = document.createElement('div');
            galleryHeader.className = 'achievement-gallery-header';

            const labelWrap = document.createElement('div');
            labelWrap.className = 'achievement-gallery-label';
            labelWrap.innerHTML =
                '<span class="column-label-bar"></span>' +
                '<span>Event Moments</span>' +
                `<span class="achievement-gallery-count">${galleryCount} ${galleryCount === 1 ? 'Photo' : 'Photos'}</span>`;

            const hintEl = document.createElement('span');
            hintEl.className = 'achievement-gallery-hint';
            hintEl.textContent = 'Click any photo to view full size';

            galleryHeader.appendChild(labelWrap);
            galleryHeader.appendChild(hintEl);

            const galleryGrid = document.createElement('div');
            galleryGrid.className = 'achievement-gallery';
            galleryGrid.setAttribute('data-photo-count', String(galleryCount));

            validActivities.forEach((photo, idx) => {
                const itemBtn = document.createElement('button');
                itemBtn.type = 'button';
                itemBtn.className = 'achievement-gallery-item';
                itemBtn.setAttribute('data-lightbox-achievement', entry.id);
                itemBtn.setAttribute('data-lightbox-index', String(idx + 1));
                itemBtn.setAttribute('aria-label', `Expand activity photo ${idx + 1}: ${photo.alt || entry.title}`);

                const img = document.createElement('img');
                img.src = photo.src;
                img.alt = photo.alt || `${entry.title} activity photo ${idx + 1}`;
                img.loading = 'lazy';

                const overlay = document.createElement('span');
                overlay.className = 'achievement-gallery-overlay';
                overlay.innerHTML = `<span class="achievement-gallery-zoom-icon">${expandSvg}</span>`;

                itemBtn.appendChild(img);
                itemBtn.appendChild(overlay);
                galleryGrid.appendChild(itemBtn);
            });

            gallerySection.appendChild(galleryHeader);
            gallerySection.appendChild(galleryGrid);
            contentCol.appendChild(gallerySection);
        }

        article.appendChild(featuredCol);
        article.appendChild(contentCol);
        return article;
    }

    function renderAchievements() {
        const container = document.getElementById('achievementsList');
        if (!container) return;

        container.innerHTML = '';
        achievementsData.forEach((entry) => {
            container.appendChild(buildAchievementCard(entry));
        });
    }

    function initLightbox() {
        const modal = document.getElementById('lightboxModal');
        const closeBtn = document.getElementById('lightboxCloseBtn');
        const prevBtn = document.getElementById('lightboxPrevBtn');
        const nextBtn = document.getElementById('lightboxNextBtn');
        const imgEl = document.getElementById('lightboxImage');
        const eyebrowEl = document.getElementById('lightboxEyebrow');
        const titleEl = document.getElementById('lightboxTitle');
        const counterEl = document.getElementById('lightboxCounter');
        const captionEl = document.getElementById('lightboxCaption');

        if (!modal || !imgEl) return;

        function renderSlide() {
            const item = activePhotos[activeIndex];
            if (!item) return;

            imgEl.style.opacity = '0.35';
            imgEl.src = item.src;
            imgEl.alt = item.alt || activeMeta.title;

            imgEl.onload = () => {
                imgEl.style.opacity = '1';
            };
            if (imgEl.complete) {
                imgEl.style.opacity = '1';
            }

            if (eyebrowEl) {
                eyebrowEl.textContent = `${activeMeta.organization} • ${activeMeta.year}`;
            }
            if (titleEl) {
                titleEl.textContent = activeMeta.title;
            }
            if (captionEl) {
                captionEl.textContent = item.caption || item.alt || '';
            }
            if (counterEl) {
                const cur = String(activeIndex + 1).padStart(2, '0');
                const tot = String(activePhotos.length).padStart(2, '0');
                counterEl.textContent = `${cur} / ${tot}`;
            }

            const hasMultiple = activePhotos.length > 1;
            if (prevBtn) prevBtn.style.display = hasMultiple ? 'inline-flex' : 'none';
            if (nextBtn) nextBtn.style.display = hasMultiple ? 'inline-flex' : 'none';
        }

        function openLightbox(achievementId, startIndex) {
            const entry = achievementsData.find((a) => a.id === achievementId);
            if (!entry) return;

            const combined = [];
            if (entry.featuredPhoto && entry.featuredPhoto.src) {
                combined.push(entry.featuredPhoto);
            }
            (entry.activityPhotos || []).forEach((p) => {
                if (p && p.src) combined.push(p);
            });
            if (!combined.length) return;

            lastFocusedEl = document.activeElement;
            activePhotos = combined;
            activeIndex = Math.max(0, Math.min(startIndex, combined.length - 1));
            activeMeta = {
                title: entry.title,
                organization: entry.organization,
                year: entry.year
            };

            renderSlide();

            modal.classList.add('is-open');
            modal.setAttribute('aria-hidden', 'false');

            if (window.PortfolioApp.SmoothScroll) {
                window.PortfolioApp.SmoothScroll.stop();
            }
            if (window.PortfolioApp.MotionEffects) {
                window.PortfolioApp.MotionEffects.animateModalOpen(modal.querySelector('.lightbox-dialog'));
            }
            if (closeBtn) closeBtn.focus();
        }

        function closeLightbox() {
            modal.classList.remove('is-open');
            modal.setAttribute('aria-hidden', 'true');

            if (window.PortfolioApp.SmoothScroll) {
                window.PortfolioApp.SmoothScroll.start();
            }
            if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
                lastFocusedEl.focus();
            }
        }

        function step(delta) {
            if (activePhotos.length <= 1) return;
            activeIndex = (activeIndex + delta + activePhotos.length) % activePhotos.length;
            renderSlide();
        }

        const listRoot = document.getElementById('achievementsList');
        if (listRoot) {
            listRoot.addEventListener('click', (e) => {
                const trigger = e.target.closest('[data-lightbox-achievement]');
                if (!trigger) return;
                const achId = trigger.getAttribute('data-lightbox-achievement');
                const idx = parseInt(trigger.getAttribute('data-lightbox-index') || '0', 10);
                openLightbox(achId, isNaN(idx) ? 0 : idx);
            });
        }

        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
        if (prevBtn) prevBtn.addEventListener('click', () => step(-1));
        if (nextBtn) nextBtn.addEventListener('click', () => step(1));

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeLightbox();
        });

        window.addEventListener('keydown', (e) => {
            if (!modal.classList.contains('is-open')) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                closeLightbox();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                step(-1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                step(1);
            }
        });
    }

    function init() {
        renderAchievements();
        initLightbox();
    }

    return {
        init,
        getData: () => achievementsData.slice()
    };
})();
