import style from "./Cart.module.css";
import { ActionIcon } from "@mantine/core";
import cartEmpty from "../../assets/cart_empty.png";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../../store/store";
import { decreaseItem, increaseItem } from "../../store/cart";

const Cart = () => {
  // Достаём товары и итоговую сумму из Redux
  const items = useSelector((state: RootState) => state.cart.items);
  const total = useSelector((state: RootState) => state.cart.totalPrice);
  const dispatch = useDispatch();
  return (
    <div className={style.cartContainer}>
      {/* Показать заглушку, если корзина пустая */}
      {items.length === 0 && (
        <div className={style.emptyCart}>
          <img
            className={style.emptyCartImg}
            src={cartEmpty}
            alt="Empty cart"
          />
          <p>Your cart is empty!</p>
        </div>
      )}

      {/* Отображаем товары корзины */}
      {items.map((item) => (
        <div className={style.cartItem} key={item.product.id}>
          <img
            className={style.cartItemImg}
            src={item.product.image}
            alt={item.product.name}
          />
          <div className={style.cartItemContainer}>
            <h3 className={style.cardTitle}>{item.product.name}</h3>
            <p className={style.cardPrice}>{item.product.price} ₽</p>
          </div>

          <div className={style.cardControls}>
            <ActionIcon
              variant="filled"
              aria-label="Decrease"
              className={style.cardIcon}
              onClick={() => dispatch(decreaseItem(item.product.id))}
            >
              -
            </ActionIcon>

            <span className={style.counterValue}>{item.count}</span>

            <ActionIcon
              variant="filled"
              aria-label="Increase"
              className={style.cardIcon}
              onClick={() => dispatch(increaseItem(item.product))}
            >
              +
            </ActionIcon>
          </div>
        </div>
      ))}

      {/* Итоговая сумма */}
      <div className={style.cartTotalSum}>
        <p>Total</p>
        <p>{total} ₽</p>
      </div>
    </div>
  );
};

export default Cart;
