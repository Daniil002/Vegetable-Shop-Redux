# 🥬 Vegetable Shop - Интернет-магазин овощей

## 📋 Описание проекта

Vegetable Shop - это современное веб-приложение для покупки овощей, построенное на React с использованием TypeScript, Redux Toolkit для управления состоянием и Mantine UI для интерфейса. Приложение демонстрирует полный цикл работы интернет-магазина: от загрузки товаров до управления корзиной.

## 🏗️ Архитектура проекта

### Технологический стек
- **Frontend**: React 19.1.0 + TypeScript
- **State Management**: Redux Toolkit + React Redux
- **UI Framework**: Mantine Core 8.2.1
- **Icons**: React Icons 5.5.0
- **Build Tool**: Vite 7.1.1
- **Testing**: Vitest + Testing Library

### Структура проекта
```
src/
├── components/          # React компоненты
│   ├── Header/         # Шапка с логотипом и кнопкой корзины
│   ├── Catalog/        # Каталог товаров
│   ├── ProductCard/    # Карточка отдельного товара
│   ├── Cart/          # Компонент корзины
│   └── AddToCartButton/ # Кнопка "В корзину"
├── store/              # Redux store и слайсы
│   ├── store.ts        # Конфигурация Redux store
│   ├── products.ts     # Слайс для управления товарами
│   └── cart.ts         # Слайс для управления корзиной
├── types/              # TypeScript типы
│   ├── product.ts      # Типы для товаров
│   └── cart.ts         # Типы для корзины
└── assets/             # Статические ресурсы
```

## 🔄 Логика работы приложения

### 1. Инициализация и загрузка данных

#### Процесс загрузки товаров:
```typescript
// App.tsx - useEffect запускает загрузку при монтировании
useEffect(() => {
  dispatch(loadProductsList() as any);
}, [dispatch]);
```

**Последовательность действий:**
1. **App Component mounts** → React монтирует компонент
2. **useEffect срабатывает** → Вызывает `dispatch(loadProductsList())`
3. **Redux Thunk loadProductsList выполняется:**
   - `dispatch(productRequested())` → `isLoading = true`
   - `fetch(...)` → Запрос к API за данными
   - `dispatch(productReceived(data))` → Сохранение товаров в store
   - Или `dispatch(productRequestFailed(error))` → Обработка ошибки

#### API интеграция:
```typescript
// products.ts - загрузка с внешнего API
const res = await fetch(
  "https://res.cloudinary.com/sivadass/raw/upload/v1535817394/json/products.json"
);
```

### 2. Управление состоянием (Redux Store)

#### Структура состояния:
```typescript
// store/store.ts - конфигурация store
export const store = configureStore({
  reducer: {
    products: productsReducer,  // Управление товарами
    cart: cartReducer,         // Управление корзиной
  },
});
```

#### Products Slice (Управление товарами):
```typescript
interface IProductStore {
  entities: Product[];        // Массив товаров
  isLoading: boolean;         // Статус загрузки
  error: string | null;       // Ошибки
  lastFetch: string | null;   // Время последней загрузки
}
```

**Actions:**
- `productRequested()` - Начало загрузки
- `productReceived(data)` - Успешная загрузка
- `productRequestFailed(error)` - Ошибка загрузки

#### Cart Slice (Управление корзиной):
```typescript
interface CartState {
  items: CartItem[];          // Товары в корзине
  totalPrice: number;         // Общая стоимость
}

interface CartItem {
  product: Product;           // Информация о товаре
  count: number;              // Количество
}
```

**Actions:**
- `cartAdd(product)` - Добавление товара в корзину
- `increaseItem(product)` - Увеличение количества
- `decreaseItem(productId)` - Уменьшение количества

### 3. Компонентная архитектура

#### App.tsx - Главный компонент
```typescript
function App() {
  const dispatch = useDispatch();
  const { entities: products, isLoading, error } = useSelector(
    (state: RootState) => state.products
  );

  useEffect(() => {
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
```

**Логика:**
- Получает данные из Redux store через `useSelector`
- Отображает состояние загрузки и ошибки
- Передает товары в компонент Catalog

#### Header.tsx - Шапка приложения
```typescript
function Header() {
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  
  return (
    <header className={style.header}>
      <img src={logo} alt="" />
      <AddToCartButton onClick={() => setModalOpen(!modalOpen)} />
      {modalOpen && <Cart />}
    </header>
  );
}
```

