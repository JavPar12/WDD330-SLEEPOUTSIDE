import { loadHeaderFooter, updateCartCount } from "./utils.mjs";
import ShoppingCart from "./ShoppingCart.mjs";
import Wishlist from "./Wishlist.mjs";

const shoppingCart = new ShoppingCart();
const wishlist = new Wishlist(shoppingCart);

async function init() {
  await loadHeaderFooter();
  updateCartCount();
  shoppingCart.renderCartContents();
  wishlist.renderWishlist();
}

init();