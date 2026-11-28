import {
  getLocalStorage,
  setLocalStorage,
  updateCartCount,
  renderListWithTemplate,
  escapeHtml,
} from "./utils.mjs";

const WISHLIST_KEY = "so-wishlist";
const CART_KEY = "so-cart";

export default class Wishlist {
  constructor(shoppingCart) {
    this.shoppingCart = shoppingCart;
    this.wishlistElement = document.querySelector(".wishlist-list");
    this.wishlistItems = this.loadWishlist();

    if (this.wishlistElement) {
      this.wishlistElement.addEventListener("click", (event) => {
        const moveBtn = event.target.closest(".wishlist-card__move");
        const removeBtn = event.target.closest(".wishlist-card__remove");

        if (moveBtn) {
          this.moveToCart(moveBtn.dataset.id);
        } else if (removeBtn) {
          this.removeItem(removeBtn.dataset.id);
        }
      });
    }
  }

  loadWishlist() {
    const raw = getLocalStorage(WISHLIST_KEY);
    const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    return list.filter(Boolean);
  }

  saveWishlist() {
    setLocalStorage(WISHLIST_KEY, this.wishlistItems);
  }

  removeItem(itemId) {
    this.wishlistItems = this.wishlistItems.filter(
      (item) => String(item.Id) !== String(itemId),
    );
    this.saveWishlist();
    this.renderWishlist();
  }

  moveToCart(itemId) {
    const index = this.wishlistItems.findIndex(
      (item) => String(item.Id) === String(itemId),
    );
    if (index === -1) return;

    const [itemToMove] = this.wishlistItems.splice(index, 1);
    this.saveWishlist();

    const rawCart = getLocalStorage(CART_KEY);
    const cartItems = (Array.isArray(rawCart) ? rawCart : []).filter(Boolean);
    const existing = cartItems.find(
      (prod) => String(prod.Id) === String(itemToMove.Id),
    );

    if (existing) {
      existing.Quantity = (Number(existing.Quantity) || 1) + 1;
    } else {
      cartItems.push({ ...itemToMove, Quantity: 1 });
    }

    setLocalStorage(CART_KEY, cartItems);

    if (this.shoppingCart) {
      this.shoppingCart.cartItems = cartItems.map((prod) => ({
        ...prod,
        Quantity: Number(prod.Quantity) || 1,
      }));
      this.shoppingCart.renderCartContents();
    }

    updateCartCount();
    this.renderWishlist();
  }

  renderWishlist() {
    if (!this.wishlistElement) return;
    this.wishlistItems = this.loadWishlist();

    if (this.wishlistItems.length === 0) {
      this.wishlistElement.innerHTML = `<li class="wishlist-empty"><p>Your wish list is empty.</p></li>`;
      return;
    }

    renderListWithTemplate(
      (item) => this.wishlistItemTemplate(item),
      this.wishlistElement,
      this.wishlistItems,
      "afterbegin",
      true,
    );
  }

  wishlistItemTemplate(item) {
    const price = Number(item.FinalPrice) || 0;
    const image = item.Images?.PrimaryMedium || item.Image || "";
    const colorName = item.Colors?.[0]?.ColorName || "";
    const link = `/product_pages/?product=${encodeURIComponent(item.Id)}`;
    const safeName = escapeHtml(item.Name ?? "");

    return `<li class="cart-card divider">
      <a href="${link}" class="cart-card__image">
        <img src="${image}" alt="${safeName}" />
      </a>
      <a href="${link}" class="cart-card__name-link">
        <h2 class="card__name">${safeName}</h2>
      </a>
      <p class="cart-card__color">${escapeHtml(colorName)}</p>
      <p class="cart-card__price">$${price.toFixed(2)}</p>
      <div class="wishlist-card__actions">
        <button type="button" class="wishlist-card__move" data-id="${item.Id}">Move to Cart</button>
        <button type="button" class="wishlist-card__remove" data-id="${item.Id}" aria-label="Remove ${safeName} from wish list">Remove</button>
      </div>
    </li>`;
  }
}