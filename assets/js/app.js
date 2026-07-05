/**
 * PanelPro Admin Dashboard — Core Script
 * Handles sidebar, theme, dropdowns, modals, tabs, toasts, etc.
 */
(function($) {
    'use strict';

    $(document).ready(function() {

        // --- Loading Overlay ---
        setTimeout(function() {
            $('.loading-overlay, #loading-overlay').addClass('hidden');
        }, 400);

        // --- Init all modules ---
        initTheme();
        initSidebar();
        initDropdowns();
        initTabs();
        initAccordions();
        initModals();
        initDrawers();
        initToasts();
        initScrollToTop();
        initFullscreen();
        initPasswordToggle();
        initSidebarSearch();
        initSelectAll();
        initFileUpload();
    });

    // ============================================================
    // THEME (supports both data-theme-toggle and .dark-mode-toggle)
    // ============================================================
    function initTheme() {
        var theme = localStorage.getItem('admin-theme') || localStorage.getItem('darkMode');
        if (theme === 'dark' || theme === 'true') {
            $('html').addClass('dark');
        } else if (theme === 'light' || theme === 'false') {
            $('html').removeClass('dark');
        } else {
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                $('html').addClass('dark');
            }
        }

        $(document).on('click', '[data-theme-toggle], .dark-mode-toggle', function() {
            $('html').toggleClass('dark');
            var isDark = $('html').hasClass('dark');
            localStorage.setItem('admin-theme', isDark ? 'dark' : 'light');
            localStorage.setItem('darkMode', isDark ? 'true' : 'false');
            updateChartsTheme();
        });
    }

    function updateChartsTheme() {
        var isDark = $('html').hasClass('dark');
        if (typeof ApexCharts !== 'undefined' && ApexCharts.chartInstances) {
            $.each(ApexCharts.chartInstances, function(i, chart) {
                try { chart.updateOptions({ theme: { mode: isDark ? 'dark' : 'light' } }); } catch(e) {}
            });
        }
    }

    if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
            if (!localStorage.getItem('admin-theme')) {
                $('html').toggleClass('dark', e.matches);
                updateChartsTheme();
            }
        });
    }

    // ============================================================
    // SIDEBAR (supports both data-sidebar-toggle and .sidebar-toggle)
    // ============================================================
    function initSidebar() {
        // data-sidebar-toggle="collapse" — desktop collapse
        $(document).on('click', '[data-sidebar-toggle="collapse"]', function() {
            $('.sidebar').toggleClass('collapsed');
            localStorage.setItem('sidebar-collapsed', $('.sidebar').hasClass('collapsed'));
        });

        // data-sidebar-toggle="mobile" — mobile toggle
        $(document).on('click', '[data-sidebar-toggle="mobile"]', function() {
            $('.sidebar').toggleClass('open');
            toggleSidebarOverlay();
        });

        // .sidebar-toggle — generic toggle (used by some pages)
        $(document).on('click', '.sidebar-toggle', function() {
            if ($(window).width() <= 1024) {
                $('.sidebar').toggleClass('open');
                toggleSidebarOverlay();
            } else {
                $('.sidebar').toggleClass('collapsed');
                localStorage.setItem('sidebar-collapsed', $('.sidebar').hasClass('collapsed'));
            }
        });

        // Mobile sidebar overlay
        $(document).on('click', '.sidebar-overlay', function() {
            $('.sidebar').removeClass('open');
            $(this).remove();
        });

        // Close mobile sidebar when clicking a link (non-has-sub)
        $(document).on('click', '.sidebar-nav .nav-item:not(.has-sub)', function() {
            if ($(window).width() <= 1024) {
                $('.sidebar').removeClass('open');
                $('.sidebar-overlay').remove();
            }
        });

        // Restore collapsed state on desktop
        if (localStorage.getItem('sidebar-collapsed') === 'true' && $(window).width() > 1024) {
            $('.sidebar').addClass('collapsed');
        }

        // ---- Multi-level navigation ----
        $(document).on('click', '.nav-item.has-sub, .has-sub > .nav-item', function(e) {
            e.preventDefault();
            var $this = $(this).hasClass('has-sub') ? $(this) : $(this).closest('.has-sub');
            var subNav = $this.next('.sub-nav');

            if (subNav.length === 0) {
                // fallback: if .has-sub is on a <div> containing .nav-item and .sub-nav
                subNav = $this.find('.sub-nav').first();
                if (subNav.length) {
                    $this.toggleClass('active');
                    subNav.toggleClass('open');
                    $this.find('.nav-arrow, .nav-item .nav-arrow').toggleClass('open');
                    return;
                }
            }

            // Close siblings on same level (not inside sub-nav)
            if (!$this.parent().hasClass('sub-nav')) {
                $this.closest('.sidebar-nav').find('.has-sub').not($this).each(function() {
                    $(this).removeClass('active');
                    $(this).next('.sub-nav').removeClass('open');
                    $(this).find('.nav-arrow').removeClass('open');
                });
            }

            $this.toggleClass('active');
            subNav.toggleClass('open');
            $this.find('.nav-arrow').toggleClass('open');
        });

        // Window resize
        $(window).on('resize', function() {
            if ($(window).width() > 1024) {
                $('.sidebar').removeClass('open');
                $('.sidebar-overlay').remove();
            }
        });
    }

    function toggleSidebarOverlay() {
        if ($('.sidebar-overlay').length) {
            $('.sidebar-overlay').remove();
        } else if ($('.sidebar').hasClass('open')) {
            $('<div class="sidebar-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:49"></div>').appendTo('body').on('click', function() {
                $('.sidebar').removeClass('open');
                $(this).remove();
            });
        }
    }

    // ============================================================
    // SIDEBAR SEARCH
    // ============================================================
    function initSidebarSearch() {
        $(document).on('input', '#sidebarSearch', function() {
            var q = $(this).val().toLowerCase().trim();
            if (!q) {
                $('.sidebar-nav .nav-item, .sidebar-nav .nav-label').show();
                $('.sub-nav').removeClass('open');
                return;
            }
            $('.sidebar-nav .nav-item').each(function() {
                var match = $(this).find('.nav-text').text().toLowerCase().indexOf(q) > -1;
                $(this).toggle(match);
                if (match) {
                    $(this).closest('.sub-nav').addClass('open');
                    $(this).closest('.sub-nav').prev('.has-sub').addClass('active');
                }
            });
            $('.sidebar-nav .nav-label').hide();
        });
    }

    // ============================================================
    // DROPDOWNS (supports both data-dropdown and .dropdown > .dropdown-btn)
    // ============================================================
    function initDropdowns() {
        // data-dropdown="#id" approach
        $(document).on('click', '[data-dropdown]', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var target = $(this).data('dropdown');
            var $dd = $(target);
            $('.dropdown-menu').not($dd).removeClass('open show');
            $dd.toggleClass('open show');
        });

        // .dropdown > .dropdown-btn approach (legacy)
        $(document).on('click', '.dropdown-btn', function(e) {
            e.stopPropagation();
            var $menu = $(this).siblings('.dropdown-menu');
            $('.dropdown-menu').not($menu).removeClass('open show');
            $menu.toggleClass('open show');
        });

        $(document).on('click', function(e) {
            if (!$(e.target).closest('.dropdown-menu, [data-dropdown], .dropdown-btn, .dropdown').length) {
                $('.dropdown-menu').removeClass('open show');
            }
        });

        $(document).on('click', '.dropdown-menu', function(e) {
            e.stopPropagation();
        });
    }

    // ============================================================
    // TABS
    // ============================================================
    function initTabs() {
        $(document).on('click', '.tab-item, .tabs .tab', function() {
            var $this = $(this);
            var target = $this.data('tab');
            var $wrapper = $this.closest('.tabs-wrapper, .card, [class*="tab"]');
            if (!$wrapper.length) $wrapper = $this.closest('body');

            $this.addClass('active').siblings().removeClass('active');

            if (target) {
                $wrapper.find('.tab-content').removeClass('active show').addClass('hidden');
                $wrapper.find('[data-tab="' + target + '"], #' + target).addClass('active show').removeClass('hidden');
            }
        });
    }

    // ============================================================
    // ACCORDIONS
    // ============================================================
    function initAccordions() {
        $(document).on('click', '.accordion-header', function() {
            var $body = $(this).next('.accordion-body');
            var multiple = $(this).closest('.accordion').data('accordion-multiple');
            if (!multiple) {
                $(this).closest('.accordion-item').siblings().find('.accordion-body').removeClass('open');
            }
            $body.toggleClass('open');
        });
    }

    // ============================================================
    // MODALS (supports both data-modal="#id" and .close-modal)
    // ============================================================
    function initModals() {
        $(document).on('click', '[data-modal]', function() {
            var target = $(this).data('modal');
            $(target).addClass('open show');
            $('body').css('overflow', 'hidden');
        });

        $(document).on('click', '.modal-overlay', function(e) {
            if ($(e.target).is('.modal-overlay')) {
                $(this).removeClass('open show');
                $('body').css('overflow', '');
            }
        });

        $(document).on('click', '.close-modal, [data-modal-close]', function() {
            $(this).closest('.modal-overlay').removeClass('open show');
            $('body').css('overflow', '');
        });

        $(document).on('keydown', function(e) {
            if (e.key === 'Escape') {
                $('.modal-overlay.open, .modal-overlay.show').removeClass('open show');
                $('body').css('overflow', '');
            }
        });
    }

    // ============================================================
    // DRAWERS
    // ============================================================
    function initDrawers() {
        $(document).on('click', '[data-drawer]', function() {
            var target = $(this).data('drawer');
            $(target).addClass('open');
            $('.drawer-overlay').addClass('open');
            $('body').css('overflow', 'hidden');
        });

        $(document).on('click', '.drawer-overlay, [data-drawer-close]', function() {
            $('.drawer').removeClass('open');
            $('.drawer-overlay').removeClass('open');
            $('body').css('overflow', '');
        });
    }

    // ============================================================
    // TOASTS (supports both data-toast and window.showToast)
    // ============================================================
    function initToasts() {
        if (!$('.toast-container').length) {
            $('<div class="toast-container"></div>').appendTo('body');
        }

        $(document).on('click', '[data-toast]', function() {
            var type = $(this).data('toast');
            var title = $(this).data('toast-title') || 'Notification';
            var desc = $(this).data('toast-desc') || '';
            showToast(type, title, desc);
        });

        $(document).on('click', '.toast .toast-close', function() {
            var $t = $(this).closest('.toast').addClass('removing');
            setTimeout(function() { $t.remove(); }, 300);
        });
    }

    window.showToast = function(type, title, desc) {
        if (typeof title === 'string' && !desc) {
            // Simple mode: showToast('message', 'success')
            desc = '';
            if (typeof type === 'string' && ['success','error','warning','info'].indexOf(title) >= 0) {
                desc = title;
                showToast('info', type, title);
                return;
            }
        }

        var icons = {
            success: '<svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>',
            error: '<svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>',
            warning: '<svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>',
            info: '<svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg>'
        };
        var colors = { success: '#10b981', error: '#ef4444', warning: '#f59e0b', info: '#6366f1' };

        var $toast = $([
            '<div class="toast" style="border-left:4px solid ' + (colors[type] || colors.info) + '">',
                '<div style="color:' + (colors[type] || colors.info) + '">' + (icons[type] || icons.info) + '</div>',
                '<div class="toast-content">',
                    '<div class="toast-title">' + title + '</div>',
                    desc ? '<div class="toast-desc">' + desc + '</div>' : '',
                '</div>',
                '<button class="toast-close">&times;</button>',
            '</div>'
        ].join(''));

        $('.toast-container').append($toast);
        setTimeout(function() {
            $toast.addClass('removing');
            setTimeout(function() { $toast.remove(); }, 300);
        }, 5000);
    };

    // ============================================================
    // SCROLL TO TOP
    // ============================================================
    function initScrollToTop() {
        var $btn = $('.scroll-to-top, #scroll-top');
        if (!$btn.length) {
            $btn = $('<button class="scroll-to-top" aria-label="Scroll to top"><svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clip-rule="evenodd"/></svg></button>').appendTo('body');
        }
        $(window).on('scroll', function() {
            $btn.toggleClass('visible', $(this).scrollTop() > 300);
        });
        $(document).on('click', '.scroll-to-top, #scroll-top', function() {
            $('html, body').animate({ scrollTop: 0 }, 400);
        });
    }

    // ============================================================
    // FULLSCREEN
    // ============================================================
    function initFullscreen() {
        $(document).on('click', '[data-fullscreen]', function() {
            if (!document.fullscreenElement) {
                (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen) && document.documentElement.requestFullscreen();
            } else {
                (document.exitFullscreen || document.webkitExitFullscreen) && document.exitFullscreen();
            }
        });
    }

    // ============================================================
    // PASSWORD TOGGLE
    // ============================================================
    function initPasswordToggle() {
        $(document).on('click', '[data-password-toggle]', function() {
            var $input = $(this).closest('.password-field, .input-group').find('input');
            if (!$input.length) $input = $(this).siblings('input');
            var type = $input.attr('type') === 'password' ? 'text' : 'password';
            $input.attr('type', type);
            $(this).find('svg, i').toggleClass('hidden');
        });
    }

    // ============================================================
    // SELECT ALL
    // ============================================================
    function initSelectAll() {
        $(document).on('change', '[data-select-all], .select-all', function() {
            var checked = $(this).is(':checked');
            var targets = $(this).data('select-all');
            if (targets) $(targets).prop('checked', checked);
            else $(this).closest('.check-group, table').find('input[type="checkbox"]').prop('checked', checked);
        });
    }

    // ============================================================
    // FILE UPLOAD PREVIEW
    // ============================================================
    function initFileUpload() {
        $(document).on('change', '[data-file-preview], .photo-upload input[type="file"]', function(e) {
            var $preview = $($(this).data('file-preview'));
            if (!$preview.length) $preview = $(this).closest('.photo-upload').find('img');
            var file = e.target.files[0];
            if (file) {
                var reader = new FileReader();
                reader.onload = function(e) {
                    if ($preview.is('img')) {
                        $preview.attr('src', e.target.result);
                    } else {
                        $preview.html([
                            '<div class="file-preview">',
                                '<div class="file-icon"><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"/></svg></div>',
                                '<div class="file-info"><div class="file-name">' + file.name + '</div><div class="file-size">' + formatSize(file.size) + '</div></div>',
                                '<button type="button" class="file-remove">&times;</button>',
                            '</div>'
                        ].join(''));
                    }
                };
                reader.readAsDataURL(file);
            }
        });
        $(document).on('click', '.file-remove', function() { $(this).closest('.file-preview').remove(); });
    }

    function formatSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    }

})(jQuery);
