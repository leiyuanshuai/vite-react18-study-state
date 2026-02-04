## Redux Toolkit 架构说明（Demo）

> 本文基于本项目当前实现，帮助你理解在真实项目中如何用 RTK 组织复杂状态。

---

### 1. 顶层结构概览

- **入口 & 集成**
  - `src/main.jsx`：React 入口，集成 `Provider` + `PersistGate`
  - `src/App.jsx`：页面布局 & 业务组件拼装
- **状态层（Redux）**
  - `src/store/index.js`：全局 store、DevTools、中间件、持久化
  - `src/features/auth/authSlice.js`：认证相关状态
  - `src/features/posts/postsSlice.js`：文章列表 + 乐观更新
  - `src/features/comments/commentsSlice.js`：评论（按 post 维度拆分）+ 乐观更新
- **复用逻辑层（Custom Hooks）**
  - `src/hooks/useAuth.js`：登录登出逻辑封装
  - `src/hooks/usePosts.js`：posts 加载、缓存、乐观更新 & comments 关联加载
- **展示层（UI 组件）**
  - `src/components/Login.jsx`：认证 UI
  - `src/components/PostList.jsx`：文章列表 UI
  - `src/components/PostDetail.jsx`：文章详情 + 评论 UI

> 设计理念：**所有副作用和业务状态放在 slice / hooks，组件尽量只管「展示」和简单交互。**

---

### 2. Store 设计与持久化

文件：`src/store/index.js`

- 使用 `combineSlices` 组合各个 slice：

```js
const rootReducer = combineSlices(authSlice, postsSlice, commentsSlice)
```

- 使用 `redux-persist` 持久化 **auth**：

```js
const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'], // 只持久化认证信息
}
```

> 在真实项目中，**不要盲目持久化整个 state**，只持久化对「用户体验关键」且「大小可控」的部分（例如 token、主题、少量偏好设置）。

- 中间件：
  - 使用 `getDefaultMiddleware`，内含：
    - `redux-thunk`
    - Immer（允许在 reducer 里写「可变风格」）
    - 序列化检查（这里忽略了 `redux-persist` 相关 action）

---

### 3. Auth Slice：登录/登出 + Token 管理

文件：`src/features/auth/authSlice.js`

#### 3.1 状态形状

```js
const initialState = {
  user: null,
  token: null,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
}
```

拆分理由：

- `user`：后端返回的用户信息（可扩展为角色、权限等）
- `token`：认证凭证，**只在 Redux 层存一份**，并通过持久化保存在本地
- `status` + `error`：用于 UI 上展示 loading / 错误态

#### 3.2 异步登录流程

- 使用 `createAsyncThunk`：
  - `pending` → `status = 'loading'`
  - `fulfilled` → 写入 `user` & `token`
  - `rejected` → `status = 'failed'` + `error` 文案

> 实战建议：生产环境中登录接口可以返回「刷新 token」，并在单独 slice + thunk 里处理「自动刷新」和「过期登出」逻辑。

#### 3.3 退出登录

- 简单的 `logout` reducer，将 `user`、`token` 等全部清空。
- 因为 state 通过 `redux-persist` 持久化，登出后也会同步清空本地存储。

---

### 4. Posts Slice：异步加载 + 归一化 + 乐观更新

文件：`src/features/posts/postsSlice.js`

#### 4.1 状态形状

```js
const initialState = {
  entities: {}, // id -> post
  ids: [],
  status: 'idle',
  error: null,
  lastFetchedAt: null,
}
```

选择 **归一化结构（`ids + entities`）** 的原因：

- 更易于：
  - 更新某个 post（O(1) 定位）
  - 与 comments 建立关联（通过 id 互相引用）
  - 将来引入 RTK Query 或分页时，也能更平滑迁移

#### 4.2 异步获取 Posts

- `fetchPosts` 使用 `createAsyncThunk` 调用 JSONPlaceholder
- 成功时：
  - 把数组转换为 `ids` + `entities` 形式
  - 记录 `lastFetchedAt` 方便以后做缓存失效控制（例如「5 分钟内不再请求」）

#### 4.3 乐观更新标题

- Reducer 设计：
  - `updatePostTitleOptimistic`：先在本地修改 title，并标记 `_optimistic: true`
  - `confirmPostTitle`：模拟后端确认，去掉 `_optimistic`
  - `revertPostTitle`：如果失败，回滚为 `originalTitle`

> 模式总结：
> 1. **先改 Redux 状态**（立刻给用户反馈）
> 2. 再调用异步 API
> 3. 成功 → 确认；失败 → 回滚

这种模式在实际项目中常用于：

- 点赞 / 收藏
- 简单计数（如浏览量）
- 小型表单编辑

---

### 5. Comments Slice：按 Post 维度拆分的嵌套数据

文件：`src/features/comments/commentsSlice.js`

