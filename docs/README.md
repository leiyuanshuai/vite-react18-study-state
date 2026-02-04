为我的项目集成 Redux Toolkit
要求如下：

使用 RTK 最佳实践：必须使用 createSlice、configureStore、createAsyncThunk，并启用 Redux DevTools 和默认中间件（如 thunk, immer 持久化等）。

复杂状态场景：至少包含以下三种典型用例：
用户认证（登录/登出，带 token 管理）
异步数据获取（例如从 JSONPlaceholder 获取 posts，并支持 loading/error 状态）
嵌套或关联数据管理（例如 posts 和 comments 的联动，支持 optimistic update 或缓存策略）
React 19 兼容性：使用函数组件 + hooks（如 useSelector, useDispatch），避免 class 组件；若涉及数据加载，优先使用 React 19 的新特性（如 use hook 或 Suspense for Data Fetching 的模拟，但需说明兼容性）。

自定义 hooks 封装：为常用逻辑（如 useAuth、usePosts）提供封装好的自定义 hooks，提升可复用性和解耦。
持久化支持（可选但推荐）：演示如何通过 redux-persist 实现用户登录状态的本地持久化（需说明安装和配置步骤）。
提供完整可运行代码：包括 main.tsx、store/index.ts、各 slice 文件、组件示例（如 Login、PostList、PostDetail）等。
最终目标是让我能通过这个 demo 深入理解 Redux Toolkit 在真实复杂项目中的架构设计、性能优化和可维护性实践。
