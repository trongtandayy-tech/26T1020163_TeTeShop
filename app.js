document.addEventListener('DOMContentLoaded', () => {
  const CART_KEY = 'tete_shop_cart';

  // Đọc dữ liệu giỏ hàng từ localStorage
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  }

  function formatMoney(num) {
    return num.toLocaleString('vi-VN') + 'đ';
  }

  // Cập nhật số lượng hiển thị trên icon giỏ hàng ở Header
  function updateCartBadge() {
    const cart = getCart();
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('header a, header button, nav a, nav button').forEach(el => {
      if (isCartButton(el)) {
        const badge = el.querySelector('span');
        if (badge && /^[0-9]+$/.test(badge.textContent.trim())) {
          badge.textContent = totalQty;
        }
      }
    });
  }

  // Hiện thông báo nhỏ góc dưới màn hình khi thêm vào giỏ
  function showToast(msg) {
    let toast = document.getElementById('tt-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'tt-toast';
      toast.style.cssText = 'position:fixed;bottom:24px;right:24px;background:#111;color:#fff;padding:12px 20px;border-radius:10px;font-size:14px;font-weight:500;z-index:9999;box-shadow:0 10px 25px rgba(0,0,0,0.25);transition:opacity 0.3s;';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 2200);
  }

  // Lấy thông tin sản phẩm từ thẻ card khi bấm "Thêm vào giỏ"
  function handleAddToCart(btn) {
    const card = btn.closest('article, [class*="grid"] > div, [class*="card"]') || btn.parentElement.parentElement;
    const imgEl = card ? card.querySelector('img') : null;
    const img = imgEl ? imgEl.src : '';

    let name = 'Sản phẩm Tê Tê Shop';
    let price = 790000;

    if (card) {
      const texts = Array.from(card.querySelectorAll('h2, h3, h4, p, span'))
        .map(el => el.textContent.trim())
        .filter(t => t && !t.includes('Thêm vào giỏ') && !t.includes('Thử đồ'));

      const priceStr = texts.find(t => /[0-9.,]+\s*đ/.test(t));
      if (priceStr) {
        price = parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || 790000;
      }
      const nameStr = texts.find(t => t !== priceStr && t.length > 3);
      if (nameStr) name = nameStr;
    }

    const cart = getCart();
    const existing = cart.find(item => item.name === name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name, price, img, size: 'L', color: 'Tiêu chuẩn', qty: 1 });
    }
    saveCart(cart);
    showToast(`✓ Đã thêm "${name}" vào giỏ hàng`);
  }

  // Render danh sách giỏ hàng thực tế khi đang ở trang gio-hang.html
  function renderCartPage() {
    if (!window.location.pathname.toLowerCase().includes('gio-hang')) return;

    const cart = getCart();
    const titleEl = Array.from(document.querySelectorAll('h1, h2')).find(h => h.textContent.includes('Giỏ hàng của bạn'));
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (titleEl) titleEl.textContent = `Giỏ hàng của bạn (${totalQty} sản phẩm)`;

    // Tìm khung chứa danh sách sản phẩm mẫu của Stitch
    const sampleItem = Array.from(document.querySelectorAll('div')).find(d =>
      d.textContent.includes('Hoodie Boxy Đen Khói') && d.querySelector('img') && d.parentElement.children.length >= 3
    );
    if (!sampleItem) return;

    const listContainer = sampleItem.parentElement;
    // Giữ lại thanh "Chọn tất cả" ở trên cùng nếu có, xóa các item mẫu bên dưới
    Array.from(listContainer.children).forEach(child => {
      if (child.querySelector('img') || child.textContent.includes('Xóa các mục đã chọn')) {
        if (!child.textContent.includes('Chọn tất cả')) child.remove();
      }
    });

    if (cart.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.style.cssText = 'padding:40px;text-align:center;background:#f5f4f0;border-radius:16px;margin-top:12px;';
      emptyBox.innerHTML = `<p style="font-size:16px;margin-bottom:14px;">Giỏ hàng của bạn đang trống.</p>
        <a href="san-pham.html" style="display:inline-block;background:#111;color:#fff;padding:10px 22px;border-radius:99px;text-decoration:none;font-size:14px;">Khám phá sản phẩm</a>`;
      listContainer.appendChild(emptyBox);
    } else {
      cart.forEach((item, idx) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 20px;background:#f5f4f0;border-radius:16px;margin-top:12px;flex-wrap:wrap;';
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:14px;min-width:220px;flex:1;">
            <img src="${item.img}" alt="${item.name}" style="width:64px;height:64px;object-fit:cover;border-radius:10px;background:#e5e5e5;">
            <div>
              <div style="font-weight:600;font-size:15px;">${item.name}</div>
              <div style="font-size:13px;color:#666;margin-top:4px;">Màu: ${item.color} • Size: ${item.size}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;background:#fff;padding:4px 12px;border-radius:99px;border:1px solid #ddd;">
            <button type="button" data-cart-dec="${idx}" style="border:none;background:none;cursor:pointer;font-size:16px;padding:2px 6px;">−</button>
            <span style="font-weight:600;min-width:18px;text-align:center;">${item.qty}</span>
            <button type="button" data-cart-inc="${idx}" style="border:none;background:none;cursor:pointer;font-size:16px;padding:2px 6px;">+</button>
          </div>
          <div style="font-weight:700;font-size:15px;min-width:100px;text-align:right;">${formatMoney(item.price * item.qty)}</div>
          <button type="button" data-cart-del="${idx}" title="Xóa" style="border:none;background:none;cursor:pointer;color:#888;font-size:16px;padding:4px 8px;">🗑</button>
        `;
        listContainer.appendChild(row);
      });
    }

    // Cập nhật khung Tóm tắt đơn hàng bên phải
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    document.querySelectorAll('div, p, span').forEach(el => {
      if (el.children.length === 0 && el.textContent.trim() === '4.000.000đ') {
        el.textContent = formatMoney(subtotal);
      }
    });
  }

  // Điều hướng các trang
  const pathMap = {
    'phòng thử đồ': 'phong-thu-do.html',
    'vào phòng thử': 'phong-thu-do.html',
    'thử đồ nhanh': 'phong-thu-do.html',
    'thử đồ': 'phong-thu-do.html',
    'try-on': 'phong-thu-do.html',
    'tryon': 'phong-thu-do.html',
    'giỏ hàng': 'gio-hang.html',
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

    if (text.includes('tê tê shop') || text.includes('streetwear / urban')) return 'index.html';
    if (isCartButton(el)) return 'gio-hang.html';

    for (const [key, target] of Object.entries(pathMap)) {
      if (text.includes(key) || aria.includes(key)) return target;
    }
    for (const [key, target] of Object.entries(pathMap)) {
      if (href.includes(key)) return target;
    }
    return null;
  }

  document.querySelectorAll('a').forEach(a => {
    if (a.textContent.toLowerCase().includes('thêm vào giỏ')) {
      a.setAttribute('href', 'javascript:void(0)');
      return;
    }
    const target = resolveTarget(a);
    if (target) a.setAttribute('href', target);
  });

  document.addEventListener('click', (e) => {
    // Tăng / giảm / xóa sản phẩm trong trang Giỏ hàng
    const decBtn = e.target.closest('[data-cart-dec]');
    if (decBtn) {
      const idx = Number(decBtn.dataset.cartDec);
      const cart = getCart();
      if (cart[idx].qty > 1) cart[idx].qty -= 1;
      else cart.splice(idx, 1);
      saveCart(cart);
      window.location.reload();
      return;
    }

    const incBtn = e.target.closest('[data-cart-inc]');
    if (incBtn) {
      const idx = Number(incBtn.dataset.cartInc);
      const cart = getCart();
      cart[idx].qty += 1;
      saveCart(cart);
      window.location.reload();
      return;
    }

    const delBtn = e.target.closest('[data-cart-del]');
    if (delBtn) {
      const idx = Number(delBtn.dataset.cartDel);
      const cart = getCart();
      cart.splice(idx, 1);
      saveCart(cart);
      window.location.reload();
      return;
    }

    const el = e.target.closest('a, button');
    if (!el) return;
    const btnText = el.textContent.toLowerCase();

    // 1. Bấm "Thêm vào giỏ" -> Lưu vào giỏ và ở nguyên trang hiện tại
    if (btnText.includes('thêm vào giỏ')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      handleAddToCart(el);
      return;
    }

    // 2. Bấm "Tiến hành đặt hàng" hoặc "Thanh toán" -> Xác nhận đặt hàng & làm trống giỏ
    if (btnText.includes('tiến hành đặt hàng') || btnText.includes('thanh toán')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const cart = getCart();
      if (cart.length === 0) {
        alert('Giỏ hàng đang trống. Vui lòng thêm sản phẩm trước khi đặt hàng!');
        return;
      }
      alert('Đặt hàng thành công! Cảm ơn bạn đã mua sắm tại Tê Tê Shop.');
      saveCart([]);
      window.location.href = 'index.html';
      return;
    }

    // 3. Các nút chuyển trang khác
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

  updateCartBadge();
  renderCartPage();
});