    document.addEventListener('DOMContentLoaded', () => {
      const mainImage = document.querySelector('.product-main-image img');
      const thumbnails = document.querySelectorAll('.product-thumbnails img');

      if (!mainImage || thumbnails.length === 0) return;

      const changeMainImage = (thumb) => {
        const newSrc = thumb.src;
        const newAlt = thumb.alt;


        setTimeout(() => {
          mainImage.src = newSrc;
          mainImage.alt = newAlt;
        }, 200);

        thumbnails.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      };

      thumbnails.forEach(thumb => {
        thumb.addEventListener('click', () => changeMainImage(thumb));
      });

      if (!document.querySelector('.product-thumbnails img.active')) {
        thumbnails[0].classList.add('active');
      }
    });