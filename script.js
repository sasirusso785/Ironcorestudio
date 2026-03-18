document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const openModal = (name) => {
    const modal = document.querySelector(`[data-modal="${name}"]`);
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeAllModals = () => {
    $$("[data-modal]").forEach((m) => {
      m.classList.remove("open");
      m.setAttribute("aria-hidden", "true");
    });
    document.body.style.overflow = "";
  };

  // Mobile menu
  const drawer = document.querySelector("[data-mobile-drawer]");
  const openDrawer = () => {
    if (!drawer) return;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  const closeDrawer = () => {
    if (!drawer) return;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  $$("[data-nav-toggle]").forEach((b) => b.addEventListener("click", openDrawer));
  $$("[data-nav-close]").forEach((b) => b.addEventListener("click", closeDrawer));
  $$("[data-nav-link]").forEach((a) =>
    a.addEventListener("click", () => {
      closeDrawer();
    })
  );
  if (drawer) drawer.addEventListener("click", (e) => e.target === drawer && closeDrawer());

  // Booking
  $$("[data-open-booking]").forEach((b) => b.addEventListener("click", () => openModal("booking")));

  // Cart data
  const CART_KEY = "ironcore_cart_v1";
  const loadCart = () => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };
  const saveCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  const money = (n) =>
    new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(n);

  let cart = loadCart(); // [{id,name,price,qty}]

  const cartCountEls = ["[data-cart-count]", "[data-cart-count-inline]"].flatMap((sel) =>
    $$(sel)
  );
  const cartItemsEl = $("[data-cart-items]");
  const cartTotalEl = $("[data-cart-total]");

  const cartCount = () => cart.reduce((sum, it) => sum + (it.qty || 0), 0);
  const cartTotal = () => cart.reduce((sum, it) => sum + it.price * it.qty, 0);

  const syncCartBadges = () => {
    const c = cartCount();
    cartCountEls.forEach((el) => (el.textContent = String(c)));
  };

  const renderCart = () => {
    syncCartBadges();
    if (cartTotalEl) cartTotalEl.textContent = money(cartTotal());
    if (!cartItemsEl) return;

    if (cart.length === 0) {
      cartItemsEl.innerHTML =
        '<div class="small">Il carrello è vuoto. Vai su “Programmi online” e aggiungi un prodotto.</div>';
      return;
    }

    cartItemsEl.innerHTML = cart
      .map(
        (it) => `
        <div class="cart-item" data-cart-row="${it.id}">
          <div>
            <h4>${it.name}</h4>
            <p>${money(it.price)} • Quantità: ${it.qty}</p>
          </div>
          <div class="cart-item-actions">
            <div class="qty" aria-label="Quantità">
              <button type="button" data-qty-dec="${it.id}" aria-label="Diminuisci">−</button>
              <span>${it.qty}</span>
              <button type="button" data-qty-inc="${it.id}" aria-label="Aumenta">+</button>
            </div>
            <button class="btn ghost" type="button" data-remove="${it.id}">Rimuovi</button>
          </div>
        </div>
      `
      )
      .join("");

    // bind row actions
    $$("[data-qty-inc]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-qty-inc");
        const item = cart.find((x) => x.id === id);
        if (!item) return;
        item.qty += 1;
        saveCart(cart);
        renderCart();
      })
    );
    $$("[data-qty-dec]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-qty-dec");
        const item = cart.find((x) => x.id === id);
        if (!item) return;
        item.qty = Math.max(1, item.qty - 1);
        saveCart(cart);
        renderCart();
      })
    );
    $$("[data-remove]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-remove");
        cart = cart.filter((x) => x.id !== id);
        saveCart(cart);
        renderCart();
      })
    );
  };

  const addToCart = (product) => {
    const id = product.getAttribute("data-id");
    const name = product.getAttribute("data-name");
    const price = Number(product.getAttribute("data-price") || "0");
    if (!id || !name || !Number.isFinite(price)) return;
    const existing = cart.find((x) => x.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, name, price, qty: 1 });
    saveCart(cart);
    renderCart();
    openModal("cart");
  };

  $$("[data-add-to-cart]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const card = btn.closest("[data-product]");
      if (card) addToCart(card);
    })
  );

  // Cart modal open
  $$("[data-open-cart]").forEach((b) =>
    b.addEventListener("click", () => {
      renderCart();
      openModal("cart");
    })
  );

  // Close modals
  $$("[data-close-modal]").forEach((b) => b.addEventListener("click", closeAllModals));
  $$("[data-modal]").forEach((m) =>
    m.addEventListener("click", (e) => {
      const target = e.target;
      if (target && target.matches && target.matches(".modal-backdrop")) closeAllModals();
    })
  );
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeAllModals());

  // Contact form (demo)
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      alert(
        "Grazie! Messaggio ricevuto (demo). Se vuoi, collego il form a email o WhatsApp."
      );
      contactForm.reset?.();
    });
  }

  // Booking form -> prepare email
  const bookingForm = document.getElementById("booking-form");
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(bookingForm);
      const name = String(data.get("name") || "");
      const phone = String(data.get("phone") || "");
      const type = String(data.get("type") || "");
      const date = String(data.get("date") || "");
      const time = String(data.get("time") || "");
      const note = String(data.get("note") || "");

      const subject = `Prenotazione allenamento - ${name}`;
      const body = [
        "Richiesta prenotazione (Iron Core Studio)",
        "",
        `Nome: ${name}`,
        `Telefono: ${phone}`,
        `Tipo: ${type}`,
        `Data: ${date}`,
        `Ora: ${time}`,
        note ? `Note: ${note}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      // Sostituisci email/telefono reali quando li hai
      const mailto = `mailto:info@ironcorestudio.it?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      closeAllModals();
      bookingForm.reset?.();
    });
  }

  // Checkout form -> prepare email with cart
  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (cart.length === 0) {
        alert("Il carrello è vuoto.");
        return;
      }
      const data = new FormData(checkoutForm);
      const name = String(data.get("name") || "");
      const email = String(data.get("email") || "");
      const lines = cart.map((it) => `- ${it.name} x${it.qty} (${money(it.price)})`);
      const subject = `Ordine programmi online - ${name}`;
      const body = [
        "Nuovo ordine (demo) - Iron Core Studio",
        "",
        `Nome: ${name}`,
        `Email: ${email}`,
        "",
        "Prodotti:",
        ...lines,
        "",
        `Totale: ${money(cartTotal())}`,
      ].join("\n");

      const mailto = `mailto:info@ironcorestudio.it?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;

      cart = [];
      saveCart(cart);
      renderCart();
      closeAllModals();
      checkoutForm.reset?.();
    });
  }

  // Initial render
  renderCart();

  // Nota: le immagini risultati usano nomi file reali.
  // Se non si vedono, verificare che i nomi file coincidano (spazi/maiuscole).
});

