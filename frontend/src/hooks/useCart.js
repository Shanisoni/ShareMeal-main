import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'cart';
const MAX_QUANTITY = 10;

/** How many of this food one order can have. */
export const maxQuantity = food =>
  Math.min(MAX_QUANTITY, food.portions ?? MAX_QUANTITY);

const readSavedItems = () => {
  try {
    const items = JSON.parse(localStorage.getItem(CART_KEY))?.items;
    return Array.isArray(items) ? items.filter(item => item?.food?.id) : [];
  } catch {
    return [];
  }
};

const withQuantity = (food, quantity) => ({
  food,
  quantity,
  price: food.price * quantity,
});

const sum = numbers => numbers.reduce((total, number) => total + number, 0);

export default function CartProvider({ children }) {
  const [items, setItems] = useState(readSavedItems);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify({ items }));
  }, [items]);

  const removeFromCart = foodId =>
    setItems(old => old.filter(item => item.food.id !== foodId));

  const changeQuantity = ({ food }, quantity) =>
    setItems(old =>
      old.map(item =>
        item.food.id === food.id ? withQuantity(food, quantity) : item
      )
    );

  const addToCart = food =>
    setItems(old => {
      const existing = old.find(item => item.food.id === food.id);
      if (!existing) return [...old, withQuantity(food, 1)];
      const quantity = Math.min(existing.quantity + 1, maxQuantity(food));
      return old.map(item =>
        item === existing ? withQuantity(food, quantity) : item
      );
    });

  const clearCart = () => setItems([]);

  const cart = {
    items,
    totalPrice: sum(items.map(item => item.price)),
    totalCount: sum(items.map(item => item.quantity)),
  };

  return (
    <CartContext.Provider
      value={{ cart, removeFromCart, changeQuantity, addToCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
