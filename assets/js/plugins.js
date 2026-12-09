document.addEventListener('DOMContentLoaded', () => {
  // 0. Перемикання світлої та темної теми (із збереженням у localStorage)
  const themeToggleBtn = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const htmlElement = document.documentElement;

  if (localStorage.getItem('luxrent-theme') === 'light') {
    htmlElement.classList.add('light-theme');
    if (themeIcon) themeIcon.classList.replace('fa-sun', 'fa-moon');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isLight = htmlElement.classList.toggle('light-theme');
      localStorage.setItem('luxrent-theme', isLight ? 'light' : 'dark');

      if (themeIcon) {
        themeIcon.classList.toggle('fa-sun', !isLight);
        themeIcon.classList.toggle('fa-moon', isLight);
      }
    });
  }
  // 1. Ініціалізація Typed.js у головній Hero-секції
  if (document.getElementById('typed-text')) {
    new Typed('#typed-text', {
      strings: [
        'Ferrari F8 Tributo та Lamborghini Huracán у Львові.',
        'Подача суперкара за 30 хвилин без прихованих платежів.',
        'Ідеальний вибір для драйву, фотосесій та VIP-подій.'
      ],
      typeSpeed: 45,
      backSpeed: 25,
      backDelay: 2000,
      loop: true
    });
  }

  // 2. Ініціалізація Fancybox v5 для галереї автопарку
  Fancybox.bind("[data-fancybox='lux-gallery']", {
    Carousel: {
      Transition: 'fade'
    },
    Images: {
      Panzoom: {
        maxScale: 3
      }
    }
  });

  // 3. Ініціалізація Swiper.js v11 для слайдера відгуків
  new Swiper('.reviews-swiper', {
    loop: true,
    spaceBetween: 24,
    autoplay: {
      delay: 3500,
      disableOnInteraction: false,
      pauseOnMouseEnter: true
    },
    pagination: {
      el: '.swiper-pagination',
      clickable: true
    },
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev'
    },
    breakpoints: {
      320: { slidesPerView: 1 },
      768: { slidesPerView: 2 },
      1024: { slidesPerView: 3 }
    }
  });
});