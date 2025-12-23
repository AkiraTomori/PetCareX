/**
 * Cart Manager - Quản lý giỏ hàng với localStorage
 */
(function () {
  'use strict';

  // Ngăn chặn khởi tạo nhiều lần nếu script được include nhiều lần
  if (window.CartManager) {
    return;
  }

  const CART_STORAGE_KEY = 'petcarex_cart';

  // ========== Cart Data Management ==========
  const CartManager = {
    /**
     * Lấy giỏ hàng từ localStorage
     * @returns {Array} Danh sách sản phẩm trong giỏ
     */
    getCart: function () {
      try {
        const cart = localStorage.getItem(CART_STORAGE_KEY);
        return cart ? JSON.parse(cart) : [];
      } catch (e) {
        console.error('Error reading cart from localStorage:', e);
        return [];
      }
    },

    /**
     * Lưu giỏ hàng vào localStorage
     * @param {Array} cart - Danh sách sản phẩm
     */
    saveCart: function (cart) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        this.updateCartBadge();
        this.dispatchCartUpdated();
      } catch (e) {
        console.error('Error saving cart to localStorage:', e);
      }
    },

    /**
     * Thêm sản phẩm vào giỏ hàng
     * @param {Object} product - Thông tin sản phẩm
     * @param {number} quantity - Số lượng
     * @returns {boolean} Thành công hay không
     */
    addToCart: function (product, quantity) {
      if (!product || !product.id) {
        console.error('Invalid product');
        return false;
      }

      const qty = parseInt(quantity, 10) || 1;
      if (qty < 1) {
        this.showToast('Số lượng không hợp lệ', 'error');
        return false;
      }

      const cart = this.getCart();
      const existingIndex = cart.findIndex(item => item.id === product.id);

      if (existingIndex !== -1) {
        // Sản phẩm đã có trong giỏ - cộng thêm số lượng
        cart[existingIndex].quantity += qty;
      } else {
        // Thêm sản phẩm mới
        cart.push({
          id: product.id,
          code: product.code || '',
          name: product.name,
          price: product.price,
          type: product.type || '',
          quantity: qty
        });
      }

      this.saveCart(cart);
      this.showToast(`Đã thêm ${qty} × ${product.name} vào giỏ hàng`, 'success');
      return true;
    },

    /**
     * Cập nhật số lượng sản phẩm trong giỏ
     * @param {string|number} productId - ID sản phẩm
     * @param {number} quantity - Số lượng mới
     */
    updateQuantity: function (productId, quantity) {
      const cart = this.getCart();
      const index = cart.findIndex(item => item.id == productId);

      if (index !== -1) {
        const qty = parseInt(quantity, 10);
        if (qty <= 0) {
          this.removeFromCart(productId);
        } else {
          cart[index].quantity = qty;
          this.saveCart(cart);
        }
      }
    },

    /**
     * Xóa sản phẩm khỏi giỏ hàng
     * @param {string|number} productId - ID sản phẩm
     */
    removeFromCart: function (productId) {
      const cart = this.getCart();
      const newCart = cart.filter(item => item.id != productId);
      this.saveCart(newCart);
      this.showToast('Đã xóa sản phẩm khỏi giỏ hàng', 'info');
    },

    /**
     * Xóa toàn bộ giỏ hàng
     */
    clearCart: function () {
      this.saveCart([]);
      this.showToast('Đã xóa toàn bộ giỏ hàng', 'info');
    },

    /**
     * Tính tổng số lượng sản phẩm trong giỏ
     * @returns {number}
     */
    getTotalItems: function () {
      const cart = this.getCart();
      return cart.reduce((sum, item) => sum + item.quantity, 0);
    },

    /**
     * Tính tổng tiền
     * @returns {number}
     */
    getTotalPrice: function () {
      const cart = this.getCart();
      return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },

    /**
     * Cập nhật badge số lượng trên icon giỏ hàng
     */
    updateCartBadge: function () {
      const totalItems = this.getTotalItems();
      const badges = document.querySelectorAll('.inner-cart span, .cart-badge');

      badges.forEach(function (badge) {
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? '' : 'none';
      });
    },

    /**
     * Dispatch custom event khi giỏ hàng thay đổi
     */
    dispatchCartUpdated: function () {
      const event = new CustomEvent('cart:updated', {
        detail: {
          cart: this.getCart(),
          totalItems: this.getTotalItems(),
          totalPrice: this.getTotalPrice()
        }
      });
      document.dispatchEvent(event);
    },

    /**
     * Hiển thị thông báo toast sử dụng SweetAlert2
     * @param {string} message - Nội dung thông báo
     * @param {string} type - Loại: success, error, info
     */
    showToast: function (message, type) {
      // Sử dụng SweetAlert2 nếu có
      if (window.Swal) {
        const iconMap = {
          success: 'success',
          error: 'error',
          info: 'info'
        };

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: iconMap[type] || 'info',
          title: message,
          showConfirmButton: false,
          timer: 2500,
          timerProgressBar: true,
          customClass: {
            popup: 'swal-toast-custom'
          },
          didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer);
            toast.addEventListener('mouseleave', Swal.resumeTimer);
          }
        });
      } else {
        // Fallback toast đơn giản
        this.showSimpleToast(message, type);
      }
    },

    /**
     * Hiển thị hộp thoại xác nhận sử dụng SweetAlert2
     * @param {string} title - Tiêu đề
     * @param {string} text - Nội dung
     * @param {string} confirmText - Text nút xác nhận
     * @param {string} type - Loại: warning, error, info
     * @returns {Promise<boolean>}
     */
    showConfirm: function (title, text, confirmText, type) {
      if (window.Swal) {
        return Swal.fire({
          title: title,
          text: text,
          icon: type || 'warning',
          showCancelButton: true,
          confirmButtonColor: '#e74c3c',
          cancelButtonColor: '#6c757d',
          confirmButtonText: confirmText || 'Xác nhận',
          cancelButtonText: 'Hủy',
          reverseButtons: true
        }).then(function(result) {
          return result.isConfirmed;
        });
      } else {
        return Promise.resolve(confirm(text));
      }
    },

    /**
     * Hiển thị thông báo thành công
     * @param {string} title - Tiêu đề
     * @param {string} text - Nội dung
     */
    showSuccess: function (title, text) {
      if (window.Swal) {
        return Swal.fire({
          icon: 'success',
          title: title,
          text: text,
          confirmButtonColor: '#667eea'
        });
      } else {
        alert(title + '\n' + text);
        return Promise.resolve();
      }
    },

    /**
     * Hiển thị thông báo lỗi
     * @param {string} title - Tiêu đề
     * @param {string} text - Nội dung
     */
    showError: function (title, text) {
      if (window.Swal) {
        return Swal.fire({
          icon: 'error',
          title: title,
          text: text,
          confirmButtonColor: '#e74c3c'
        });
      } else {
        alert(title + '\n' + text);
        return Promise.resolve();
      }
    },

    /**
     * Toast đơn giản không cần thư viện
     */
    showSimpleToast: function (message, type) {
      // Tạo container nếu chưa có
      let container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;';
        document.body.appendChild(container);
      }

      const toast = document.createElement('div');
      toast.className = 'simple-toast simple-toast-' + type;
      toast.innerHTML = '<span>' + message + '</span>';
      toast.style.cssText = `
        padding: 12px 20px;
        margin-bottom: 10px;
        border-radius: 8px;
        color: #fff;
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
      `;

      container.appendChild(toast);

      setTimeout(function () {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(function () {
          toast.remove();
        }, 300);
      }, 2500);
    },

    /**
     * Format số tiền
     * @param {number} amount
     * @returns {string}
     */
    formatPrice: function (amount) {
      return amount.toLocaleString('vi-VN') + '₫';
    },

    /**
     * Checkout - Gửi đơn hàng lên server
     * @param {string} branchId - ID chi nhánh
     * @param {string} paymentMethod - Phương thức thanh toán
     * @returns {Promise}
     */
    checkout: async function (branchId, paymentMethod) {
      const cart = this.getCart();
      
      if (cart.length === 0) {
        this.showError('Giỏ hàng trống', 'Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán');
        return;
      }

      // Prepare data
      const products = cart.map(item => ({
        product_id: parseInt(item.id),
        quantity: item.quantity
      }));

      try {
        const response = await fetch('/service/checkout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            branch_id: branchId,
            payment_method: paymentMethod,
            products: products
          })
        });

        const result = await response.json();

        if (result.code === 'success') {
          // Xóa giỏ hàng sau khi đặt hàng thành công
          this.clearCart();
          
          await this.showSuccess('Đặt hàng thành công!', result.message);
          
          // Redirect về trang chủ hoặc trang đơn hàng
          window.location.href = '/';
        } else {
          this.showError('Đặt hàng thất bại', result.message);
        }
      } catch (error) {
        console.error('Checkout error:', error);
        this.showError('Lỗi', 'Không thể kết nối đến server. Vui lòng thử lại!');
      }
    }
  };

  // ========== Buy Product Page Handler ==========
  function initBuyProductPage() {
    const buyProductPage = document.querySelector('.buy-product-page');
    if (!buyProductPage) return;

    // Xử lý click nút thêm vào giỏ (Desktop - Table)
    const table = buyProductPage.querySelector('table');
    if (table) {
      table.addEventListener('click', function (e) {
        const addBtn = e.target.closest('.add-btn');
        if (!addBtn) return;

        const row = addBtn.closest('tr');
        if (!row || !row.dataset.id) return;

        const product = extractProductFromRow(row);
        const qtyInput = row.querySelector('.qty-input');
        const qty = parseInt(qtyInput && qtyInput.value, 10) || 1;

        CartManager.addToCart(product, qty);
        // Reset số lượng về 1 sau khi thêm
        if (qtyInput) qtyInput.value = 1;
      });
    }

    // Xử lý click nút thêm vào giỏ (Mobile - Cards)
    const mobileList = buyProductPage.querySelector('.mobile-product-list');
    if (mobileList) {
      mobileList.addEventListener('click', function (e) {
        const addBtn = e.target.closest('.add-btn');
        if (!addBtn) return;

        const card = addBtn.closest('.product-card');
        if (!card || !card.dataset.id) return;

        const product = extractProductFromCard(card);
        const qtyInput = card.querySelector('.qty-input');
        const qty = parseInt(qtyInput && qtyInput.value, 10) || 1;

        CartManager.addToCart(product, qty);
        if (qtyInput) qtyInput.value = 1;
      });
    }

    // Xử lý nút Mua ngay - thêm tất cả sản phẩm có qty > 1 vào giỏ rồi checkout
    const buyNowBtns = buyProductPage.querySelectorAll('#buyNow');
    buyNowBtns.forEach(function (btn) {
      btn.addEventListener('click', async function () {
        let addedCount = 0;
        
        // Thu thập sản phẩm từ bảng desktop
        buyProductPage.querySelectorAll('tbody tr[data-id]').forEach(function (row) {
          if (row.style.display === 'none') return; // Bỏ qua hàng bị ẩn (do tìm kiếm)
          
          const qtyInput = row.querySelector('.qty-input');
          const qty = parseInt(qtyInput && qtyInput.value, 10) || 1;
          
          if (qty > 1 || CartManager.getCart().length > 0) { // Thêm nếu số lượng > 1 hoặc đã có trong giỏ
            const product = extractProductFromRow(row);
            CartManager.addToCart(product, qty);
            if (qtyInput) qtyInput.value = 1;
            addedCount++;
          }
        });
        
        // Thu thập sản phẩm từ card mobile
        buyProductPage.querySelectorAll('.product-card[data-id]').forEach(function (card) {
          if (card.style.display === 'none') return;
          
          const qtyInput = card.querySelector('.qty-input');
          const qty = parseInt(qtyInput && qtyInput.value, 10) || 1;
          
          if (qty > 1 || CartManager.getCart().length > 0) {
            const product = extractProductFromCard(card);
            CartManager.addToCart(product, qty);
            if (qtyInput) qtyInput.value = 1;
            addedCount++;
          }
        });
        
        const cart = CartManager.getCart();
        if (cart.length === 0) {
          CartManager.showError('Giỏ hàng trống', 'Vui lòng thêm sản phẩm vào giỏ hàng hoặc chọn số lượng > 1!');
          return;
        }
        
        // Lấy branch đã chọn
        const branchSelect = document.getElementById('branchSelect');
        const selectedBranch = branchSelect ? branchSelect.value : 'B01';
        
        // Hiển thị dialog chọn phương thức thanh toán
        if (window.Swal) {
          const result = await Swal.fire({
            title: 'Xác nhận đơn hàng',
            html: `
              <div style="text-align: left; margin: 20px 0;">
                <p><strong>Số lượng sản phẩm:</strong> ${cart.length}</p>
                <p><strong>Tổng tiền:</strong> <span style="color: #e74c3c; font-size: 1.2em;">${CartManager.formatPrice(CartManager.getTotalPrice())}</span></p>
                <hr style="margin: 15px 0;">
                <label style="display: block; margin-bottom: 8px; font-weight: 600;">Phương thức thanh toán:</label>
                <select id="paymentMethod" class="swal2-input" style="width: 100%; padding: 10px; border-radius: 6px; border: 1px solid #ddd;">
                  <option value="cash">Tiền mặt</option>
                  <option value="card">Thẻ ngân hàng</option>
                </select>
              </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Xác nhận & Thanh toán',
            cancelButtonText: 'Hủy',
            confirmButtonColor: '#667eea',
            cancelButtonColor: '#6c757d',
            focusConfirm: false,
            preConfirm: () => {
              const paymentMethod = document.getElementById('paymentMethod').value;
              return { paymentMethod };
            }
          });

          if (result.isConfirmed) {
            // Thực hiện checkout
            await CartManager.checkout(selectedBranch, result.value.paymentMethod);
          }
        } else {
          // Fallback không có SweetAlert
          if (confirm(`Xác nhận đơn hàng với ${cart.length} sản phẩm?\nTổng: ${CartManager.formatPrice(CartManager.getTotalPrice())}`)) {
            await CartManager.checkout(selectedBranch, 'cash');
          }
        }
      });
    });

    // Xử lý tìm kiếm - ĐÃ TẮT (search sẽ được xử lý bởi server-side)
    // KHÔNG dùng client-side filtering nữa, thay vào đó submit form để server xử lý
    /*
    const searchInput = buyProductPage.querySelector('#search');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        const q = this.value.trim().toLowerCase();

        // Tìm kiếm trong bảng desktop
        buyProductPage.querySelectorAll('tbody tr').forEach(function (row) {
          if (!row.dataset.id) return;
          const code = (row.children[0] && row.children[0].innerText || '').toLowerCase();
          const name = (row.children[1] && row.children[1].innerText || '').toLowerCase();
          row.style.display = (code.includes(q) || name.includes(q)) ? '' : 'none';
        });

        // Tìm kiếm trong card mobile
        buyProductPage.querySelectorAll('.product-card').forEach(function (card) {
          if (!card.dataset.id) return;
          const name = (card.querySelector('.product-title, h5') || {}).innerText || '';
          const code = card.dataset.id || '';
          const match = name.toLowerCase().includes(q) || code.toLowerCase().includes(q);
          card.style.display = match ? '' : 'none';
        });
      });
    }
    */
  }

  /**
   * Trích xuất thông tin sản phẩm từ row table
   */
  function extractProductFromRow(row) {
    return {
      id: row.dataset.id,
      code: (row.children[0] && row.children[0].innerText || '').trim(),
      name: (row.children[1] && row.children[1].innerText || '').trim(),
      type: (row.children[2] && row.children[2].innerText || '').trim(),
      price: parseNumberText(row.children[3] && row.children[3].innerText)
    };
  }

  /**
   * Trích xuất thông tin sản phẩm từ card mobile
   */
  function extractProductFromCard(card) {
    const priceEl = card.querySelector('.price');
    const titleEl = card.querySelector('.product-title, h5');
    const badges = card.querySelectorAll('.badge');

    return {
      id: card.dataset.id,
      code: badges[0] ? badges[0].innerText.replace('#', '').trim() : '',
      name: titleEl ? titleEl.innerText.trim() : '',
      type: badges[1] ? badges[1].innerText.trim() : '',
      price: parseNumberText(priceEl ? priceEl.innerText : '0')
    };
  }

  /**
   * Parse số từ text
   */
  function parseNumberText(text) {
    return parseInt((text || '').replace(/[^0-9]/g, ''), 10) || 0;
  }

  // ========== Cart Page Handler ==========
  function initCartPage() {
    const cartPage = document.querySelector('.section-11[page-cart]');
    if (!cartPage) return;

    renderCartItems();

    // Lắng nghe sự kiện cập nhật giỏ hàng
    document.addEventListener('cart:updated', function () {
      renderCartItems();
    });

    // Xử lý form đặt hàng
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
      orderForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const cart = CartManager.getCart();
        if (cart.length === 0) {
          CartManager.showError('Giỏ hàng trống', 'Vui lòng thêm sản phẩm vào giỏ hàng');
          return;
        }

        // Lấy phương thức thanh toán
        const paymentMethodInput = orderForm.querySelector('input[name="method"]:checked');
        let paymentMethod = 'cash'; // Default
        if (paymentMethodInput) {
          const value = paymentMethodInput.value;
          if (value === 'money') paymentMethod = 'cash';
          else if (value === 'momo' || value === 'bank') paymentMethod = 'card';
        }

        // Hiện dialog chọn chi nhánh
        if (window.Swal) {
          // Lấy danh sách chi nhánh
          const branches = window.petcarexBranches || [
            {branch_id: 'B01', branch_name: 'Chi nhánh 1'},
            {branch_id: 'B02', branch_name: 'Chi nhánh 2'}
          ];
          
          const branchOptions = branches.map(b => 
            `<option value="${b.branch_id}">${b.branch_name}</option>`
          ).join('');

          const result = await Swal.fire({
            title: 'Chọn chi nhánh nhận hàng',
            html: `
              <div style="text-align: left;">
                <label style="display: block; margin-bottom: 8px; font-weight: 600;">Chi nhánh:</label>
                <select id="branchSelect" class="swal2-input" style="width: 100%; padding: 10px; border-radius: 6px; border: 1px solid #ddd;">
                  ${branchOptions}
                </select>
                <hr style="margin: 20px 0;">
                <p><strong>Số lượng sản phẩm:</strong> ${cart.length}</p>
                <p><strong>Tổng tiền:</strong> <span style="color: #e74c3c; font-size: 1.2em;">${CartManager.formatPrice(CartManager.getTotalPrice())}</span></p>
              </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Xác nhận đặt hàng',
            cancelButtonText: 'Hủy',
            confirmButtonColor: '#667eea',
            cancelButtonColor: '#6c757d',
            focusConfirm: false,
            preConfirm: () => {
              const branchId = document.getElementById('branchSelect').value;
              return { branchId };
            }
          });

          if (result.isConfirmed) {
            await CartManager.checkout(result.value.branchId, paymentMethod);
          }
        } else {
          // Fallback
          const branchId = prompt('Nhập mã chi nhánh (B01, B02, B03):') || 'B01';
          await CartManager.checkout(branchId, paymentMethod);
        }
      });
    }
  }

  /**
   * Render danh sách sản phẩm trong giỏ hàng
   */
  function renderCartItems() {
    const cartList = document.querySelector('[cart-list]');
    const subTotalEl = document.querySelector('[cart-sub-total]');
    const totalEl = document.querySelector('[cart-total]');

    if (!cartList) return;

    const cart = CartManager.getCart();

    if (cart.length === 0) {
      cartList.innerHTML = `
        <div class="empty-cart text-center py-5">
          <i class="fa-solid fa-shopping-cart fa-3x text-muted mb-3"></i>
          <p class="text-muted">Giỏ hàng trống</p>
          <a href="/service/product" class="btn btn-primary">Tiếp tục mua sắm</a>
        </div>
      `;
      if (subTotalEl) subTotalEl.textContent = '0';
      if (totalEl) totalEl.textContent = '0';
      return;
    }

    let html = `
      <div class="cart-header">
        <div class="cart-col cart-col-product">Sản phẩm</div>
        <div class="cart-col cart-col-price">Đơn giá</div>
        <div class="cart-col cart-col-qty">Số lượng</div>
        <div class="cart-col cart-col-total">Thành tiền</div>
        <div class="cart-col cart-col-action"></div>
      </div>
    `;
    cart.forEach(function (item, index) {
      html += `
        <div class="cart-item" data-id="${item.id}">
          <div class="cart-col cart-col-product">
            <span class="item-index">${index + 1}</span>
            <div class="product-info">
              <div class="product-name">${item.name}</div>
              <div class="product-code">Mã SP: ${item.code || item.id}</div>
            </div>
          </div>
          <div class="cart-col cart-col-price">
            <span class="price-value">${CartManager.formatPrice(item.price)}</span>
          </div>
          <div class="cart-col cart-col-qty">
            <div class="qty-control">
              <button class="btn-qty btn-decrease" data-id="${item.id}">
                <i class="fa-solid fa-minus"></i>
              </button>
              <input type="number" class="qty-input" value="${item.quantity}" min="1" data-id="${item.id}">
              <button class="btn-qty btn-increase" data-id="${item.id}">
                <i class="fa-solid fa-plus"></i>
              </button>
            </div>
          </div>
          <div class="cart-col cart-col-total">
            <span class="subtotal-value">${CartManager.formatPrice(item.price * item.quantity)}</span>
          </div>
          <div class="cart-col cart-col-action">
            <button class="btn-remove" data-id="${item.id}" title="Xóa sản phẩm">
              <i class="fa-solid fa-trash-alt"></i>
            </button>
          </div>
        </div>
      `;
    });

    cartList.innerHTML = html;

    // Cập nhật tổng tiền
    const totalPrice = CartManager.getTotalPrice();
    if (subTotalEl) subTotalEl.textContent = totalPrice.toLocaleString('vi-VN');
    if (totalEl) totalEl.textContent = totalPrice.toLocaleString('vi-VN');

    // Attach event listeners
    attachCartEventListeners(cartList);
  }

  /**
   * Gắn event listeners cho các nút trong giỏ hàng
   */
  function attachCartEventListeners(container) {
    // Nút giảm số lượng
    container.querySelectorAll('.btn-decrease').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = this.dataset.id;
        const input = container.querySelector(`.qty-input[data-id="${id}"]`);
        let qty = parseInt(input.value, 10) || 1;
        if (qty > 1) {
          CartManager.updateQuantity(id, qty - 1);
        }
      });
    });

    // Nút tăng số lượng
    container.querySelectorAll('.btn-increase').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = this.dataset.id;
        const input = container.querySelector(`.qty-input[data-id="${id}"]`);
        let qty = parseInt(input.value, 10) || 1;
        CartManager.updateQuantity(id, qty + 1);
      });
    });

    // Input thay đổi số lượng
    container.querySelectorAll('.qty-input').forEach(function (input) {
      input.addEventListener('change', function () {
        const id = this.dataset.id;
        const qty = parseInt(this.value, 10) || 1;
        CartManager.updateQuantity(id, qty);
      });
    });

    // Nút xóa
    container.querySelectorAll('.btn-remove').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = this.dataset.id;
        CartManager.showConfirm(
          'Xóa sản phẩm?',
          'Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?',
          'Xóa',
          'warning'
        ).then(function(confirmed) {
          if (confirmed) {
            CartManager.removeFromCart(id);
          }
        });
      });
    });
  }

  // ========== Initialize ==========
  document.addEventListener('DOMContentLoaded', function () {
    // Cập nhật badge giỏ hàng khi tải trang
    CartManager.updateCartBadge();

    // Khởi tạo trang mua sản phẩm
    initBuyProductPage();

    // Khởi tạo trang giỏ hàng
    initCartPage();
  });

  // Thêm CSS cho toast animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
    
    /* Cart Header */
    .cart-header {
      display: flex;
      align-items: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;
      padding: 15px 20px;
      border-radius: 8px 8px 0 0;
      font-weight: 600;
      font-size: 14px;
    }
    
    .cart-col {
      padding: 0 10px;
    }
    
    .cart-col-product {
      flex: 2;
      min-width: 200px;
    }
    
    .cart-col-price {
      flex: 1;
      text-align: center;
      min-width: 120px;
    }
    
    .cart-col-qty {
      flex: 1;
      text-align: center;
      min-width: 140px;
    }
    
    .cart-col-total {
      flex: 1;
      text-align: right;
      min-width: 130px;
    }
    
    .cart-col-action {
      width: 50px;
      text-align: center;
    }
    
    /* Cart Item Styles */
    .cart-item {
      display: flex;
      align-items: center;
      padding: 20px;
      border-bottom: 1px solid #eee;
      background: #fff;
      transition: background-color 0.2s;
    }
    
    .cart-item:hover {
      background-color: #f8f9ff;
    }
    
    .cart-item:last-child {
      border-bottom: none;
      border-radius: 0 0 8px 8px;
    }
    
    .cart-item .item-index {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      background: #e9ecef;
      border-radius: 50%;
      font-size: 12px;
      font-weight: 600;
      color: #666;
      margin-right: 15px;
      flex-shrink: 0;
    }
    
    .cart-item .product-info {
      flex: 1;
    }
    
    .cart-item .product-name {
      font-weight: 600;
      font-size: 15px;
      color: #333;
      margin-bottom: 4px;
    }
    
    .cart-item .product-code {
      font-size: 12px;
      color: #888;
    }
    
    .cart-item .price-value {
      font-weight: 500;
      color: #555;
      font-size: 14px;
    }
    
    .cart-item .qty-control {
      display: inline-flex;
      align-items: center;
      background: #f5f5f5;
      border-radius: 8px;
      padding: 4px;
    }
    
    .cart-item .btn-qty {
      width: 32px;
      height: 32px;
      border: none;
      background: #fff;
      border-radius: 6px;
      cursor: pointer;
      font-size: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #667eea;
      transition: all 0.2s;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    
    .cart-item .btn-qty:hover {
      background: #667eea;
      color: #fff;
    }
    
    .cart-item .qty-input {
      width: 50px;
      text-align: center;
      border: none;
      background: transparent;
      font-size: 15px;
      font-weight: 600;
      color: #333;
      padding: 5px;
    }
    
    .cart-item .qty-input:focus {
      outline: none;
    }
    
    .cart-item .subtotal-value {
      font-weight: 700;
      color: #e74c3c;
      font-size: 16px;
    }
    
    .cart-item .btn-remove {
      background: none;
      border: none;
      color: #ccc;
      cursor: pointer;
      padding: 10px;
      border-radius: 8px;
      font-size: 16px;
      transition: all 0.2s;
    }
    
    .cart-item .btn-remove:hover {
      background: #fee2e2;
      color: #e74c3c;
    }
    
    .empty-cart {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 60px 20px;
      background: #fff;
      border-radius: 8px;
    }
    
    .empty-cart i {
      display: block;
      color: #ddd;
      margin-bottom: 15px;
    }
    
    .empty-cart p {
      font-size: 16px;
      margin-bottom: 20px;
    }
    
    /* Responsive */
    @media (max-width: 768px) {
      .cart-header {
        display: none;
      }
      
      .cart-item {
        flex-wrap: wrap;
        gap: 15px;
        padding: 15px;
      }
      
      .cart-col-product {
        flex: 1 1 100%;
        display: flex;
        align-items: center;
      }
      
      .cart-col-price,
      .cart-col-qty,
      .cart-col-total {
        flex: 1;
        min-width: auto;
      }
      
      .cart-col-price::before {
        content: 'Đơn giá: ';
        font-size: 11px;
        color: #888;
        display: block;
        margin-bottom: 4px;
      }
      
      .cart-col-qty::before {
        content: 'Số lượng';
        font-size: 11px;
        color: #888;
        display: block;
        margin-bottom: 4px;
      }
      
      .cart-col-total::before {
        content: 'Thành tiền';
        font-size: 11px;
        color: #888;
        display: block;
        margin-bottom: 4px;
      }
      
      .cart-col-action {
        position: absolute;
        top: 10px;
        right: 10px;
        width: auto;
      }
      
      .cart-item {
        position: relative;
      }
    }
  `;
  document.head.appendChild(style);

  // Export CartManager to global scope
  window.CartManager = CartManager;

})();