**Логика:**
- Управляет состоянием модального окна корзины
- Отображает логотип и кнопку корзины
- Показывает/скрывает компонент Cart

#### Catalog.tsx - Каталог товаров
```typescript
const Catalog = ({ products }) => {
  return (
    <>
      <h1 className={style.catalog}>Catalog</h1>
      <div className={style.grid}>
        {products.map((product) => {
          return <ProductCard key={product.id} product={product} />;
        })}
      </div>
    </>
  );
};
```

**Логика:**
- Принимает массив товаров как props
- Отображает заголовок "Catalog"
- Рендерит ProductCard для каждого товара

#### ProductCard.tsx - Карточка товара
```typescript
const ProductCard = ({ product } : {product: Product}) => {
  const dispatch = useDispatch();
  const count = useSelector((state: RootState) => {
    return state.cart.items.find(i => i.product.id === product.id)
  })

  return (
    <div className={style.cardContainer}>
      <img src={product.image} alt="Product" />
      <h3>{product.name}</h3>
      
      <div className={style.cardControls}>
        <ActionIcon onClick={() => dispatch(decreaseItem(product.id))}>-</ActionIcon>
        <span>{count ? count.count : 0}</span>
        <ActionIcon onClick={() => dispatch(increaseItem(product))}>+</ActionIcon>
      </div>
      
      <p>{product.price} ₽</p>
      <Button onClick={() => dispatch(cartAdd(product))}>
        Add to Cart
      </Button>
    </div>
  );
};
```

**Логика:**
- Отображает информацию о товаре (изображение, название, цену)
- Показывает текущее количество товара в корзине
- Предоставляет кнопки для управления количеством (+/-)
- Кнопка "Add to Cart" для добавления товара

#### Cart.tsx - Корзина
```typescript
const Cart = () => {
  const items = useSelector((state: RootState) => state.cart.items);
  const total = useSelector((state: RootState) => state.cart.totalPrice);
  const dispatch = useDispatch();
  
  return (
    <div className={style.cartContainer}>
      {items.length === 0 && (
        <div className={style.emptyCart}>
          <img src={cartEmpty} alt="Empty cart" />
          <p>Your cart is empty!</p>
        </div>
      )}

      {items.map((item) => (
        <div className={style.cartItem} key={item.product.id}>
          <img src={item.product.image} alt={item.product.name} />
          <div>
            <h3>{item.product.name}</h3>
            <p>{item.product.price} ₽</p>
          </div>
          <div>
            <ActionIcon onClick={() => dispatch(decreaseItem(item.product.id))}>-</ActionIcon>
            <span>{item.count}</span>
            <ActionIcon onClick={() => dispatch(increaseItem(item.product))}>+</ActionIcon>
          </div>
        </div>
      ))}

      <div className={style.cartTotalSum}>
        <p>Total</p>
        <p>{total} ₽</p>
      </div>
    </div>
  );
};
```

**Логика:**
- Получает товары и общую сумму из Redux store
- Показывает заглушку при пустой корзине
- Отображает список товаров с возможностью изменения количества
- Показывает итоговую сумму

### 4. Бизнес-логика корзины

#### Добавление товара в корзину:
```typescript
cartAdd(state, action: PayloadAction<Product>) {
  const existingItem = state.items.find(
    (item) => item.product.id === action.payload.id
  );

  if (existingItem) {
    existingItem.count++;  // Увеличиваем количество если товар уже есть
  } else {
    state.items.push({ product: action.payload, count: 1 }); // Добавляем новый товар
  }

  // Пересчитываем общую сумму
  state.totalPrice = state.items.reduce(
    (sum, item) => sum + item.product.price * item.count,
    0
  );
}
```

#### Увеличение количества:
```typescript
increaseItem(state, action: PayloadAction<Product>) {
  const existingItem = state.items.find(
    (item) => item.product.id === action.payload.id
  );

  if (existingItem) {
    existingItem.count++;
  } else {
    state.items.push({ product: action.payload, count: 1 });
  }

  state.totalPrice = state.items.reduce(
    (sum, item) => sum + item.product.price * item.count,
    0
  );
}
```

