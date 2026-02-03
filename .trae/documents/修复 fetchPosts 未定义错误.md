# 修复方案：迁移到 RTK Query

## 问题分析
在 `postsSlice.js` 文件中，第 29、32、36 行使用了未定义的 `fetchPosts` 函数，导致 "Uncaught ReferenceError: fetchPosts is not defined" 错误。

## 修复步骤

### 1. 修改 postsSlice.js
- 移除 `extraReducers` 中对 `fetchPosts` 的所有引用
- 保持其他 reducer 逻辑不变

### 2. 更新 usePosts.js
- 导入 RTK Query 的 `useGetPostsQuery` 钩子
- 修改 `usePosts` 函数，使用 `useGetPostsQuery` 获取帖子数据
- 实现 `reloadPosts` 函数，使用 RTK Query 的 refetch 方法

### 3. 验证修复
- 确保 PostList.jsx 组件能够正常加载帖子数据
- 验证重新加载功能是否正常工作
- 确认乐观更新功能不受影响

## 优势
- 保持代码风格一致性，完全使用 RTK Query 处理 API 请求
- 利用 RTK Query 提供的缓存、自动重试等功能
- 减少代码冗余，移除未使用的传统 thunk 相关代码

## 预期结果
修复后，页面应该能够正常加载帖子列表，不再出现 "fetchPosts is not defined" 错误。