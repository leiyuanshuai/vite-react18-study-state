import React, { useState, useMemo, useCallback } from 'react';

// 最佳实践：
// 1. useMemo: 缓存昂贵的计算结果，只有依赖项变化时才重新计算。
// 2. useCallback: 缓存函数引用，防止因函数重新创建导致子组件（尤其是使用了 React.memo 的组件）不必要的重渲染。

// 模拟昂贵的计算
const expensiveCalculation = (num) => {
  console.log('Calculating...');
  let result = 0;
  for (let i = 0; i < 100000000; i++) {
    result += i;
  }
  return num * 2 + (result % 2); // 确保 result 被使用
};

// 使用 React.memo 优化的子组件
const ChildComponent = React.memo(({ onButtonClick }) => {
  console.log('ChildComponent rendered');
  return (
    <button
      onClick={onButtonClick}
      className="px-3 py-1 bg-purple-100 text-purple-800 rounded ml-2"
    >
      Click me (Child)
    </button>
  );
});

export default function UseMemoCallbackDemo() {
  const [count, setCount] = useState(0);
  const [inputVal, setInputVal] = useState(10);
  const [dark, setDark] = useState(false);

  // useMemo 示例：仅当 inputVal 变化时才重新计算
  // 如果不使用 useMemo，每次 toggle theme 都会导致卡顿
  const doubleNumber = useMemo(() => {
    return expensiveCalculation(inputVal);
  }, [inputVal]);

  // useCallback 示例：缓存函数引用
  // 如果不使用 useCallback，每次父组件渲染都会创建一个新的 handleClick 函数，
  // 导致 ChildComponent 认为 props 变了而重新渲染（即使它用了 React.memo）。
  const handleClick = useCallback(() => {
    setCount((c) => c + 1);
  }, []); // 依赖为空，永远返回同一个函数引用

  const themeStyles = {
    backgroundColor: dark ? '#333' : '#FFF',
    color: dark ? '#FFF' : '#333',
  };

  return (
    <div style={themeStyles} className="p-4 border rounded shadow-sm transition-colors">
      <h3 className="text-lg font-bold mb-2">useMemo & useCallback Demo</h3>

      <div className="mb-4">
        <label>Input Number: </label>
        <input
          type="number"
          value={inputVal}
          onChange={(e) => setInputVal(parseInt(e.target.value))}
          className="border p-1 w-20 text-black"
        />
        <p>Doubled Value (Expensive): {doubleNumber}</p>
      </div>

      <div className="mb-4">
        <p>Counter: {count}</p>
        <div className="flex items-center mt-2">
          <span>Interactions:</span>
          {/* 传递缓存的回调给子组件 */}
          <ChildComponent onButtonClick={handleClick} />
        </div>
      </div>

      <button
        onClick={() => setDark((prev) => !prev)}
        className="px-3 py-1 bg-gray-500 text-white rounded"
      >
        Toggle Theme
      </button>
      <p className="text-xs mt-2 text-gray-500">
        Open console to see render logs. Toggling theme should NOT trigger calculation or child
        render.
      </p>
    </div>
  );
}
