
document.addEventListener("DOMContentLoaded", () => {

  
  document.querySelectorAll('.btn-cart').forEach(addBtn => {
    const container = addBtn.closest('.product-content') || addBtn.closest('.product') || document;

    // селекторы полей
    const priceEl = container.querySelector('.product-price span');
    const headerEl = document.querySelector('h1.product-header') || container.querySelector('h1.product-header');
    const mainImg = container.querySelector('.product-main-image img');
    const commentEl = container.querySelector('textarea[name="comment"]');

    // элементы ошибок (в HTML должны быть span.error-msg.err-*)
    const errFilling = container.querySelector('.error-msg.err-filling');
    const errWeight = container.querySelector('.error-msg.err-weight');
    const errQuantity = container.querySelector('.error-msg.err-quantity');
    const errFlavor = container.querySelector('.error-msg.err-flavor');

    // дамп-таблицы меток
    const FILLING_LABELS = {
      chocolate_cherry: "Шоколад-вишня",
      pistachio_raspberry: "Малина-фисташка",
      red_velvet: "Красный бархат"
    };
    const FLAVOR_LABELS = {
      blackcurrant: "чёрная смородина",
      cherry: "вишня",
      apple: "яблоко",
      blackberry: "ежевика",
      strawberry: "клубника"
    };

    // запрет ввода не-цифр в поле веса (если есть)
    const weightInput = container.querySelector('input[name="weight"]');
    if (weightInput) {
      weightInput.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        e.target.value = e.target.value.replace(/\D+/g, '');
        try { e.target.setSelectionRange(pos, pos); } catch (err) {}
      });
    }

    // helper: парсим цену текстовую в число
    function parsePriceNumber(el) {
      if (!el) return 0;
      const raw = (el.textContent || el.innerText || '').trim();
      const match = raw.replace(/\u00A0/g, '').match(/[\d\s,.]+/);
      if (!match) return 0;
      const digits = match[0].replace(/\s/g, '').replace(',', '.');
      return Number(digits) || 0;
    }

    // helper: очистка ошибок в контейнере
    function clearErrors() {
      container.querySelectorAll('.error-msg').forEach(s => {
        s.textContent = '';
        s.classList.remove('visible');
      });
      container.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    }

    // ВАЛИДАЦИЯ и сбор данных
    function validateAndCollect() {
      clearErrors();
      const errors = [];

      // ОБЩИЕ
      const name = headerEl ? headerEl.textContent.trim() : document.title || 'Товар';
      const link = window.location.pathname + window.location.search;
      const image = mainImg ? mainImg.src : '';

      // цена за единицу
      const pricePerUnit = parsePriceNumber(priceEl);

      // Начинка (если присутствует)
      const hasFilling = !!container.querySelector('input[name="filling"]');
      const fillingChecked = container.querySelector('input[name="filling"]:checked');
      if (hasFilling && !fillingChecked) {
        errors.push({ key: 'filling', msg: 'Выберите начинку' });
        if (errFilling) errFilling.textContent = 'Выберите начинку';
        container.querySelectorAll('.filling-label').forEach(l => l.classList.add('input-error'));
      }

      // Масса (если присутствует)
      let weight = null;
      if (weightInput) {
        const v = (weightInput.value || '').trim();
        if (!v) {
          errors.push({ key: 'weight', msg: 'Укажите массу' });
          if (errWeight) errWeight.textContent = 'Укажите массу';
          weightInput.classList.add('input-error');
        } else {
          weight = Number(v);
          if (!Number.isFinite(weight) || weight < 500) {
            errors.push({ key: 'weight', msg: 'Минимум 500 г' });
            if (errWeight) errWeight.textContent = 'Минимум 500 г';
            weightInput.classList.add('input-error');
          }
        }
      }

      // Количество: универсальная логика
      // 1) радио (капкейки, зефир)
      // 2) number input (трайфлы)
      let quantity = null;
      const qtyRadio = container.querySelectorAll('input[name="quantity"][type="radio"]');
      const qtyNumber = container.querySelector('input[name="quantity"][type="number"], input[name="quantity"][type="text"]:not([type="radio"])');

      if (qtyRadio && qtyRadio.length) {
        const checked = container.querySelector('input[name="quantity"]:checked');
        if (!checked) {
          errors.push({ key: 'quantity', msg: 'Выберите количество' });
          if (errQuantity) errQuantity.textContent = 'Выберите количество';
          container.querySelectorAll('.quantity-selector label').forEach(l => l.classList.add('input-error'));
        } else {
          quantity = Number(checked.value) || null;
        }
      } else if (qtyNumber) {
        const v = (qtyNumber.value || '').toString().trim();
        if (!v) {
          errors.push({ key: 'quantity', msg: 'Укажите количество' });
          if (errQuantity) errQuantity.textContent = 'Укажите количество';
          qtyNumber.classList.add('input-error');
        } else {
          const q = Number(v);
          const minAttr = Number(qtyNumber.getAttribute('min')) || 1;
          if (!Number.isFinite(q) || q < minAttr) {
            errors.push({ key: 'quantity', msg: `Минимум ${minAttr} шт.` });
            if (errQuantity) errQuantity.textContent = `Минимум ${minAttr} шт.`;
            qtyNumber.classList.add('input-error');
          } else {
            quantity = q;
          }
        }
      } // else — нет поля количества (в некоторых товарах его действительно нет)

      // Вкусы (для зефира): проверяем независимо от количества
      const flavorInputs = container.querySelectorAll('input[name="flavor"]');
      let flavors = null;
      if (flavorInputs && flavorInputs.length > 0) {
        const checkedFlavors = container.querySelectorAll('input[name="flavor"]:checked');
        if (!checkedFlavors || checkedFlavors.length === 0) {
          errors.push({ key: 'flavor', msg: 'Выберите хотя бы один вкус' });
          if (errFlavor) errFlavor.textContent = 'Выберите хотя бы один вкус';
          container.querySelectorAll('.flavor-selector label').forEach(l => l.classList.add('input-error'));
        } else {
          flavors = Array.from(checkedFlavors).map(cb => FLAVOR_LABELS[cb.value] || cb.value);
        }
      }

      // комментарий (не обязателен)
      const comment = commentEl ? (commentEl.value || '').trim() : '';

      return {
        ok: errors.length === 0,
        errors,
        data: {
          name,
          link,
          image,
          pricePerUnit,
          weight: weight || null,
          quantity: quantity || null,
          fillingValue: fillingChecked ? fillingChecked.value : null,
          fillingLabel: fillingChecked ? (FILLING_LABELS[fillingChecked.value] || fillingChecked.value) : null,
          flavors,
          comment
        }
      };
    }

    // обработчик кнопки
    addBtn.addEventListener('click', () => {
      const res = validateAndCollect();

      // показываем ВСЕ ошибки локально (у каждой карточки свой контейнер)
      if (!res.ok) {
        // сначала очистим все error-msg (локально)
        container.querySelectorAll('.error-msg').forEach(span => { span.textContent = ''; span.classList.remove('visible'); });
        res.errors.forEach(e => {
          const el = container.querySelector(`.error-msg.err-${e.key}`);
          if (el) {
            el.textContent = e.msg;
            el.classList.add('visible');
          } else {
            // fallback: если нет локального span, попробуем найти global id
            const globalEl = document.getElementById(`err-${e.key}`);
            if (globalEl) {
              globalEl.textContent = e.msg;
              globalEl.classList.add('visible');
            } else {
              console.warn('Не найден элемент ошибки для', e.key);
            }
          }
        });
        return; // не добавляем в корзину
      }

      // формируем объект товара для корзины
      const p = res.data;
      p.cartId = `${p.name.replace(/\s+/g,'_')}-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;

      // сохраняем в localStorage
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      cart.push(p);
      localStorage.setItem('cart', JSON.stringify(cart));

      // обновляем счётчик (если есть)
      document.querySelectorAll('.cart-counter').forEach(el => {
        el.textContent = cart.length;
        el.style.display = cart.length ? 'flex' : 'none';
      });

      // тост
      const toast = document.createElement('div');
      toast.textContent = 'Добавлено в корзину!';
      toast.style.cssText = 'position:fixed;top:18px;right:18px;background:#333;color:#fff;padding:10px 14px;border-radius:8px;z-index:10000;opacity:0;transition:opacity .25s';
      document.body.appendChild(toast);
      requestAnimationFrame(()=> toast.style.opacity='1');
      setTimeout(()=> { toast.style.opacity='0'; setTimeout(()=> toast.remove(),300); }, 1400);
    });

  }); // end foreach .btn-cart

}); // end DOMContentLoaded
