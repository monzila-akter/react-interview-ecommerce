/* eslint-disable react/react-in-jsx-scope */
import { useEffect, useState } from "react";

/** ====== Helpers ====== */
const getCart = () => {
  try {
    const raw = localStorage.getItem("wb_cart");
    return raw ? JSON.parse(raw) : null; // { item, qty }
  } catch {
    return null;
  }
};
const setCart = (payload) => localStorage.setItem("wb_cart", JSON.stringify(payload));
const clearCart = () => localStorage.removeItem("wb_cart");

const Cart = () => {
  const [cart, setCartState] = useState(getCart());

  useEffect(() => {
    setCartState(getCart());
  }, []);

  const inc = () => {
    if (!cart) return;
    const qty = Math.min((cart.qty || 1) + 1, 99);
    const updated = { ...cart, qty };
    setCart(updated);
    setCartState(updated);
    // Trigger cart count update event for navigation
    window.dispatchEvent(new Event('cartUpdated'));
  };
  
  const dec = () => {
    if (!cart) return;
    const qty = Math.max((cart.qty || 1) - 1, 1);
    const updated = { ...cart, qty };
    setCart(updated);
    setCartState(updated);
    // Trigger cart count update event for navigation
    window.dispatchEvent(new Event('cartUpdated'));
  };
  
  const remove = () => {
    clearCart();
    setCartState(null);
    alert("Cart item removed.");
    // Trigger cart count update event for navigation
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const handleCheckout = () => {
  if (!cart) {
    alert("Your cart is empty!");
    return;
  }
  
  // Store checkout data in localStorage for the checkout page
  localStorage.setItem('checkout_data', JSON.stringify({
    cartData: cart,
    currency: "bdt",
    total: subtotal
  }));
  
  // Navigate to checkout page - try multiple methods for compatibility
  try {
    // Method 1: Try React Router if available
    if (window.history && window.history.pushState) {
      window.history.pushState({}, '', '/checkout'); // Changed from '/cart/checkout' to '/checkout'
      // Trigger a popstate event to notify React Router
      window.dispatchEvent(new PopStateEvent('popstate'));
    } else {
      // Method 2: Fallback to window.location
      window.location.href = '/checkout'; // Changed from '/cart/checkout' to '/checkout'
    }
  } catch (error) {
    // Method 3: Final fallback
    window.location.assign('/checkout'); // Changed from '/cart/checkout' to '/checkout'
  }
  
  console.log('Proceeding to checkout with data:', {
    cartData: cart,
    currency: "bdt",
    total: subtotal
  });
};

  const subtotal = cart ? (cart.item.discount_price || cart.item.regular_price || 0) * (cart.qty || 1) : 0;
  const unitPrice = cart ? (cart.item.discount_price || cart.item.regular_price || 0) : 0;

  return (
    <div className="m-mt_16px">
      <h1 className="text-sm text-start md:text-text_xl lg:py-0 font-bold">
        Cart
      </h1>
      <div className="pt-p_16px">
        <div className="lg:flex items-start gap-3">
          <div className="w-full lg:w-[58%] bg-white border-2">
            <table className=" overflow-x-auto  w-full">
              <thead>
                <tr className="border-b-4 border-gray-300">
                  <th className="text-[14.4px] w-6/12 font-bold p-[7px] text-black">
                    Course
                  </th>
                  <th className="text-[14.4px] font-bold p-[7px] text-black">
                    Price
                  </th>
                  <th className="text-[14.4px] font-bold p-[7px] text-black">
                    Quantity
                  </th>
                  <th className="text-[14.4px] font-bold p-[7px] text-black">
                    Sub Total
                  </th>
                </tr>
              </thead>

              <tbody className="overflow-x-auto ">
                {cart ? (
                  <tr className="border-b border-gray-300 overflow-x-auto">
                    <td>
                      <div className="flex items-center justify-center ">
                        <div className="w-[20%] text-center flex items-center justify-center ">
                          <svg 
                            className="text-xl hover:text-footer_color cursor-pointer w-5 h-5"
                            onClick={remove}
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </div>
                        <div className="flex flex-col text-center justify-center items-center py-2  w-[80%]">
                          <div className="mask">
                            <img
                              className="h-[40px] w-[70px]"
                              src={cart.item.image}
                              alt="Course"
                              onError={(e) => {
                                e.target.src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=360&fit=crop&auto=format";
                              }}
                            />
                          </div>
                          <p className="text-[14.4px] px-[7px] text-center flex ">
                            {cart.item.name} <span className="hidden lg:flex ">- {cart.item.trainer}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-[14.4px] font-bold p-[7px] text-black text-center">
                        ৳{unitPrice.toLocaleString()}
                      </p>
                    </td>
                    <td>
                      <div className="flex justify-center">
                        <div className="border">
                          <button
                            className="px-4 w-[30px] font-bold font_standard my-1.5"
                            onClick={dec}
                          >
                            -
                          </button>
                        </div>
                        <div className="border-y">
                          <input
                            type="number"
                            className="font-bold w-[30px] lg:w-[60px] font_standard px-2 text-center mx-auto h-full"
                            value={cart.qty || 1}
                            onChange={(e) => {
                              const val = Math.max(1, Math.min(99, Number(e.target.value) || 1));
                              const updated = { ...cart, qty: val };
                              setCart(updated);
                              setCartState(updated);
                              // Trigger cart count update event for navigation
                              window.dispatchEvent(new Event('cartUpdated'));
                            }}
                          />
                        </div>
                        <div className="border">
                          <button
                            className="px-4 w-[30px] font-bold font_standard my-1.5"
                            onClick={inc}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-[14.4px] font-bold p-[7px] text-black text-center">
                        ৳{subtotal.toLocaleString()}
                      </p>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={4} className="text-center py-6">
                      Cart is empty.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="lg:w-[41%] bg-white border-2 ">
            <div className="px-[30px]">
              <h2 className="font-bold text-start text-text_medium pt-2 pb-1 border-b-2 border-black">
                Cart Summary
              </h2>
              <div className="py-3 flex justify-between border-b border-gray-300">
                <p className="text-black font-bold">Total Price</p>
                <p className="text-black font-bold">৳{subtotal.toLocaleString()}</p>
              </div>

              <button
                onClick={handleCheckout}
                className="font-medium text-black mb-2 border-2 hover:bg-[#D2C5A2] duration-300 py-2 px-4  block text-center mx-auto w-full"
              >
                PROCEED TO CHECKOUT
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Export a cart counter hook that can be used in navigation
export const useCartCount = () => {
  const [cartCount, setCartCount] = useState(0);

  const updateCartCount = () => {
    try {
      const cart = localStorage.getItem("wb_cart");
      const cartData = cart ? JSON.parse(cart) : null;
      setCartCount(cartData ? cartData.qty || 1 : 0);
    } catch {
      setCartCount(0);
    }
  };

  useEffect(() => {
    // Initial count
    updateCartCount();

    // Listen for cart updates
    const handleCartUpdate = () => {
      updateCartCount();
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    window.addEventListener('storage', handleCartUpdate);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
      window.removeEventListener('storage', handleCartUpdate);
    };
  }, []);

  return cartCount;
};

export default Cart;