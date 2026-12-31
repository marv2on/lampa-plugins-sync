(function () {
    'use strict';

    if (!window.Lampa || !window.$) return;
    if (window.__uacomments_plugin_started) return;
    window.__uacomments_plugin_started = true;

    var UACOMMENTS_VERSION = '2.5.4';

    //  Модифікація команди BazarNet | LampaUa.
    // Плагін збирає українські коментарі через серверний API Lampac (lite/uacomments/fetch).

    function backendUrl() {
        return 'http://lampaua.mooo.com/lite/uacomments/fetch';
    }

    // Поточний стан плагіна.
    var state = {
        active: false,
        activity: null,
        button: null,
        comments: [],
        loading: false,
        mountTimer: 0,
        requestId: 0
    };

    var Viewer = {
        active: false,
        root: null,
        list: [],
        groups: { comments: [], reviews: [] },
        tab: 'comments',
        index: 0,
        prevController: '',
        hideTimer: 0
    };

    // Локалізація інтерфейсу (uk / en / ru).
    var I18N = {
        plugin_name: { uk: 'UA Коментарі', en: 'UA Comments', ru: 'UA Комментарии' },
        block_title: { uk: 'UA Коментарі', en: 'UA Comments', ru: 'UA Комментарии' },
        status_searching: { uk: 'Шукаємо коментарі...', en: 'Searching comments...', ru: 'Ищем комментарии...' },
        status_not_found: { uk: 'Коментарів не знайдено', en: 'Comments not found', ru: 'Комментарии не найдены' },
        button_comments: { uk: 'Коментарі', en: 'Comments', ru: 'Комментарии' },
        tab_reviews: { uk: 'Рецензії', en: 'Reviews', ru: 'Рецензии' },
        no_reviews: { uk: 'Рецензій не знайдено', en: 'No reviews found', ru: 'Рецензии не найдены' },
        read_full: { uk: 'Читати повністю', en: 'Read full', ru: 'Читать полностью' },
        user: { uk: 'Користувач', en: 'User', ru: 'Пользователь' },
        critic: { uk: 'Критик', en: 'Critic', ru: 'Критик' },
        source_default: { uk: 'Джерело', en: 'Source', ru: 'Источник' },
        source_kb_review: { uk: 'KinoBaza: рецензія', en: 'KinoBaza review', ru: 'KinoBaza: рецензия' },
        source_kinowar_review: { uk: 'Kinowar: рецензія', en: 'Kinowar review', ru: 'Kinowar: рецензия' },
        source_tmdb_review: { uk: 'TMDB: рецензія', en: 'TMDB review', ru: 'TMDB: рецензия' },
        source_tmdb_en: { uk: 'TMDB: рецензія англійською', en: 'TMDB: English review', ru: 'TMDB: рецензия на английском' },
        translate_review: { uk: 'Перекласти', en: 'Translate', ru: 'Перевести' },
        translating: { uk: 'Перекладаю…', en: 'Translating…', ru: 'Перевожу…' },
        translation_busy: { uk: 'Перекладач зайнятий або тимчасово досягнуто ліміту. Спробуйте пізніше', en: 'The translator is busy or its limit has been reached. Try again later', ru: 'Переводчик занят или временно достигнут лимит. Попробуйте позже' },
        translation_unavailable: { uk: 'Переклад зараз недоступний', en: 'Translation is unavailable', ru: 'Перевод сейчас недоступен' },
        translated: { uk: 'Автоматичний переклад', en: 'Automatic translation', ru: 'Автоматический перевод' },
        about_description: {
            uk: 'UA Comments: збір і відображення коментарів у картці фільму з українських джерел.',
            en: 'UA Comments: collects and displays comments in the movie card from Ukrainian sources.',
            ru: 'UA Comments: сбор и отображение комментариев в карточке фильма из украинских источников.'
        },
        settings_sources: { uk: 'Джерела коментарів', en: 'Comment Sources', ru: 'Источники комментариев' },
        settings_viewer_style: { uk: 'Оформлення вікна перегляду', en: 'Viewer Appearance', ru: 'Оформление окна просмотра' },

        use_kinowar: { uk: 'Kinowar', en: 'Kinowar', ru: 'Kinowar' },
        use_kinowar_desc: { uk: 'Шукати рецензії на kinowar.com', en: 'Search reviews on kinowar.com', ru: 'Искать рецензии на kinowar.com' },
        use_tmdb: { uk: 'TMDB', en: 'TMDB', ru: 'TMDB' },
        use_tmdb_desc: { uk: 'Рецензії TMDB за ID фільму чи серіалу', en: 'TMDB reviews by movie or series ID', ru: 'Рецензии TMDB по ID фильма или сериала' },
        use_uaflix: { uk: 'UAFlix', en: 'UAFlix', ru: 'UAFlix' },
        use_uaflix_desc: { uk: 'Шукати коментарі на uafix.net', en: 'Search comments on uafix.net', ru: 'Искать комментарии на uafix.net' },
        use_uaserials: { uk: 'UASerials', en: 'UASerials', ru: 'UASerials' },
        use_uaserials_desc: { uk: 'Шукати коментарі на uaserials.com', en: 'Search comments on uaserials.com', ru: 'Искать комментарии на uaserials.com' },
        use_uakino: { uk: 'UaKino', en: 'UaKino', ru: 'UaKino' },
        use_uakino_desc: { uk: 'Шукати коментарі на UaKino через UF', en: 'Search UaKino comments via UF', ru: 'Искать комментарии UaKino через UF' },
        use_kinobaza: { uk: 'KinoBaza', en: 'KinoBaza', ru: 'KinoBaza' },
        use_kinobaza_desc: { uk: 'Шукати коментарі та рецензії на kinobaza.com.ua', en: 'Search comments and reviews on kinobaza.com.ua', ru: 'Искать комментарии и рецензии на kinobaza.com.ua' },

        viewer_width: { uk: 'Ширина вікна', en: 'Viewer width', ru: 'Ширина окна' },
        viewer_font: { uk: 'Розмір шрифту вікна', en: 'Viewer font size', ru: 'Размер шрифта окна' },

        size_small: { uk: 'Малий', en: 'Small', ru: 'Малый' },
        size_medium: { uk: 'Середній', en: 'Medium', ru: 'Средний' },
        size_large: { uk: 'Великий', en: 'Large', ru: 'Большой' },
        size_full: { uk: 'На всю ширину', en: 'Full width', ru: 'Во всю ширину' },
        compact: { uk: 'Компактний', en: 'Compact', ru: 'Компактный' }
    };

    function langCode() {
        var lang = String(Lampa.Storage.get('language', 'uk') || 'uk').toLowerCase();
        if (lang.indexOf('en') === 0) return 'en';
        if (lang.indexOf('ru') === 0) return 'ru';
        return 'uk';
    }

    function t(key) {
        var pack = I18N[key] || {};
        var lang = langCode();
        return pack[lang] || pack.uk || key;
    }

    // Допоміжне читання boolean-налаштувань із Lampa.Storage.
    function getBool(key, def) {
        var value = Lampa.Storage.get(key);
        if (value === undefined || value === null) return !!def;
        return !(value === false || value === 'false' || value === 0 || value === '0');
    }

    function getVal(key, def) {
        var value = Lampa.Storage.get(key);
        return value === undefined || value === null || value === '' ? def : value;
    }

    // Оновлення CSS-змінних відповідно до налаштувань користувача.
    function updateCssVars() {
        try {
            var root = document.documentElement;
            root.style.setProperty('--uac-viewer-font', getVal('uac_viewer_font', '1.25em'));
            root.style.setProperty('--uac-viewer-width', getVal('uac_viewer_width', '720px'));
        } catch (e) {}
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function safeTextToHtml(str) {
        return escapeHtml(str).replace(/\n/g, '<br>');
    }

    function refreshScroll() {
        try {
            var render = activityRender(state.activity);
            var scroll = render.length ? render.find('.scroll').first() : $('.scroll').first();
            if (!scroll.length) return;
            var iScroll = scroll.data('iscroll');
            if (iScroll && iScroll.refresh) iScroll.refresh();
        } catch (e) {}
    }

    // Додає кнопку до навігації, не скидаючи поточний фокус користувача.
    function refreshControllerCollection() {
        try {
            if (!state.active || Viewer.active || !window.Lampa || !Lampa.Controller || !Lampa.Controller.collectionAppend
                || !state.button || !state.button.length) return;
            var active = Lampa.Activity && Lampa.Activity.active();
            if (!active || active.activity !== state.activity || Lampa.Controller.enabled().name !== 'full_start') return;
            var render = activityRender(state.activity);
            if (!render.length || !$.contains(render[0], state.button[0])) return;
            Lampa.Controller.collectionAppend([state.button[0]]);
        } catch (e) {}
    }

    function movieYear(movie) {
        var date = (movie && (movie.release_date || movie.first_air_date) || '').match(/^(\d{4})/);
        return date ? date[1] : '';
    }

    var fetchMemo = {};
    var fetchPending = {};

    // Виклик серверного API Lampac для збору коментарів.
    function fetchAll(movie, done) {
        if (!movie) { done([]); return; }

        var imdb = movie.imdb_id || '';
        var title = movie.title || movie.name || '';
        var original = movie.original_title || movie.original_name || '';
        var year = movieYear(movie) || '';
        var tmdbId = parseInt(movie.id, 10) || 0;
        var mediaType = movie.first_air_date || (!movie.title && movie.name) ? 'tv' : 'movie';
        var sources = [];
        if (getBool('uacom_src_kinowar', true)) sources.push('kinowar');
        if (getBool('uacom_src_tmdb', true)) sources.push('tmdb');
        if (getBool('uacom_src_uaflix', true)) sources.push('uaflix');
        if (getBool('uacom_src_uaserials', true)) sources.push('uaserials');
        if (getBool('uacom_src_uakino', true)) sources.push('uakino');
        if (getBool('uacom_src_kinobaza', true)) sources.push('kinobaza');
        if (!sources.length) { done([]); return; }

        var params = [];
        if (imdb) params.push('imdb_id=' + encodeURIComponent(imdb));
        if (title) params.push('title=' + encodeURIComponent(title));
        if (original && original.toLowerCase() !== title.toLowerCase()) params.push('original_title=' + encodeURIComponent(original));
        if (year) params.push('year=' + encodeURIComponent(year));
        if (tmdbId > 0) { params.push('tmdb_id=' + tmdbId); params.push('media_type=' + mediaType); }
        params.push('sources=' + encodeURIComponent(sources.join(',')));

        var url = backendUrl() + '?' + params.join('&');
        var cacheKey = [imdb, title, original, year, tmdbId, mediaType, sources.join(',')].join('|').toLowerCase();
        var memo = fetchMemo[cacheKey];
        if (memo && memo.expires > Date.now()) { done(memo.list.slice()); return; }
        if (fetchPending[cacheKey]) { fetchPending[cacheKey].push(done); return; }
        fetchPending[cacheKey] = [done];

        function finish(list) {
            list = Array.isArray(list) ? list : [];
            fetchMemo[cacheKey] = { list: list, expires: Date.now() + 60000 };
            var callbacks = fetchPending[cacheKey] || [];
            delete fetchPending[cacheKey];
            callbacks.forEach(function (callback) { try { callback(list.slice()); } catch (e) {} });
        }

        $.ajax({
            url: url,
            method: 'GET',
            timeout: 22000,
            dataType: 'json',
            success: function (list) {
                finish(list);
            },
            error: function () {
                finish([]);
            }
        });
    }

    function activityRender(activity) {
        try {
            if (activity && activity.render) {
                var render = activity.render();
                if (render && render.length) return render;
            }
        } catch (e) {}
        return $();
    }

    // Пошук контейнера кнопок у картці (стандартна тема / Applecation).
    function findButtonHost(activity) {
        var render = activityRender(activity);
        var host;

        if (render.length) {
            host = render.find('.full-start-new__buttons').first();
            if (host.length) return host;

            host = render.find('.buttons--container').first();
            if (host.length) return host;

            host = render.find('.full-start__footer, .full-start__icons').first();
            if (host.length) return host;

            return $();
        }

        if (activity) return $();

        host = $('.full-start-new__buttons').first();
        if (host.length) return host;

        host = $('.buttons--container').first();
        if (host.length) return host;

        return $('.full-start__footer, .full-start__icons').first();
    }

    function notify(text) {
        try {
            if (window.Lampa && Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show(text);
        } catch (e) {}
    }

    function buttonLabel() {
        if (state.loading) return t('status_searching');
        var total = (state.comments || []).length;
        return t('button_comments') + ' (' + total + ')';
    }

    function updateButtonLabel() {
        if (!state.button || !state.button.length) return;
        state.button.find('span').text(buttonLabel());
        state.button.toggleClass('uac-button-disabled', !!state.loading);
    }

    function mountButton() {
        if (state.button && state.button.length && $.contains(document.documentElement, state.button[0])) {
            updateButtonLabel();
            return true;
        }

        var host = findButtonHost(state.activity);
        if (!host || !host.length) return false;

        state.button = $(
            '<div class="full-start__button selector button--uacomments">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
                    '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>' +
                '</svg>' +
                '<span></span>' +
            '</div>'
        );

        state.button.on('hover:enter', function () {
            if (!state.active) return;
            if (state.loading) {
                notify(t('status_searching'));
                return;
            }
            if (!state.comments || !state.comments.length) {
                notify(t('status_not_found'));
                return;
            }
            openViewer(state.comments, 0);
        });

        var options = host.find('.button--options').first();
        if (options.length) options.before(state.button);
        else host.append(state.button);

        updateButtonLabel();
        refreshScroll();
        refreshControllerCollection();
        setTimeout(refreshControllerCollection, 50);
        return true;
    }

    function clearMountTimer() {
        if (state.mountTimer) {
            clearInterval(state.mountTimer);
            state.mountTimer = 0;
        }
    }

    function startMountRetries() {
        clearMountTimer();
        var attempts = 0;
        state.mountTimer = setInterval(function () {
            if (!state.active) {
                clearMountTimer();
                return;
            }

            attempts++;
            if (mountButton()) {
                clearMountTimer();
                return;
            }

            if (attempts > 50) clearMountTimer();
        }, 250);
    }

    function sourceLabel(source, isReview, language) {
        if (source === 'KinoBaza' && isReview) return t('source_kb_review');
        if (source === 'Kinowar' && isReview) return t('source_kinowar_review');
        if (source === 'TMDB' && isReview) return t(language === 'en' ? 'source_tmdb_en' : 'source_tmdb_review');
        return source || t('source_default');
    }

    // Зберігає коментарі та оновлює кнопку у картці.
    function renderComments(list) {
        if (!state.active) return;
        state.comments = Array.isArray(list) ? list : [];
        state.loading = false;

        if (mountButton()) {
            updateButtonLabel();
            refreshControllerCollection();
            setTimeout(refreshControllerCollection, 50);
        } else {
            startMountRetries();
        }
    }

    function closeViewer() {
        if (!Viewer.active) return;
        Viewer.active = false;

        if (Viewer.hideTimer) {
            clearTimeout(Viewer.hideTimer);
            Viewer.hideTimer = 0;
        }

        if (Viewer.root) {
            Viewer.root.removeClass('show');
            var rootToRemove = Viewer.root;
            Viewer.hideTimer = setTimeout(function () {
                rootToRemove.remove();
                Viewer.hideTimer = 0;
            }, 320);
            Viewer.root = null;
        }

        try {
            if (Viewer.prevController) Lampa.Controller.toggle(Viewer.prevController);
        } catch (e) {}
    }

    function drawViewer() {
        if (!Viewer.active || !Viewer.root) return;
        Viewer.list = Viewer.groups[Viewer.tab] || [];
        Viewer.index = Math.max(0, Math.min(Viewer.index, Viewer.list.length - 1));
        var current = Viewer.list[Viewer.index] || {};
        Viewer.root.find('.uac-viewer-title').text(Viewer.list.length ? (current.translatedText ? t('source_tmdb_review') + ' · ' + t('translated') : sourceLabel(current.source, current.isReview, current.language)) : '');
        Viewer.root.find('.uac-viewer-author').text(Viewer.list.length ? (current.author || t('user')) : '');
        Viewer.root.find('.uac-viewer-counter').text((Viewer.list.length ? Viewer.index + 1 : 0) + ' / ' + Viewer.list.length);
        Viewer.root.find('.uac-viewer-text').html(safeTextToHtml(Viewer.list.length ? current.translatedText || current.text || '' : t(Viewer.tab === 'reviews' ? 'no_reviews' : 'status_not_found'))).scrollTop(0);
        Viewer.root.find('.uac-viewer-translate').text(t(current.translating ? 'translating' : 'translate_review')).toggle(!!(current.source === 'TMDB' && current.language === 'en' && current.reviewId && !current.translatedText));
        Viewer.root.find('.uac-tab-comments').text(t('button_comments') + ' (' + Viewer.groups.comments.length + ')').toggleClass('selected', Viewer.tab === 'comments');
        Viewer.root.find('.uac-tab-reviews').text(t('tab_reviews') + ' (' + Viewer.groups.reviews.length + ')').toggleClass('selected', Viewer.tab === 'reviews');
        Viewer.root.find('.uac-viewer-left').toggleClass('active', Viewer.index > 0);
        Viewer.root.find('.uac-viewer-right').toggleClass('active', Viewer.index < Viewer.list.length - 1);
    }

    function selectViewerTab(tab) {
        if (!Viewer.active || (tab !== 'comments' && tab !== 'reviews')) return;
        Viewer.tab = tab;
        Viewer.index = 0;
        drawViewer();
    }

    function focusViewerControl(direction) {
        if (!Viewer.root) return;
        var controls = Viewer.root.find('.uac-viewer-controls .selector:visible');
        var focused = controls.index(controls.filter('.focus').first());
        var next = Math.max(0, Math.min(controls.length - 1, (focused < 0 ? 0 : focused) + direction));
        if (controls[next]) Lampa.Controller.collectionFocus(controls[next], Viewer.root);
    }

    // Мобільні жести: вліво/вправо — наступний/попередній коментар,
    // короткий свайп угору від нижнього краю — закрити перегляд.
    function bindViewerGestures(root) {
        if (!root || !root.length) return;
        var modal = root.find('.uac-viewer-modal')[0];
        if (!modal || !modal.addEventListener) return;

        var startX = 0;
        var startY = 0;
        var startTime = 0;
        var tracking = false;
        var closeCandidate = false;

        function resetGesture() {
            tracking = false;
            closeCandidate = false;
        }

        modal.addEventListener('touchstart', function (event) {
            if (!Viewer.active || !event.touches || event.touches.length !== 1) {
                resetGesture();
                return;
            }

            var touch = event.touches[0];
            var rect = modal.getBoundingClientRect();
            startX = touch.clientX;
            startY = touch.clientY;
            startTime = Date.now();
            tracking = true;
            closeCandidate = startY >= rect.bottom - Math.min(120, rect.height * 0.2);
        }, false);

        modal.addEventListener('touchmove', function (event) {
            if (!tracking || !event.touches || event.touches.length !== 1) return;
            var touch = event.touches[0];
            var dx = touch.clientX - startX;
            var dy = touch.clientY - startY;
            var horizontal = Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.15;
            var closing = closeCandidate && dy < -14 && Math.abs(dy) > Math.abs(dx) * 1.15;

            // Не блокуємо звичайне вертикальне прокручування тексту.
            if ((horizontal || closing) && event.cancelable) event.preventDefault();
        }, false);

        modal.addEventListener('touchend', function (event) {
            if (!tracking || !event.changedTouches || !event.changedTouches.length) {
                resetGesture();
                return;
            }

            var touch = event.changedTouches[0];
            var dx = touch.clientX - startX;
            var dy = touch.clientY - startY;
            var elapsed = Date.now() - startTime;
            var horizontal = Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.2;
            var closing = closeCandidate && dy <= -75 && Math.abs(dy) > Math.abs(dx) * 1.15;
            resetGesture();

            if (elapsed > 900) return;
            if (horizontal) {
                if (dx < 0 && Viewer.index < Viewer.list.length - 1) Viewer.index++;
                else if (dx > 0 && Viewer.index > 0) Viewer.index--;
                else return;
                drawViewer();
            } else if (closing) {
                closeViewer();
            }
        }, false);

        modal.addEventListener('touchcancel', resetGesture, false);
    }

    // Відкриття модального вікна з повним текстом коментаря.
    function openViewer(list, index) {
        closeViewer();

        Viewer.active = true;
        var allItems = list || [];
        Viewer.groups = {
            comments: allItems.filter(function (item) { return !item.isReview; }),
            reviews: allItems.filter(function (item) { return !!item.isReview; })
        };
        Viewer.tab = 'comments';
        Viewer.list = Viewer.groups.comments;
        Viewer.index = 0;
        Viewer.prevController = '';

        try {
            Viewer.prevController = (Lampa.Controller.enabled() || {}).name || '';
        } catch (e) {}

        var isTizen4 = /Tizen[\s\/]*4(?:\.|[\s;)]|$)/i.test((window.navigator && window.navigator.userAgent) || '');
        Viewer.root = $(
            '<div class="uac-viewer-overlay' + (isTizen4 ? ' uac-tizen4' : '') + '">' +
                '<div class="uac-viewer-modal">' +
                    '<div class="uac-viewer-head">' +
                        '<div class="uac-viewer-leftside">' +
                            '<div class="uac-viewer-meta">' +
                                '<div class="uac-viewer-title"></div>' +
                                '<div class="uac-viewer-author"></div>' +
                            '</div>' +
                        '</div>' +
                        '<div class="uac-viewer-rightside">' +
                            '<div class="uac-viewer-counter"></div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="uac-viewer-controls">' +
                        '<div class="uac-viewer-tabs">' +
                            '<div class="uac-viewer-tab uac-tab-comments selector"></div>' +
                            '<div class="uac-viewer-tab uac-tab-reviews selector"></div>' +
                        '</div>' +
                        '<div class="uac-viewer-actions">' +
                            '<div class="uac-viewer-tab uac-viewer-translate selector" style="display:none"></div>' +
                            '<div class="uac-viewer-arrow uac-viewer-left selector">&#9664;</div>' +
                            '<div class="uac-viewer-arrow uac-viewer-right selector">&#9654;</div>' +
                            '<div class="uac-viewer-close selector">&#10005;</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="uac-viewer-text"></div>' +
                    '<div class="uac-viewer-swipe-handle" aria-hidden="true"><span></span></div>' +
                '</div>' +
            '</div>'
        );

        $('body').append(Viewer.root);
        bindViewerGestures(Viewer.root);
        setTimeout(function () {
            if (Viewer.root) Viewer.root.addClass('show');
        }, 10);

        Viewer.root.find('.uac-viewer-close').on('hover:enter', function () {
            closeViewer();
        });
        Viewer.root.find('.uac-tab-comments').on('hover:enter', function () { selectViewerTab('comments'); });
        Viewer.root.find('.uac-tab-reviews').on('hover:enter', function () { selectViewerTab('reviews'); });
        Viewer.root.find('.uac-viewer-translate').on('hover:enter', function () {
            var item = Viewer.list[Viewer.index];
            if (!item || !item.reviewId || item.translating) return;
            item.translating = true;
            var button = Viewer.root.find('.uac-viewer-translate');
            button.text(t('translating'));
            var started = Date.now();
            function finishTranslation(error) {
                item.translating = false;
                if (error) notify(t(error));
                if (Viewer.active && Viewer.list[Viewer.index] === item) drawViewer();
            }
            function pollTranslation() {
                if (Date.now() - started > 160000) return finishTranslation('translation_unavailable');
                $.ajax({ url: backendUrl().replace(/\/fetch$/, '/translate'), method: 'POST', data: { review_id: item.reviewId }, dataType: 'json', timeout: 10000,
                    success: function (response) {
                        if (response && response.status === 'pending') return setTimeout(pollTranslation, 2500);
                        if (response && response.status === 'ok' && response.text) {
                            item.translatedText = response.text;
                            return finishTranslation();
                        }
                        finishTranslation(response && response.status === 'busy' ? 'translation_busy' : 'translation_unavailable');
                    },
                    error: function () { finishTranslation('translation_unavailable'); }
                });
            }
            pollTranslation();
        });
        Viewer.root.find('.uac-viewer-left').on('hover:enter', function () {
            if (Viewer.index > 0) {
                Viewer.index--;
                drawViewer();
            }
        });
        Viewer.root.find('.uac-viewer-right').on('hover:enter', function () {
            if (Viewer.index < Viewer.list.length - 1) {
                Viewer.index++;
                drawViewer();
            }
        });

        try {
            Lampa.Controller.add('uac_viewer', {
                toggle: function () {
                    Lampa.Controller.collectionSet(Viewer.root);
                    Lampa.Controller.collectionFocus(Viewer.root.find('.uac-tab-comments')[0], Viewer.root);
                },
                up: function () {
                    var box = Viewer.root.find('.uac-viewer-text');
                    box.scrollTop(box.scrollTop() - 180);
                },
                down: function () {
                    var box = Viewer.root.find('.uac-viewer-text');
                    box.scrollTop(box.scrollTop() + 180);
                },
                left: function () {
                    focusViewerControl(-1);
                },
                right: function () {
                    focusViewerControl(1);
                },
                back: function () {
                    closeViewer();
                }
            });
            Lampa.Controller.toggle('uac_viewer');
        } catch (e) {}

        drawViewer();
    }

    function stop() {
        state.active = false;
        state.activity = null;
        state.loading = false;
        state.comments = [];
        clearMountTimer();
        closeViewer();

        if (state.button) {
            state.button.remove();
            state.button = null;
        }
    }

    function start(movie, activity) {
        stop();

        state.active = true;
        state.activity = activity || null;
        state.loading = true;
        state.comments = [];
        state.requestId++;
        var reqId = state.requestId;

        startMountRetries();

        fetchAll(movie || {}, function (comments) {
            if (!state.active || reqId !== state.requestId) return;
            renderComments(comments || []);
        });
    }

    // Стилі плагіна: кнопка в картці + Apple-подібне модальне вікно.
    function addStyles() {
        var style = document.createElement('style');
        style.textContent =
            '.button--uacomments svg{width:1.25em;height:1.25em}' +
            '.button--uacomments.uac-button-disabled{opacity:.6}' +

            '@keyframes appleAppear{0%{opacity:0;transform:translateY(60px) scale(.96);filter:blur(10px)}100%{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}' +
            '.uac-viewer-overlay{position:fixed;inset:0;background:transparent;z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(100px);-webkit-backdrop-filter:blur(100px);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .3s ease,visibility .3s ease}' +
            '.uac-viewer-overlay.show{opacity:1;visibility:visible;pointer-events:all}' +
            '.uac-viewer-modal{width:var(--uac-viewer-width,720px);max-width:96vw;height:86vh;max-height:920px;background:rgba(22,30,38,.18);backdrop-filter:blur(24px) saturate(145%);-webkit-backdrop-filter:blur(24px) saturate(145%);border:.5px solid rgba(255,255,255,.10);border-radius:38px;box-shadow:0 14px 36px rgba(0,0,0,.24);display:flex;flex-direction:column;overflow:hidden;animation:appleAppear .9s cubic-bezier(.22,1,.36,1) backwards;will-change:transform,opacity}' +
            '.uac-viewer-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,.008));border-bottom:1px solid rgba(255,255,255,.06)}' +
            '.uac-viewer-leftside{display:flex;align-items:center;gap:12px;min-width:0;flex:1}' +
            '.uac-viewer-rightside{display:flex;align-items:center;gap:10px;flex-shrink:0}' +
            '.uac-viewer-controls{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px;border-bottom:1px solid rgba(255,255,255,.06)}' +
            '.uac-viewer-tabs,.uac-viewer-actions{display:flex;align-items:center;gap:8px}' +
            '.uac-viewer-tab{padding:10px 14px;border-radius:13px;background:rgba(255,255,255,.05);color:rgba(255,255,255,.65);cursor:pointer;white-space:nowrap}' +
            '.uac-viewer-tab.selected{background:rgba(255,255,255,.16);color:#fff}' +
            '.uac-viewer-tab.focus,.uac-viewer-arrow.focus,.uac-viewer-close.focus{outline:2px solid #fff;outline-offset:2px}' +
            '.uac-viewer-arrow{width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08);color:#8c8f9a;cursor:pointer;user-select:none;transition:all .25s cubic-bezier(.4,0,.2,1);border:1px solid rgba(255,255,255,.1)}' +
            '.uac-viewer-arrow.active{color:#fff;border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.12)}' +
            '.uac-viewer-arrow.active:hover{transform:scale(1.04)}' +
            '.uac-viewer-meta{min-width:0;overflow:hidden;flex:1}' +
            '.uac-viewer-title{font-size:.84em;color:#d8deef;opacity:.92}' +
            '.uac-viewer-author{font-size:1.1em;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
            '.uac-viewer-counter{font-weight:700;color:#dbe0eb;opacity:.75;min-width:6ch;text-align:right}' +
            '.uac-viewer-close{width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.10);color:#fff;cursor:pointer;transition:all .3s cubic-bezier(.4,0,.2,1);border:1px solid rgba(255,255,255,.14)}' +
            '.uac-viewer-close:hover{background:rgba(255,255,255,.2);transform:scale(1.02)}' +
            '.uac-viewer-close.focus,.uac-viewer-close:active{transform:scale(.97);background:rgba(255,255,255,.26)}' +
            '.uac-viewer-text{padding:28px 24px;overflow-y:auto;flex:1;min-height:0;font-size:var(--uac-viewer-font,1.25em);line-height:1.62;color:rgba(255,255,255,.95);white-space:normal}' +
            '.uac-viewer-text::-webkit-scrollbar{width:.5em}' +
            '.uac-viewer-text::-webkit-scrollbar-track{background:rgba(255,255,255,.1);border-radius:1em}' +
            '.uac-viewer-text::-webkit-scrollbar-thumb{background:rgba(255,255,255,.3);border-radius:1em}' +
            '.uac-viewer-text::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,.5)}' +
            '.uac-viewer-swipe-handle{display:none;height:24px;flex:0 0 24px;align-items:center;justify-content:center;touch-action:none}' +
            '.uac-viewer-swipe-handle span{display:block;width:44px;height:4px;border-radius:4px;background:rgba(255,255,255,.28)}' +
            '.uac-viewer-overlay.uac-tizen4{top:0;right:0;bottom:0;left:0;background:rgba(0,0,0,.72)}' +
            '.uac-tizen4 .uac-viewer-modal{width:720px;width:var(--uac-viewer-width,720px);background:rgba(22,30,38,.96);animation:none}' +
            '.uac-tizen4 .uac-viewer-tabs> * + *, .uac-tizen4 .uac-viewer-actions> * + *{margin-left:8px}' +
            '@media (max-width:900px){.uac-viewer-overlay{padding:10px}.uac-viewer-modal{height:90vh;border-radius:26px}}' +
            '@media (hover:none) and (pointer:coarse) and (max-width:900px){' +
                '.uac-viewer-overlay{align-items:flex-end;padding:8px;padding-bottom:max(8px,env(safe-area-inset-bottom))}' +
                '.uac-viewer-modal{width:100%;max-width:100%;height:92vh;height:92dvh;border-radius:26px;touch-action:pan-y}' +
                '.uac-viewer-arrow{display:none}' +
                '.uac-viewer-head{padding:14px 16px}' +
                '.uac-viewer-controls{padding:10px 16px;gap:6px}' +
                '.uac-viewer-tab{padding:9px 10px;font-size:.85em}' +
                '.uac-viewer-text{padding:24px 20px}' +
                '.uac-viewer-swipe-handle{display:flex}' +
            '}';
        document.head.appendChild(style);
    }

    // Додавання налаштувань у меню Lampa.
    function addSettings() {
        if (!Lampa.SettingsApi) return;

        var component = 'uacomments_settings';
        Lampa.SettingsApi.addComponent({
            component: component,
            name: t('plugin_name'),
            icon: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
        });

        function addTrigger(name, label, description, def) {
            Lampa.SettingsApi.addParam({
                component: component,
                param: { name: name, type: 'trigger', default: def },
                field: { name: label, description: description }
            });
        }

        function addTitle(name, label) {
            Lampa.SettingsApi.addParam({
                component: component,
                param: { name: name, type: 'title' },
                field: { name: label }
            });
        }

        function addSelect(name, label, values, def) {
            Lampa.SettingsApi.addParam({
                component: component,
                param: { name: name, type: 'select', values: values, default: def },
                field: { name: label, description: '' },
                onChange: function (value) {
                    Lampa.Storage.set(name, value);
                    updateCssVars();
                }
            });
        }

        // Інформаційний блок про плагін.
        Lampa.SettingsApi.addParam({
            component: component,
            param: {
                name: 'uac_about',
                type: 'static'
            },
            field: {
                name: '<div>UA Comments v' + UACOMMENTS_VERSION + ' • BazarNet | LampaUa</div>'
            },
            onRender: function (item) {
                item.css('opacity', '0.7');
                item.find('.settings-param__name').css({
                    'font-size': '1.2em',
                    'margin-bottom': '0.3em'
                });
                item.append('<div style="font-size: 0.9em; padding: 0 1.2em; line-height: 1.4;"><br>' + t('about_description') + '</div>');
            }
        });

        addTitle('uac_title_sources', t('settings_sources'));

        addTrigger('uacom_src_kinowar', t('use_kinowar'), t('use_kinowar_desc'), true);
        addTrigger('uacom_src_tmdb', t('use_tmdb'), t('use_tmdb_desc'), true);
        addTrigger('uacom_src_uaflix', t('use_uaflix'), t('use_uaflix_desc'), true);
        addTrigger('uacom_src_uaserials', t('use_uaserials'), t('use_uaserials_desc'), true);
        addTrigger('uacom_src_uakino', t('use_uakino'), t('use_uakino_desc'), true);
        addTrigger('uacom_src_kinobaza', t('use_kinobaza'), t('use_kinobaza_desc'), true);

        addTitle('uac_title_viewer', t('settings_viewer_style'));

        addSelect('uac_viewer_width', t('viewer_width'), {
            '720px': t('compact'),
            '900px': t('size_medium'),
            '1200px': t('size_large'),
            '95vw': t('size_full')
        }, '720px');

        addSelect('uac_viewer_font', t('viewer_font'), {
            '1.05em': t('size_small'),
            '1.25em': t('size_medium'),
            '1.5em': t('size_large')
        }, '1.25em');
    }

    // Головна ініціалізація плагіна.
    function init() {
        addStyles();
        updateCssVars();
        addSettings();

        Lampa.Listener.follow('full', function (event) {
            // У Lampa подія завершення картки історично називається саме "complite".
            if (event.type === 'complite') {
                start(event.data && event.data.movie, event.object && event.object.activity);
            } else if (event.type === 'destroy' || event.type === 'start') {
                stop();
            }
        });
    }

    if (window.appready) init();
    else {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') init();
        });
    }
})();
