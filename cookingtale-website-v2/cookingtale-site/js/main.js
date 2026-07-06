// cooking tale — main.js (with cart)
var WA='918076889284';

// ── Menu tabs ──
document.querySelectorAll('.menu-tab').forEach(function(tab){
  tab.addEventListener('click',function(){
    document.querySelectorAll('.menu-tab').forEach(t=>t.classList.remove('on'));
    document.querySelectorAll('.menu-panel').forEach(p=>p.classList.remove('on'));
    tab.classList.add('on');
    var p=document.getElementById('panel-'+tab.dataset.panel);
    if(p)p.classList.add('on');
  });
});

// ── Mobile nav ──
document.querySelectorAll('.hdr-nav a').forEach(function(a){
  a.addEventListener('click',function(){document.querySelector('.hdr-nav').classList.remove('open');});
});

// ── Cart state ──
var cart={}; // key: id|size|scent → {name, price, qty, detail}
try{ cart=JSON.parse(localStorage.getItem('ct-cart')||'{}'); }catch(e){ cart={}; }

function save(){ try{ localStorage.setItem('ct-cart',JSON.stringify(cart)); }catch(e){} }
function fmt(n){ return '₹'+n.toLocaleString('en-IN'); }

function cartCount(){ return Object.values(cart).reduce(function(s,i){return s+i.qty;},0); }
function cartTotal(){ return Object.values(cart).reduce(function(s,i){return s+i.qty*i.price;},0); }

function renderBar(){
  var bar=document.getElementById('cart-bar');
  var n=cartCount();
  document.getElementById('cart-count').textContent=n;
  document.getElementById('cart-bar-total').textContent=fmt(cartTotal());
  bar.classList.toggle('show',n>0);
}

function renderDrawer(){
  var host=document.getElementById('cart-items');
  var keys=Object.keys(cart);
  if(!keys.length){
    host.innerHTML='<div class="cart-empty-msg">Your order is empty — add something delicious! 🍪</div>';
  } else {
    host.innerHTML=keys.map(function(k){
      var it=cart[k];
      return '<div class="cart-row">'
        +'<div class="cart-row-info"><div class="cart-row-name">'+it.name+'</div>'
        +'<div class="cart-row-meta">'+(it.detail?it.detail+' · ':'')+fmt(it.price)+' each</div></div>'
        +'<div class="cart-qty">'
        +'<button class="cart-qb" data-cminus="'+k+'">−</button>'
        +'<span class="cart-qn">'+it.qty+'</span>'
        +'<button class="cart-qb" data-cplus="'+k+'">+</button>'
        +'</div>'
        +'<div class="cart-row-price">'+fmt(it.qty*it.price)+'</div>'
        +'</div>';
    }).join('');
  }
  document.getElementById('cart-total').textContent=fmt(cartTotal());
  renderBar();
  save();
}

function addToCart(id){
  var el=document.querySelector('[data-id="'+id+'"]');
  if(!el)return;
  var name=el.dataset.name;
  var price, detail='';
  if(el.dataset.cookie){
    var sel=el.querySelector('[data-size-for]');
    var sz=parseInt(sel.value);
    var prices=JSON.parse(el.dataset.prices);
    price=prices[sz];
    detail=sz>=1000?'1kg':sz+'g';
  } else if(el.dataset.candle){
    var scentSel=el.querySelector('[data-scent-for]');
    detail=scentSel.value;
    price=parseInt(el.dataset.price);
  } else {
    price=parseInt(el.dataset.price);
    detail=el.dataset.unit||'';
  }
  var key=id+'|'+detail;
  if(cart[key]){ cart[key].qty++; }
  else { cart[key]={name:name,price:price,qty:1,detail:detail}; }
  renderDrawer();
}

// ── Events ──
document.addEventListener('click',function(e){
  var add=e.target.closest('[data-add]');
  if(add){
    addToCart(add.dataset.add);
    var orig=add.innerHTML;
    add.classList.add('added');
    add.innerHTML='✓ Added';
    setTimeout(function(){add.classList.remove('added');add.innerHTML=orig;},1100);
    return;
  }
  var cp=e.target.closest('[data-cplus]');
  if(cp){ cart[cp.dataset.cplus].qty++; renderDrawer(); return; }
  var cm=e.target.closest('[data-cminus]');
  if(cm){
    var k=cm.dataset.cminus;
    cart[k].qty--;
    if(cart[k].qty<1)delete cart[k];
    renderDrawer(); return;
  }
});

// ── Cookie size select updates displayed price ──
document.addEventListener('change',function(e){
  var sel=e.target.closest('[data-size-for]');
  if(sel){
    var id=sel.dataset.sizeFor;
    var el=document.querySelector('[data-id="'+id+'"]');
    var prices=JSON.parse(el.dataset.prices);
    var priceEl=document.getElementById('mp-'+id);
    if(priceEl)priceEl.innerHTML=fmt(prices[parseInt(sel.value)])+'<span class="menu-item-unit">selected size</span>';
  }
});

// ── Drawer open/close ──
var drawer=document.getElementById('cart-drawer');
var overlay=document.getElementById('cart-overlay');
function openDrawer(){ drawer.classList.add('show'); overlay.classList.add('show'); renderDrawer(); }
function closeDrawer(){ drawer.classList.remove('show'); overlay.classList.remove('show'); }
document.getElementById('cart-bar').addEventListener('click',openDrawer);
document.getElementById('cart-close').addEventListener('click',closeDrawer);
overlay.addEventListener('click',closeDrawer);

// ── Clear ──
document.getElementById('cart-clear').addEventListener('click',function(){
  cart={}; renderDrawer();
});

// ── Send order on WhatsApp ──
document.getElementById('cart-send').addEventListener('click',function(){
  var keys=Object.keys(cart);
  if(!keys.length)return;
  var lines=keys.map(function(k){
    var it=cart[k];
    return it.qty+'x '+it.name+(it.detail?' ('+it.detail+')':'')+' — '+fmt(it.qty*it.price);
  });
  var note=(document.getElementById('cart-note').value||'').trim();
  var msg="Hi! I'd like to place an order from cooking tale:\n\n"
    +lines.join('\n')
    +'\n\nEstimated total: '+fmt(cartTotal());
  if(note)msg+='\n\nNote: '+note;
  msg+='\n\nPlease confirm availability and delivery. Thank you!';
  window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(msg),'_blank');
});

// ── Fade-in animation ──
var obs=new IntersectionObserver(function(entries){
  entries.forEach(function(e){
    if(e.isIntersecting){e.target.style.opacity=1;e.target.style.transform='translateY(0)';obs.unobserve(e.target);}
  });
},{threshold:0.08});
document.querySelectorAll('.poster-card,.menu-item,.contact-card,.insta-grid a').forEach(function(el){
  el.style.opacity=0;el.style.transform='translateY(14px)';
  el.style.transition='opacity .5s ease,transform .5s ease';
  obs.observe(el);
});

renderBar();
