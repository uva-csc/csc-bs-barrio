/*jshint esversion: 6 */
/**
 * @file
 * Global utilities.
 *
 */

(function($, Drupal) {

  'use strict';

  // Behaviors for Admin screens
  Drupal.behaviors.csc_bs_sass_admin = {
    attach: function(context, settings) {
      $(document).ready(() => {
        // Move node edit links etc. up to top admin nav bar. "Tabs" Block must be in a footer or somewhere on the page.
        if ($('#toolbar-bar').length > 0 && $('#node-admin-links').length > 0) {
          $('#node-admin-links').appendTo('#toolbar-bar');
        }
      });

    }
  };

  // Accordion Behaviors
  Drupal.behaviors.csc_bs_sass_accordion_scroll = {
    attach: function(context, settings) {
      if (!window?.csc) { window.csc = {}; }
      $(document).ready(() => {
        $('div.icon.show-search').hover(function(e) {
          $('#search-block-form').addClass('show');
        });
      });

      // Accordion Scroll Fix (show open item)
      // Prevent reattachment
      if ($(context).hasClass('accordion-scroll-fix-processed')) {
        return;
      }
      $(context).addClass('accordion-scroll-fix-processed');

      const container = document.querySelector('.ckeditor-accordion-container');
      if (!container) return;

      container.addEventListener('click', function (e) {
        const header = e.target.closest('dt');
        if (!header) return;

        setTimeout(() => {
          const activePanel = container.querySelector('dd.active');
          if (activePanel) {
            const relatedHeader = activePanel.previousElementSibling;
            if (relatedHeader && relatedHeader.tagName.toLowerCase() === 'dt') {
              const yOffset = -80; // adjust this based on your sticky header height
              const y = relatedHeader.getBoundingClientRect().top + window.scrollY + yOffset;
              window.scrollTo({ top: y, behavior: 'smooth' });
            }
          }
        }, 300);
      });
      // End of Accordion Scroll fix
    }
  }; // end of accordion_scroll fix

  Drupal.behaviors.csc_bs_sass_media_listeners = {
    attach: function (context, settings) {
      $(document).ready(() => {
        // Video Loop
        once('video-loop', '.video-loop', context).forEach((wrapper) => {
          const video = wrapper.querySelector('video');
          const button = wrapper.querySelector('.video-sound');
          if (!video || !button) return;

          const update = () => {
            button.setAttribute('aria-pressed', String(!video.muted));
            // button.textContent = video.muted ? 'Unmute video' : 'Mute video';
            button.innerHTML = video.muted ?
              '<i class="bi bi-volume-up-fill" aria-hidden="true"></i>' :
              '<i class="bi bi-volume-mute-fill" aria-hidden="true"></i>';
          };

          button.addEventListener('click', () => {
            video.muted = !video.muted;
            update();
          });

          update();
        });
      });
    }
  }; // end of media listeners

  // Make slideshow of featured events on the home page
  (function ($, Drupal, once) {
    // Make slideshow of featured events on the home page
    Drupal.behaviors.csc_featured_event_slideshow = {
      attach: function(context, settings) {
        const wrapper = once('csc-featured-event-slideshow', '.view-homepage-events.featured-event', context);
        if (!wrapper.length) return;
        const el = wrapper[0];

        const rows = el.querySelectorAll('.views-row');
        if (!rows.length) return;

        function setRow(rind) {
          rows[rind].classList.add('active');
          rows[rind].closest('.view-content').style.minHeight =
            rows[rind].scrollHeight + 10 + 'px';
        }

        if (rows.length === 1) {
          setRow(0);
          el.querySelector('.slideshow-controls').classList.add('d-none');
          return;
        }

        let current = Math.floor(Math.random() * rows.length);
        setRow(current);

        window.csc.pause_home_events = false;
        // set play and pause buttons
        const pauseBtn = el.querySelector('.slideshow-pause');
        const playBtn = el.querySelector('.slideshow-play');

        function pause(e) {
          // console.log("pausing");
          window.csc.pause_home_events = true;
          pauseBtn.classList.add('active');
          playBtn.classList.remove('active');
        }

        function play(e) {
          // console.log("playing");
          window.csc.pause_home_events = false;
          pauseBtn.classList.remove('active');
          playBtn.classList.add('active');
        }

        once('slideshow-pause-btn', pauseBtn).forEach(btn => btn.addEventListener('click', pause));
        once('slideshow-play-btn', playBtn).forEach(btn => btn.addEventListener('click', play));

        setInterval(() => {
          if (window.csc.pause_home_events !== true) {
            rows[current].classList.remove('active');
            current = (current + 1) % rows.length;
            setRow(current);
          }
        }, 8000);
      }
    };
  }(jQuery, Drupal, once));
  // End of csc_featured_event_slideshow behavior
  Drupal.behaviors.csc_bs_sass_other = {
    attach: function(context, settings) {
      $(document).ready(() => {
        // Initialize animate on scroll.
        if (AOS?.init) {
          AOS.init({
            duration: 1200,
            disable: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          });
        }

        // Search box expanding
        const els = once('.search-container', '.search-button', context);
        els.forEach(function (el) {
          const $btn = $(el);
          const $container = $btn.parents('.search-container');
          const $input = $container.find('.search-input');
          const socialdiv = $('.csc-social-header');

          function openSearch() {
            $input.addClass('active');
            $btn.attr('aria-expanded', 'true');
            $btn.attr('aria-label', 'Close search');
            $btn.find('.visually-hidden').text('Close search');
            const screenwidth = $(window).width();
            setTimeout(() => {
              $input.trigger('focus');
            }, 300);
            if (screenwidth < 1400) {
              socialdiv.removeClass('d-xl-block');
            }
          }

          function closeSearch(returnFocus) {
            $input.removeClass('active');
            $btn.attr('aria-expanded', 'false');
            $btn.attr('aria-label', 'Open search');
            $btn.find('.visually-hidden').text('Open search');
            setTimeout(() => {
              socialdiv.addClass('d-xl-block');
            }, 500);
            if (returnFocus) {
              $btn.trigger('focus');
            }
          }

          $btn.on('click', function (e) {
            e.preventDefault();
            if ($input.hasClass('active')) {
              closeSearch(false);
            } else {
              openSearch();
            }
            return false;
          });

          // Allow Escape to close and return focus to the toggle button
          $input.on('keydown', function (e) {
            if (e.key === 'Escape' || e.keyCode === 27) {
              closeSearch(true);
            }
          });
        });

        // Menu links can't be set to target=_blank, only link=_blank, so converting classes 'new-window' to target=_blank
        $('.new-window a, a.new-window').attr('target', '_blank');

        // Scroll to top links (a.scrolltop)
        const aels = once('body', 'a.scrolltop', context);
        aels.forEach(function (ael) {
          $(ael).on('click', function(e) {
            e.preventDefault();
            window.scrollTo(0,0);
            return false;
          });
        }); // End of scroll to top links


        // Calendar Time Titles
        // Adds a title attribute with the event title to the time element in a calendar entry so hover over works for it as well
        const ctels = once('.js-drupal-fullcalendar', '.fc-time[data-start]', context);
        ctels.forEach(function (ctel) {
          if (ctel?.nextSibling) {
            const nsatt = ctel.nextSibling.getAttribute('title');
            if (nsatt && nsatt?.length > 0) {
              ctel.setAttribute('title', nsatt);
            }
          }
        }); // End of Calendar Time Titles

        // Social media link fix
        const smlinks = once('fixSocialLinks', 'ul.social-media-links--platforms a', context);
        // console.log("smlinks", smlinks);
        setTimeout(() => {
          smlinks.forEach(function (ael) {
            ael.setAttribute('tabindex', '0');
          });
        }, 500);

        // People page default to staff
        if (
          window.location.pathname === '/people' &&
          window.location.search === ''
        ) {
          window.location.replace('/people?f%5B0%5D=roles%3Astaff');
        }
      }); // End of Document Ready
    }
  };  // End of csc_bs_sass_other behavior

  Drupal.behaviors.csc_bs_sass_social_media = {
    attach: function(context, settings) {
      $(document).ready(() => {
        const checkIG = () => {
          const igbq = $('div.instagram-feed blockquote.instagram-media');
          if (igbq?.length > 0) {
            igbq.addClass('failed').attr('title', 'Screenshot of CSC’s Instagram feed').click((e) => {
              window.open('https://www.instagram.com/uvacsc/', '_blank').focus();
            });
          }
        };
        setTimeout(checkIG, 1500);

        const checkFB = () => {
          const fbpg = $('div.fb-page blockquote.fb-xfbml-parse-ignore');
          // console.log(fbpg);
          if (fbpg?.length > 0) {
            $('div.fb-page').addClass('failed').attr('title', 'Screenshot of CSC’s Facebook feed').click((e) => {
              window.open('https://www.facebook.com/UVACSC/', '_blank').focus();
            });
          }
        }
        setTimeout(checkFB, 3000);
      }); // End of document ready
    }
  } // End of csc_bs_sass_social_media behavior

  // Fixes drop down menu items not getting highlighted when on their page
  Drupal.behaviors.csc_bs_sass_menu_highlight = {
    attach: function(context, settings) {
      // fix give menu link so it opens in new window
      $('a.nav-link-https--wwwgivecampuscom-campaigns-19165-donations-new').attr('target', '_blank');
      // Fix menu highlighting (greyed out) for specific links that aren't working
      const paths = [
        {
          path: '/research/salon',
          selectors: 'nav-link--research-salon'
        },
        {
          path: '/contact-us',
          selectors: 'nav-link--csc-contact-info'
        },
        {
          path: '/research',
          selectors: 'nav-link--research'
        },
        {
          path: '/events',
          selectors: 'nav-link--events',
          hashes: [
            {
              hash: '#dropins',
              selectors: 'nav-link--eventsdropins',
            },
            {
              hash: '#special-events',
              selectors: 'nav-link--eventsspecial-events',
            }
          ]
        },
        {
          path: '/students/opportunities',
          hashes: [
            {
              hash: '#ccsa',
              selectors: 'nav-link--students-opportunitiesccsa',
            },
          ]
        },
      ];
      $(document).ready(() => {
        const loc = window.location.pathname;
        const myhash = window.location.hash;
        paths.forEach((data, index) => {
          if (data.path === loc) {
            if (myhash?.length > 0) {
              data.hashes.forEach((hdata, hindex) => {
                if (hdata.hash === myhash) {
                  $('.nav-item li.dropdown-item a.active').removeClass('active');
                  $(`.nav-item li.dropdown-item`).has(`a.${hdata.selectors}`).addClass('active');
                }
              });
            }
            $(`.nav-item li.dropdown-item`).has(`a.${data.selectors}`).addClass('active');
          }
        }); // end of paths.forEach

        $(window).on('hashchange', function () {
          const loc = window.location.pathname;
          const myhash = window.location.hash;
          paths.forEach((data, index) => {
            if (data.path === loc) {
              data.hashes.forEach((hdata, hindex) => {
                if (hdata.hash === myhash) {
                  $('.nav-item li.dropdown-item a.is-active').removeClass('is-active');
                  $('.nav-item li.dropdown-item.active').removeClass('active');
                  $(`.nav-item li.dropdown-item`).has(`a.${hdata.selectors}`).addClass('active');
                }
              });
              $(`.nav-item li.dropdown-item`).has(`a.${data.selectors}`).addClass('active');
            }
          });
        }); // End of on hash change
      }); // End of document ready
    } // End of attach
  } // End of csc_bs_sass_menu_highlight behavior

  Drupal.behaviors.csc_bs_sass_calendar = {
    attach: function(context, settings) {
      $(document).ready(() => {
        $('div#today-link a').click((e) => {
          e.preventDefault();
          $('td.is-today').get(0).scrollIntoView();
          return false;
        })
      });

      // Month calendar: scroll to today on load, and show a compact bar
      // (previous month, title and month with back to top, next month) once the full header is gone.
      once('csc-calendar-bar', '.csc-calendar-view.view-display-id-page-month', context).forEach((view) => {
        const pager = view.querySelector('ul.calendar-view-pager');
        if (!pager) {
          return;
        }
        const prev = pager.querySelector('.pager__previous a');
        const next = pager.querySelector('.pager__next a');
        const month = pager.parentElement.querySelector('h2.visually-hidden');

        // Built from the pager's own links so the two always agree.
        const bar = document.createElement('div');
        bar.className = 'csc-calendar-bar';
        bar.innerHTML =
          '<div class="csc-calendar-bar__inner">' +
            '<a class="csc-calendar-bar__prev" rel="prev"><span aria-hidden="true">&larr;</span> <span class="csc-calendar-bar__label"></span></a>' +
            '<div class="csc-calendar-bar__center">' +
              '<span class="csc-calendar-bar__title">CSC Events</span>' +
              '<span class="csc-calendar-bar__month"></span>' +
              '<a class="csc-calendar-bar__top" href="#">Back to top</a>' +
            '</div>' +
            '<a class="csc-calendar-bar__next" rel="next"><span class="csc-calendar-bar__label"></span> <span aria-hidden="true">&rarr;</span></a>' +
          '</div>';
        const monthText = month ? month.textContent.trim() : '';
        bar.querySelector('.csc-calendar-bar__month').textContent = monthText;
        const shownYear = (monthText.match(/\d{4}/) || [''])[0];

        // Name the neighbouring month from the pager link's timestamp. Month
        // starts are midnight site time, so format in the site's timezone.
        const monthName = (href) => {
          const ts = parseInt(new URL(href).searchParams.get('calendar_timestamp'), 10);
          if (!ts) {
            return '';
          }
          const opts = { timeZone: 'America/New_York' };
          const name = new Date(ts * 1000).toLocaleString('en-US', { ...opts, month: 'long' });
          const year = new Date(ts * 1000).toLocaleString('en-US', { ...opts, year: 'numeric' });
          return year === shownYear ? name : name + ' ' + year;
        };
        ['prev', 'next'].forEach((dir) => {
          const src = dir === 'prev' ? prev : next;
          const link = bar.querySelector('.csc-calendar-bar__' + dir);
          if (src) {
            link.href = src.href;
            const name = monthName(src.href);
            link.querySelector('.csc-calendar-bar__label').textContent = name;
            link.setAttribute('aria-label', (dir === 'prev' ? 'Previous month' : 'Next month') + (name ? ': ' + name : ''));
          } else {
            link.style.visibility = 'hidden';
          }
        });
        bar.querySelector('.csc-calendar-bar__top').addEventListener('click', (e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        document.body.appendChild(bar);

        // Show the bar once the heading and pager have scrolled off the top.
        new IntersectionObserver((entries) => {
          const entry = entries[0];
          bar.classList.toggle('is-visible', !entry.isIntersecting && entry.boundingClientRect.bottom < 0);
        }).observe(pager);

        // Open on today when viewing the current month, unless the browser
        // restored a scroll position or the URL points somewhere specific.
        const today = view.querySelector('td.is-today');
        if (today && window.scrollY === 0 && !window.location.hash) {
          today.scrollIntoView({ block: 'start' });
        }
      });
    }
  } // End of Calendar

  // Event teasers: fade out a custom date that is cut off by the card's max-height.
  // The CSS (.custom-date in csc-content-types.scss) does the clipping; this only
  // adds .is-clipped when the text really overflows, so short dates are never faded.
  function cscMarkClippedDates() {
    document.querySelectorAll('.node--view-mode-teaser .custom-date').forEach((el) => {
      el.classList.toggle('is-clipped', el.scrollHeight > el.clientHeight + 1);
    });
  }
  Drupal.behaviors.csc_bs_sass_teaser_date_clip = {
    attach: function (context) {
      cscMarkClippedDates();
      once('csc-teaser-date-clip', 'body', context).forEach(() => {
        let timer;
        window.addEventListener('load', cscMarkClippedDates);
        window.addEventListener('resize', () => {
          clearTimeout(timer);
          timer = setTimeout(cscMarkClippedDates, 150);
        });
      });
    }
  };

})(jQuery, Drupal);
