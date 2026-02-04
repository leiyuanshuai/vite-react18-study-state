import React, { useState, useDeferredValue, useTransition, Suspense, memo } from 'react';

// 模拟大数据列表组件
const List = memo(({ query }) => {
  const items = [];
  // 模拟耗时渲染
  let temp = 0;
  for (let j = 0; j < 500000; j++) {
    temp += j;
  } // 简单的计算循环模拟耗时

  for (let i = 0; i < 500; i++) {
    if (query === '' || `Item ${i}`.toLowerCase().includes(query.toLowerCase())) {
      items.push(
        <li key={i}>
          Item {i} (Match: {query}) {temp % 2 === 0 ? '' : ''}
        </li>,
      );
    }
  }

  return (
    <ul className="h-40 overflow-auto border p-2 bg-gray-50">
      {items.length > 0 ? items : <li>No matches</li>}
    </ul>
  );
});

export default function UseConcurrentDemo() {
  // --- useDeferredValue Demo ---
  const [query, setQuery] = useState('');
  // deferredQuery 会滞后于 query 更新，React 会在浏览器空闲时计算它
  const deferredQuery = useDeferredValue(query);

  // --- useTransition Demo ---
  const [tab, setTab] = useState('about');
  const [isPending, startTransition] = useTransition();

  const selectTab = (nextTab) => {
    // 将 Tab 切换标记为非紧急更新
    // 这样如果渲染 Tab 内容很慢，用户界面（如点击状态）依然能立即响应
    startTransition(() => {
      setTab(nextTab);
    });
  };

  return (
    <div className="p-4 border rounded shadow-sm">
      <h3 className="text-lg font-bold mb-4">Concurrent Features Demo</h3>

      {/* useDeferredValue Section */}
      <div className="mb-6">
        <h4 className="font-semibold mb-2">1. useDeferredValue (Search)</h4>
        <p className="text-sm text-gray-600 mb-2">
          Type fast below. The input stays responsive because the list update is deferred.
        </p>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search items..."
          className="border p-2 w-full mb-2"
        />
        <div style={{ opacity: query !== deferredQuery ? 0.5 : 1 }}>
          <List query={deferredQuery} />
        </div>
      </div>

      <hr className="my-4" />

      {/* useTransition Section */}
      <div className="mb-2">
        <h4 className="font-semibold mb-2">2. useTransition (Tab Switch)</h4>
        <div className="flex gap-2 mb-2">
          <button
            onClick={() => selectTab('about')}
            className={`px-3 py-1 rounded ${tab === 'about' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            About
          </button>
          <button
            onClick={() => selectTab('posts')}
            className={`px-3 py-1 rounded ${tab === 'posts' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            Posts (Slow)
          </button>
        </div>

        {isPending && <p className="text-blue-500 text-sm">Loading...</p>}

        <div className="p-4 border bg-white h-40 overflow-auto">
          {tab === 'about' && <p>This is the About tab. It renders instantly.</p>}
          {tab === 'posts' && <SlowPosts />}
        </div>
      </div>
    </div>
  );
}

// 模拟慢速组件
function SlowPosts() {
  const items = [];
  let temp = 0;
  for (let j = 0; j < 1000000; j++) {
    temp += j;
  } // 模拟耗时

  for (let i = 0; i < 500; i++) {
    items.push(
      <div key={i} className="mb-1">
        Post #{i} {temp % 2 === 0 ? '' : ''}
      </div>,
    );
  }
  return <>{items}</>;
}
