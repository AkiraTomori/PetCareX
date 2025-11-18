(function(){
  'use strict';
  function qs(sel, ctx){ return (ctx||document).querySelector(sel); }
  function qsa(sel, ctx){ return Array.from((ctx||document).querySelectorAll(sel)); }

  function parseNumberText(text){
    return parseInt((text||'').replace(/[^0-9]/g,''), 10) || 0;
  }

  document.addEventListener('DOMContentLoaded', function(){
    const table = qs('table');

    if(table){
      table.addEventListener('click', function(e){
        if(e.target.matches('.add-btn')){
          const row = e.target.closest('tr');
          if(!row) return;
          const id = row.dataset.id;
          const code = (row.children[0] && row.children[0].innerText || '').trim();
          const name = (row.children[1] && row.children[1].innerText || '').trim();
          const price = parseNumberText(row.children[3] && row.children[3].innerText);
          const stock = parseInt(row.children[4] && row.children[4].innerText, 10) || 0;
          const qtyInput = row.querySelector('.qty-input');
          const qty = parseInt(qtyInput && qtyInput.value, 10) || 1;
          if(qty < 1 || qty > stock){ alert('Số lượng không hợp lệ.'); return; }
          const event = new CustomEvent('product:add', { detail: { id, code, name, price, qty } });
          document.dispatchEvent(event);
          // lightweight UX feedback; apps can listen to 'product:add' to update cart
          if(window.Toastify){
            Toastify({ text: `Đã thêm ${qty} × ${name}`, duration: 2000 }).showToast();
          } else {
            // fallback
            console.info('Added', qty, name);
          }
        }
      });
    }

    qs('#buyNow') && qs('#buyNow').addEventListener('click', function(){
      try{
        const rows = qsa('tbody tr');
        const items = rows.map(function(row){
          const id = row.dataset.id;
          if(!id) return null;
          const qtyEl = row.querySelector('.qty-input');
          const qty = parseInt(qtyEl && qtyEl.value, 10) || 0;
          if(qty <= 0) return null;
          const stock = parseInt(row.children[4] && row.children[4].innerText, 10) || 0;
          if(qty > stock){ alert('Số lượng mua không được vượt quá tồn kho.'); throw 'invalid'; }
          return {
            id,
            code: (row.children[0] && row.children[0].innerText || '').trim(),
            name: (row.children[1] && row.children[1].innerText || '').trim(),
            price: parseNumberText(row.children[3] && row.children[3].innerText),
            qty
          };
        }).filter(Boolean);

        if(!items.length){ alert('Vui lòng chọn ít nhất một sản phẩm.'); return; }

        // submit to server
        fetch('/admin/buy', {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ items })
        }).then(function(res){ return res.json(); }).then(function(res){
          if(res && res.success){ alert('Mua hàng thành công'); location.reload(); }
          else alert(res && res.message ? res.message : 'Lỗi khi mua hàng');
        }).catch(function(err){ console.error(err); alert('Lỗi kết nối'); });

      }catch(e){ /* handled above */ }
    });

    qs('#search') && qs('#search').addEventListener('input', function(){
      const q = this.value.trim().toLowerCase();
      qsa('tbody tr').forEach(function(row){
        const code = (row.children[0] && row.children[0].innerText || '').toLowerCase();
        const name = (row.children[1] && row.children[1].innerText || '').toLowerCase();
        row.style.display = (code.includes(q) || name.includes(q)) ? '' : 'none';
      });
    });

  });
})();