#### 5.1 状态形状

```js
const initialState = {
  byPostId: {},        // postId -> [comments]
  statusByPostId: {},  // postId -> status
  errorByPostId: {},   // postId -> error
}
```

这样拆分的优点：

- 不同 post 的加载状态互不影响（A 的评论加载失败并不影响 B）
- 易于控制每个 post 的缓存策略（例如「如果已经加载过，就不再请求」）

#### 5.2 按 Post 异步加载

- 使用 `createAsyncThunk(postId)`，在 `extraReducers` 中：
  - 通过 `action.meta.arg` 获得当前的 `postId`
  - 写入对应的 `statusByPostId[postId]` 和 `byPostId[postId]`

#### 5.3 乐观添加评论

流程与 posts 类似：

1. `addCommentOptimistic`：双向依赖最小化，只往 `byPostId[postId]` 里 push 一条带 `_optimistic` 的评论
2. 后续模拟 API 成功：
   - `confirmComment`：替换为「服务端返回的评论」（id 变化）
3. 如果失败：
   - `revertComment`：过滤掉临时评论

> 对于真实后端，一般会返回一个真正的 `id`，前端通过 `tempId` / `clientMutationId` 找到对应乐观数据做替换。

---

### 6. 自定义 Hooks：解耦组件与状态层

#### 6.1 `useAuth`

文件：`src/hooks/useAuth.js`

- 封装：
  - `useSelector(selectAuth)`
  - `useDispatch()` + `login`/`logout`
- 返回高层 API：

```js
const { user, token, status, error, isAuthenticated, login, logout } = useAuth()
```

> 组件只关心业务含义：「是否登录」「去登录」「退出登录」，而不关心 Redux 的具体实现细节。

#### 6.2 `usePosts` & `usePostDetail`

文件：`src/hooks/usePosts.js`

- `usePosts`：
  - **首屏自动加载** posts（`useEffect` + `ensurePostsLoaded`）
  - 提供：
    - `posts`, `status`, `error`, `lastFetchedAt`
    - `reloadPosts`
    - `optimisticUpdateTitle(post)`

- `usePostDetail(postId)`：
  - 负责：
    - 按 `postId` 加载 comments
    - 提供 `reloadComments` & `addComment`（含乐观更新）

> 在实际项目中，你可以把「数据获取逻辑」全部用 hooks 抽象出来，配合 RTK Query 或自定义 thunk，使组件完全无感知。

---

### 7. UI 组件：单向数据流示例

- `App.jsx`：拼装整体页面，并在 state 层与 UI 层之间起到「路由/协调」作用：
  - 左侧：`<Login />` 使用 `useAuth`
  - 右侧：`<PostList />` 使用 `usePosts`，选中某个 post 后通过回调 `setSelectedPost`
  - 右侧：`<PostDetail post={selectedPost} />` 使用 `usePostDetail`

> 这里演示了 **典型单向数据流**：
>
> 1. 子组件（PostList）→ 回调，将当前选中 post 通知父组件
> 2. 父组件持有 `selectedPost` 本地 state，再传给 PostDetail
>
> 这部分状态不需要进 Redux，因为它完全是「本页内部 UI 状态」，随时丢失也不会影响业务。

---

### 8. 性能与可维护性建议

1. **Selector 尽量用 `createSelector`**
   - 本 Demo 中 posts / comments 的部分选择器已经使用 `createSelector`，可以在实际项目中为复杂计算都加上 memo 化。
2. **按领域拆分 slices**
   - 而不是「一个大 reducer 管全部」，每个 slice 专注一个业务领域（auth / posts / comments）。
3. **UI 与状态分层**
   - 推荐模式：`slice + thunk`（状态 & 副作用） → `hooks`（组合与语义化） → `components`（展示）。
4. **逐步引入 RTK Query**
   - 当异步数据越来越多时，可以考虑用 RTK Query 接管「服务端数据」，把当前的 `fetchPosts` / `fetchCommentsByPost` 迁移过去，只保留「本地 UI 状态 & 乐观更新逻辑」在 slice 内。

---

### 9. 后续可以尝试的扩展练习

如果你想进一步加深理解，可以在当前架构上尝试：

1. **加入「角色/权限」系统**
   - 在 `authSlice` 中增加 `roles`，并在 UI 中控制某些按钮的可见性。
2. **为 posts 添加分页或搜索**
   - 在 `postsSlice` 中增加 `page`, `pageSize`, `searchKeyword` 等字段，并通过 thunk 控制 API 请求。
3. **引入 RTK Query 管理 JSONPlaceholder 数据**
   - 新建 `apiSlice`，将 posts/comments 从 thunk 迁移到 RTK Query endpoint。

如果你有想实现的具体扩展（比如：无限滚动列表、复杂表单向导、多语言支持等），告诉我，我可以基于现在的架构帮你继续演进。 

