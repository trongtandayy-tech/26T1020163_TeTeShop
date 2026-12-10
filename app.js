document.addEventListener('DOMContentLoaded', () => {
  const pathMap = {
    'phòng thử đồ': 'phong-thu-do.html',
    'vào phòng thử': 'phong-thu-do.html',
    'thử đồ nhanh': 'phong-thu-do.html',
    'thử đồ': 'phong-thu-do.html',
    'try-on': 'phong-thu-do.html',
    'tryon': 'phong-thu-do.html',
    'giỏ hàng': 'gio-hang.html',
    'thêm vào giỏ': 'gio-hang.html',
    'cart': 'gio-hang.html',
    'phối đồ': 'lookbook.html',
    'lookbook': 'lookbook.html',
    'sản phẩm': 'san-pham.html',
    'cửa hàng': 'san-pham.html',
    'product': 'san-pham.html',
    'đăng nhập': 'dang-nhap.html',
    'đăng ký': 'dang-nhap.html',
    'login': 'dang-nhap.html',
    'auth': 'dang-nhap.html',
    'trang chủ': 'index.html',
    'home': 'index.html'
  };

  function isCartButton(el) {
    if (!el.closest('header, nav')) return false;
    const text = el.textContent.trim().toLowerCase();
    const aria = (el.getAttribute('aria-label') || el.getAttribute('title') || '').toLowerCase();
    const html = el.innerHTML.toLowerCase();
    const hasBadgeNumber = /\b[0-9]+\b/.test(text) && text.length <= 15;
    const hasCartKeyword = aria.includes('giỏ') || aria.includes('cart') || aria.includes('bag') || html.includes('shopping_bag') || html.includes('local_mall');
    return hasBadgeNumber || hasCartKeyword;
  }

  function resolveTarget(el) {
    const text = el.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
    const aria = (el.getAttribute('aria-label') || el.getAttribute('title') || '').toLowerCase();
    const href = (el.getAttribute('href') || '').toLowerCase();

    // 1. Ưu tiên Logo thương hiệu "Tê Tê Shop" luôn trỏ về Trang chủ
    if (text.includes('tê tê shop') || text.includes('streetwear / urban')) {
      return 'index.html';
    }

    // 2. Nút icon giỏ hàng trên Header
    if (isCartButton(el)) return 'gio-hang.html';

    // 3. Các nút điều hướng khác
    for (const [key, target] of Object.entries(pathMap)) {
      if (text.includes(key) || aria.includes(key)) return target;
    }
    for (const [key, target] of Object.entries(pathMap)) {
      if (href.includes(key)) return target;
    }
    return null;
  }

  document.querySelectorAll('a').forEach(a => {
    const target = resolveTarget(a);
    if (target) a.setAttribute('href', target);
  });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('a, button');
    if (!el) return;

    if (el.textContent.toLowerCase().includes('thanh toán')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      alert('Đặt hàng thành công! Cảm ơn bạn đã mua sắm tại Tê Tê Shop.');
      window.location.href = 'index.html';
      return;
    }

    const target = resolveTarget(el);
    if (target) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.location.href = target;
    }
  }, true);

  // Hiệu ứng kệ treo đồ di chuột nhô ra
  const style = document.createElement('style');
  style.textContent = `
    .tt-rack-hover { transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.32s ease; }
    .tt-rack-hover:hover { transform: translateY(-10px) scale(1.04); box-shadow: 0 20px 32px -10px rgba(17,17,17,0.22); z-index: 20; }
  `;
  document.head.appendChild(style);
  document.querySelectorAll('article, [class*="grid"] > div').forEach(card => {
    if (card.querySelector('img')) card.classList.add('tt-rack-hover');
  });
});