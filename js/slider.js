
document.addEventListener('DOMContentLoaded', () => {
  const sliders = document.querySelectorAll('.slider');

  sliders.forEach(slider => {
    const track = slider.querySelector('.slider-track');
    const prevBtn = slider.querySelector('.slider-arrow.prev');
    const nextBtn = slider.querySelector('.slider-arrow.next');
    const cards = slider.querySelectorAll('.product-card');

    if (!track || cards.length < 4) return;

    let currentIndex = 0;
    let isTransitioning = false;
    const originalCount = cards.length;

    // фиксированная ширина карточки
    const gap = 30;
    const cardWidth = cards[0].offsetWidth + gap;

    // Дублируем исходные карточки
    cards.forEach(card => track.appendChild(card.cloneNode(true)));

    const updateSlider = (instant = false) => {
      track.style.transition = instant
        ? 'none'
        : 'transform 0.35s cubic-bezier(0.25, 0.1, 0.25, 1)';

      track.style.transform = `translateX(${-currentIndex * cardWidth}px)`;

      if (!instant) {
        isTransitioning = true;
      }
    };

    track.addEventListener('transitionend', (e) => {
      if (e.propertyName !== 'transform') return;

      isTransitioning = false;

      if (currentIndex >= originalCount) {
        currentIndex = 0;
        updateSlider(true);
      } else if (currentIndex < 0) {
        currentIndex = originalCount - 1;
        updateSlider(true);
      }
    });

    nextBtn.addEventListener('click', () => {
      if (isTransitioning) return;
      currentIndex++;
      updateSlider();
    });

    prevBtn.addEventListener('click', () => {
      if (isTransitioning) return;

      if (currentIndex === 0) {
        currentIndex = originalCount;
        updateSlider(true);

        requestAnimationFrame(() => {
          currentIndex = originalCount - 1;
          updateSlider();
        });
      } else {
        currentIndex--;
        updateSlider();
      }
    });

    updateSlider(true);
  });
});