#### Уменьшение количества:
```typescript
decreaseItem(state, action: PayloadAction<number>) {
  const existingItem = state.items.find(
    (item) => item.product.id === action.payload
  );
  
  if (existingItem) {
    if (existingItem.count > 1) {
      existingItem.count--;  // Уменьшаем количество
    } else {
      // Удаляем товар если количество = 1
      state.items = state.items.filter(
        (item) => item.product.id !== action.payload
      );
    }
  }
  
  state.totalPrice = state.items.reduce(
    (sum, item) => sum + item.product.price * item.count,
    0
  );
}
```

### 5. Типизация данных

#### Product Type:
```typescript
export type Product = {
    id: number;           // Уникальный идентификатор
    name: string;         // Название товара
    price: number;        // Цена
    image: string;        // URL изображения
    imageAlt?: string;    // Альтернативный текст (опционально)
    category: string;     // Категория товара
}
```

#### CartItem Type:
```typescript
export type CartItem = {
  id: number;             // ID товара
  name: string;           // Название
  price: number;          // Цена
  quantity: number;       // Количество
  image: string;          // Изображение
}
```

### 6. Поток данных (Data Flow)

1. **Инициализация:**
   ```
   App mounts → useEffect → dispatch(loadProductsList) → Redux Thunk → API → Store update → Re-render
   ```

2. **Добавление в корзину:**
   ```
   User clicks "Add to Cart" → dispatch(cartAdd) → Redux reducer → Store update → Components re-render
   ```

3. **Изменение количества:**
   ```
   User clicks +/- → dispatch(increaseItem/decreaseItem) → Redux reducer → Store update → Components re-render
   ```

4. **Открытие корзины:**
   ```
   User clicks cart button → setModalOpen(true) → Cart component renders → useSelector gets cart data
   ```

### 7. Особенности реализации

#### Обработка ошибок:
- Try-catch блоки в async функциях
- Отображение ошибок пользователю
- Graceful degradation при сбоях API

#### Оптимизация производительности:
- Использование React.memo для компонентов
- Селекторы для извлечения данных из store
- Ленивая загрузка компонентов

#### UX особенности:
- Индикаторы загрузки
- Пустые состояния (empty cart)
- Модальные окна для корзины
- Responsive дизайн

## 🚀 Запуск проекта

### Установка зависимостей:
```bash
npm install
```

### Запуск в режиме разработки:
```bash
npm run dev
```

### Сборка для продакшена:
```bash
npm run build
```

### Запуск тестов:
```bash
npm test
```

## 📁 Структура файлов

```
Vegetable-Shop-main/
├── public/                 # Статические файлы
├── src/
│   ├── components/         # React компоненты
│   │   ├── AddToCartButton/
│   │   ├── Cart/
│   │   ├── Catalog/
│   │   ├── Header/
│   │   └── ProductCard/
│   ├── store/              # Redux store
│   │   ├── cart.ts
│   │   ├── products.ts
│   │   └── store.ts
│   ├── types/              # TypeScript типы
│   │   ├── cart.ts
│   │   └── product.ts
│   ├── assets/             # Изображения и ресурсы
│   ├── App.tsx             # Главный компонент
│   └── main.tsx            # Точка входа
├── package.json            # Зависимости и скрипты
└── README.md               # Документация
```

## 🎯 Основные функции

- ✅ Загрузка товаров с внешнего API
- ✅ Отображение каталога товаров
- ✅ Добавление товаров в корзину
- ✅ Управление количеством товаров
- ✅ Расчет общей стоимости
- ✅ Модальное окно корзины
- ✅ Обработка ошибок и состояний загрузки
- ✅ Responsive дизайн
- ✅ TypeScript типизация

## 🔧 Технические детали

### Redux Toolkit Features:
- **createSlice** - Автоматическая генерация actions и reducers
- **configureStore** - Настройка store с middleware
- **createAsyncThunk** - Асинхронные операции (через thunk pattern)

### React Patterns:
- **Custom Hooks** - Логика переиспользования
- **Component Composition** - Композиция компонентов
- **State Management** - Централизованное управление состоянием

### TypeScript Features:
- **Strict Typing** - Строгая типизация всех данных
- **Interface Definitions** - Определение интерфейсов
- **Generic Types** - Использование дженериков

Этот проект демонстрирует современные подходы к разработке React приложений с использованием Redux Toolkit для управления состоянием и TypeScript для типобезопасности.
