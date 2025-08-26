import "./App.css";
import Header from "./components/Header/Header";
import Catalog from "./components/Catalog/Catolog";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadProductsList } from "./store/products";
import type { RootState } from "./store/store"; // типизация стора

function App() {
  const dispatch = useDispatch();
  // entities: products — это переименование.
  // state - это весь Redux store
  // (state: RootState) => state.products - мы берём из этого объекта только кусок products
  const { entities: products, isLoading, error } = useSelector(
    (state: RootState) => state.products
    // const stateProducts = useSelector((state: RootState) => state.products);
    // const products = stateProducts.entities;
    // const isLoading = stateProducts.isLoading;
    // const error = stateProducts.error;
  );

  
  // useEffect — это хук, который запускает переданную функцию после рендера компонента.
  // Порядок такой:
  // React рендерит JSX - 2) монтирует в DOM - 3) потом вызывает функцию из useEffect.
  // Так мы не блокируем рендер сетью или тяжёлыми операциями.
  useEffect(() => {
    // loadProductsList() — это thunk (функция, возвращающая другую функцию).
    // Он внутри делает: dispatch(productRequested()), затем fetch(...), затем либо dispatch(productReceived(data)), либо dispatch(productRequestFailed(err)).
    // dispatch(...) — это функция из react-redux, которая отправляет экшены в Redux store.
    // Благодаря middleware redux-thunk dispatch умеет принимать не только обычные объекты-экшены, но и функции (thunk).
    // То есть dispatch(loadProductsList()) НЕ сразу меняет state; он запускает асинхронную логику: включает isLoading, делает fetch, потом кладёт данные или ошибку.
    // as any — грубый костыль для TypeScript, чтобы он не ругался, что в dispatch прилетела «не просто Action, а функция».
    
    dispatch(loadProductsList() as any);
  }, [dispatch]);

  return (
    <div>
      <Header />

      {isLoading && <p>Загрузка продуктов...</p>}
      {error && <p style={{ color: "red" }}>Ошибка: {error}</p>}

      {!isLoading && !error && <Catalog products={products} />}
    </div>
  );
}

export default App;
