# Redux 生态系统使用指南

本指南旨在帮助初学者理解项目中使用的 Redux 相关技术栈，包括 **@reduxjs/toolkit** (官方推荐工具集), **react-redux** (React 绑定库), 和 **redux-persist** (状态持久化)。

---

## 1. @reduxjs/toolkit (RTK)

RTK 是官方推荐的编写 Redux 逻辑的标准方式。它解决了 Redux 早期配置复杂、样板代码多等问题。

### 核心概念与 API

#### 1.1 `configureStore`
用于创建 Redux Store（仓库）。
- **作用**: 自动合并 Reducers，添加默认中间件（如 redux-thunk），并开启 Redux DevTools 扩展。
- **用法**:
  ```javascript
  import { configureStore } from '@reduxjs/toolkit';
  import rootReducer from './reducers';

  const store = configureStore({
    reducer: rootReducer,
    // middleware: ... (可选)
  });
  ```

#### 1.2 `createSlice`
用于创建一个“切片”（Slice），包含初始状态、Action Creators 和 Reducers。
- **优势**: 内部使用 `Immer` 库，允许你**直接修改** state（看起来像可变代码），它会自动转换为安全的不可变更新。
- **用法**:
  ```javascript
  import { createSlice } from '@reduxjs/toolkit';

  const counterSlice = createSlice({
    name: 'counter',
    initialState: { value: 0 },
    reducers: {
      increment: state => {
        state.value += 1; // 直接修改！Immer 会处理它
      },
      decrement: state => {
        state.value -= 1;
      }
    }
  });

  export const { increment, decrement } = counterSlice.actions;
  export default counterSlice.reducer;
  ```

#### 1.3 `createAsyncThunk`
用于处理异步逻辑（如 API 请求）。
- **作用**: 自动生成 pending (进行中), fulfilled (成功), rejected (失败) 三种 Action 类型。
- **用法**:
  ```javascript
  export const fetchUser = createAsyncThunk(
    'users/fetchById',
    async (userId, thunkAPI) => {
      const response = await userAPI.fetchById(userId);
      return response.data;
    }
  );

  // 在 Slice 中处理
  extraReducers: (builder) => {
    builder.addCase(fetchUser.fulfilled, (state, action) => {
      state.users.push(action.payload);
    });
  }
  ```

#### 1.4 RTK Query (`createApi`)
一个强大的数据获取和缓存工具，旨在简化从服务器加载数据的常见情况。
- **特点**: 自动缓存、自动重试、轮询、并行查询等。
- **用法**: 见项目中的 `src/features/api/apiSlice.js`。

---

## 2. react-redux

官方的 React UI 绑定库，用于让 React 组件访问 Redux Store。

### 核心 API

#### 2.1 `<Provider>`
组件，通常包裹在应用的最外层。
- **作用**: 使得内部所有组件都能访问到 Redux Store。
- **用法**:
  ```javascript
  <Provider store={store}>
    <App />
  </Provider>
  ```

#### 2.2 `useSelector` (Hook)
- **作用**: 从 Redux Store 中读取数据。
- **特点**: 当读取的数据发生变化时，组件会自动重新渲染。
- **用法**:
  ```javascript
  const count = useSelector(state => state.counter.value);
  ```

#### 2.3 `useDispatch` (Hook)
- **作用**: 获取 `dispatch` 函数，用于向 Store 发送 Action（触发状态更新）。
- **用法**:
  ```javascript
  const dispatch = useDispatch();
  dispatch(increment());
  ```

---

## 3. redux-persist

用于将 Redux 状态持久化到存储引擎（通常是 localStorage 或 AsyncStorage）中，以便在页面刷新后保留状态。

### 核心 API

#### 3.1 `persistReducer`
- **作用**: 创建一个增强版的 Reducer，它会自动处理状态的保存和恢复。
- **配置**: 需要指定 `key` (存储键名) 和 `storage` (存储引擎)。

#### 3.2 `persistStore`
- **作用**: 创建一个 Persistor 对象，用于控制持久化过程（如暂停、恢复、清除）。

#### 3.3 `<PersistGate>`
- **作用**: 延迟 UI 渲染，直到持久化的状态从存储中恢复完成。防止页面加载时出现状态闪烁。
- **用法**:
  ```javascript
  <PersistGate loading={<Loading />} persistor={persistor}>
    <App />
  </PersistGate>
  ```

---

## 4. 最佳实践总结

1.  **Immutability (不可变性)**: Redux 依赖不可变更新。RTK 的 `createSlice` 让你能写“可变”代码，但切记这是因为 Immer 的存在。不要在 `createSlice` 外部直接修改 state。
2.  **单一数据源**: 尽量将全局状态放在 Redux Store 中，局部 UI 状态（如弹窗开关）仍可用 `useState`。
3.  **Selector**: 尽量通过 Selector 读取数据，如果计算逻辑复杂，使用 `createSelector` 创建记忆化 Selector 以提升性能。
4.  **Feature Folders**: 按照功能特性（如 auth, posts）组织文件结构，将 slice, thunks, selectors 放在一起。
