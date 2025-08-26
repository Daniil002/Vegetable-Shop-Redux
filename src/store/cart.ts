import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "../types/product";

export interface CartItem {
  // каждый элемент корзины - это CartItem
  // product - сам товар
  // count - его колличество
  product: Product;
  count: number;
}

interface CartState {
  // массив всех товраов
  items: CartItem[];
  totalPrice: number; // итоговая сумма корзины
}

const initialState: CartState = {
  items: [],
  totalPrice: 0,
};

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    cartAdd(state, action: PayloadAction<Product>) {
      const existingItem = state.items.find(
        (item) => item.product.id === action.payload.id
      );

      if (existingItem) {
        existingItem.count++;
      } else {
        // создаем новое поле product и кладем его в объект с {... count}
        state.items.push({ product: action.payload, count: 1 });
      }

      // Обновляем итоговую сумму корзины
      state.totalPrice = state.items.reduce(
        (sum, item) => sum + item.product.price * item.count,
        0
      );
    },

    increaseItem(state, action: PayloadAction<Product>) {
      // ищем товар в корзине
      const existingItem = state.items.find(
        (item) => item.product.id === action.payload.id
      );

      if (existingItem) {
        // если есть — просто увеличиваем count
        existingItem.count++;
      } else {
        // если нет — добавляем новый объект с count = 1
        state.items.push({ product: action.payload, count: 1 });
      }

      // обновляем итоговую сумму корзины
      state.totalPrice = state.items.reduce(
        (sum, item) => sum + item.product.price * item.count,
        0
      );
    },

    decreaseItem(state, action: PayloadAction<number>) {
      const existingItem = state.items.find(
        (item) => item.product.id === action.payload
      );
      if (existingItem) {
        if (existingItem.count > 1) {
          // Если count > 1 — просто уменьшаем
          existingItem.count--;
        } else {
          // Если count = 1 — удаляем товар из корзины
          state.items = state.items.filter(
            (item) => item.product.id !== action.payload
          );
        }
      }
      state.totalPrice = state.items.reduce(
        (sum, item) => sum + item.product.price * item.count,
        0
      );
    },
  },
});

export const { cartAdd, increaseItem, decreaseItem } = cartSlice.actions;

// Редьюсер для регистрации в store
export default cartSlice.reducer;
