document.addEventListener('DOMContentLoaded', () => {
  const pathMap = {
    'home': 'index.html',
    'trang chủ': 'index.html',
    'shop': 'san-pham.html',
    'product': 'san-pham.html',
    'sản phẩm': 'san-pham.html',
    'cửa hàng': 'san-pham.html',
    'lookbook': 'lookbook.html',
    'phối đồ': 'lookbook.html',
    'tryon': 'phong-thu-do.html',
    'try-on': 'phong-thu-do.html',
    'phòng thử đồ': 'phong-thu-do.html',
    'thử đồ': 'phong-thu-do.html',
    'cart': 'gio-hang.html',
    'giỏ hàng': 'gio-hang.html',
    'login': 'dang-nhap.html',
    'auth': 'dang-nhap.html',
    'đăng nhập': 'dang-nhap.html',
    'đăng ký': 'dang-nhap.html'
  };

  function resolveTarget(href, text) {
    const raw = (href + ' ' + text).toLowerCase();
    for (const [key, target] of Object.entries(pathMap)) {
      if (raw.includes(key)) return target;
    }
    return null;
  }

  // Bắt toàn bộ click ở cấp độ capture (chặn trước cả script gốc của Stitch)
  document.addEventListener('click', (e) => {
    const el = e.target.closest('a, button');
    if (!el) return;
    const href = el.getAttribute('href') || '';
    const text = el.textContent.trim();
    const target = resolveTarget(href, text);

    if (target && (href.includes('.html') || href.startsWith('/') || el.tagName === 'A')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.location.href = target;
    }
  }, true);

  // Sửa sẵn href trên tất cả thẻ <a>
  document.querySelectorAll('a').forEach(a => {
    const target = resolveTarget(a.getAttribute('href') || '', a.textContent.trim());
    if (target) a.setAttribute('href', target);
  });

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