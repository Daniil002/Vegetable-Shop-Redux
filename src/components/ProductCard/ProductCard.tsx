import style from "./ProductCard.module.css";
import { ActionIcon, Button } from "@mantine/core";
import { BsCart2 } from "react-icons/bs";
import { useDispatch, useSelector } from "react-redux";
import { cartAdd, increaseItem, decreaseItem } from "../../store/cart";

import type { Product } from "../../types/product";
import type { RootState } from "../../store/store";


// import placeholderImg from "../../assets/cart_empty.png"; // Заглушка изображения

const ProductCard = ({ product } : {product: Product}) => {
  const dispatch = useDispatch();
  const count = useSelector((state: RootState) => {
    return state.cart.items.find(i => i.product.id === product.id)
  })

  return (
    <div className={style.cardContainer}>
      <img src={product.image} alt="Product" className={style.cardImg} />

      <div className={style.cardCountItems}>
        <h3 className={style.cardTitle}>{product.name}</h3>

        <div className={style.cardControls}>
          <ActionIcon
            variant="filled"
            aria-label="Decrease"
            className={style.cardIcon}
            onClick={() => dispatch(decreaseItem(product.id))}
          >
            -
          </ActionIcon>

          <span className={style.counterValue}>{count ? count.count : 0}</span>

          <ActionIcon
            variant="filled"
            aria-label="Increase"
            className={style.cardIcon}
            onClick={() => {console.log("Dispatching increaseItem with type:", typeof product.id, product.id);dispatch(increaseItem(product))}}
          >
            +
          </ActionIcon>
        </div>
      </div>

      <div className={style.cardPriceButton}>
        <p className={style.cardPrice}>{product.price} ₽</p>
        <Button
          variant="filled"
          size="xs"
          radius="md"
          className={style.cardAddButton}
          onClick={() => dispatch(cartAdd(product))}
        >
          Add to Cart <BsCart2 className={style.buttonImg} />
        </Button>
      </div>
    </div>
  );
};

export default ProductCard;
