import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Dispatch } from "redux";
import type { Product } from "../types/product";

interface IProductStore {
  // Типизация состояния этого слайса: товары, загрузка, ошибка, когда в последний раз получали
  entities: Product[];
  isLoading: boolean;
  error: string | null;
  lastFetch: string | null;
}

const initialState: IProductStore = {
  // Начальное состояние: пустой список товаров, загрузка выключена, ошибок нет.
  entities: [],
  isLoading: false,
  error: null,
  lastFetch: null,
};

export const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    // productRequested → включает загрузку и чистит ошибку.
    productRequested: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    productReceived: (state, action: PayloadAction<Product[]>) => {
      // productReceived → кладёт продукты в entities, выключает загрузку, запоминает время.
      // state — это массив товаров в Redux store
      // action — то что пришло нам из fetch то есть data
      state.entities = action.payload;  // кладём продукты в стор
      state.isLoading = false;
      state.lastFetch = new Date().toISOString();
    },
    productRequestFailed: (state, action: PayloadAction<string>) => {
      // productRequestFailed → выключает загрузку, кладёт текст ошибки.
      state.isLoading = false;
      state.error = action.payload;
    },
  },
});

const { reducer: productsReducer, actions } = productsSlice;
// reducer → функция редьюсера для Redux store
// actions → объект с автоматически созданными action creators
export const { productRequested, productReceived, productRequestFailed } = actions;

export const loadProductsList = () => async (dispatch: Dispatch) => {
  // создаем фун-ию что бы ее можно было использовать в компоненте через dispatch(loadProductsList())
  // 1.() => внешняя фун-ия без аргументов она вызывается в компоненте 
  // 2. внутри она возвращает асинхронную фун-ию , которая получает dispatch от Redux. Redux Thunk понимает, что если dispatch получил функцию, то он её выполнит
  try {
    // вызываем action creator productRequested. Redux создает action { type: "products/productRequested" }
    dispatch(productRequested());
    const res = await fetch(
      "https://res.cloudinary.com/sivadass/raw/upload/v1535817394/json/products.json"
    );
    if (!res.ok) throw new Error("Ошибка при загрузке продуктов!");
    const data = await res.json();
    // Отправляем action с полезной нагрузкой
    // type: "products/productReceived",
    // payload: data
    dispatch(productReceived(data));
  } catch (error: any) {
    dispatch(productRequestFailed(error.message));
  }
};

export default productsReducer;


// App Component mounts
//         │
//         ▼
// useEffect(() => dispatch(loadProductsList()))
//         │
//         ▼
// Thunk loadProductsList:
//   dispatch(productRequested()) → isLoading = true
//         │
//         ▼
// fetch(...) → получаем data (массив продуктов)
//         │
//         ▼
// dispatch(productReceived(data)) → action.payload = data
//         │
//         ▼
// Reducer:
//   state.entities = action.payload
//   state.isLoading = false
//         │
//         ▼
// Redux Store обновлён
//         │
//         ▼
// useSelector в App получает новые products, isLoading, error
//         │
//         ▼
// React ререндерит JSX → Catalog отображает товары
