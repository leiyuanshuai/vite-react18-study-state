import React, { useInsertionEffect, useState } from 'react';

// 最佳实践：
// useInsertionEffect 专门为 CSS-in-JS 库设计。
// 它的执行时机在 DOM 变更之前，但在 useLayoutEffect 读取布局之前。
// 这解决了在渲染期间注入样式导致的布局抖动问题。
// 普通业务代码中极少需要使用它，除非你在写一个样式库。

export default function UseInsertionEffectDemo() {
  const [color, setColor] = useState('blue');

  // 模拟 CSS-in-JS 库的行为：动态插入 style 标签
  useInsertionEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      .dynamic-class {
        color: ${color};
        transition: color 0.5s;
        font-weight: bold;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, [color]);

  return (
    <div className="p-4 border rounded shadow-sm">
      <h3 className="text-lg font-bold mb-2">useInsertionEffect Demo</h3>
      <p className="text-sm text-gray-600 mb-2">
        注意：此 Hook 专为 CSS-in-JS 库设计。如果你不是在写样式库，可能不需要它。
      </p>

      <div className="dynamic-class mb-4">
        This text changes color dynamically using an injected style tag.
      </div>

      <button
        onClick={() => setColor((c) => (c === 'blue' ? 'red' : 'blue'))}
        className="px-3 py-1 bg-gray-100 border rounded"
      >
        Change Color
      </button>
    </div>
  );
}
