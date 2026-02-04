import React, { useRef, useImperativeHandle, forwardRef, useState, useEffect } from 'react';

// --- UseRef Demo ---
function RefDemo() {
  // 最佳实践 1: 访问 DOM 元素
  const inputRef = useRef(null);

  // 最佳实践 2: 存储不触发重渲染的可变值（如定时器 ID、上一次的值）
  const timerRef = useRef(null);
  const [count, setCount] = useState(0);

  const startTimer = () => {
    if (timerRef.current) return;
    timerRef.current = setInterval(() => {
      setCount((c) => c + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopTimer(); // Cleanup
  }, []);

  return (
    <div className="mb-6 p-2 border border-dashed">
      <h4 className="font-semibold">useRef Demo</h4>
      <div className="flex gap-2 mb-2">
        <input ref={inputRef} type="text" placeholder="Focus me..." className="border p-1" />
        <button onClick={() => inputRef.current.focus()} className="bg-blue-100 px-2 rounded">
          Focus Input
        </button>
      </div>

      <div className="flex gap-2 items-center">
        <span>Count: {count}</span>
        <button onClick={startTimer} className="bg-green-100 px-2 rounded">
          Start
        </button>
        <button onClick={stopTimer} className="bg-red-100 px-2 rounded">
          Stop
        </button>
      </div>
    </div>
  );
}

// --- UseImperativeHandle Demo ---
// 最佳实践：仅当你必须向父组件暴露命令式方法时使用（如 focus, scroll, open/close modal）
// 否则应优先使用 props 和 state 控制子组件
const CustomInput = forwardRef((props, ref) => {
  const realInputRef = useRef();

  useImperativeHandle(ref, () => ({
    // 只暴露这两个方法，不暴露整个 DOM 节点
    focus: () => {
      realInputRef.current.focus();
    },
    clear: () => {
      realInputRef.current.value = '';
    },
    setValue: (val) => {
      realInputRef.current.value = val;
    },
  }));

  return (
    <input
      ref={realInputRef}
      className="border p-2 rounded w-full"
      placeholder="I am a controlled child input"
      {...props}
    />
  );
});

CustomInput.displayName = 'CustomInput';

export default function UseRefImperativeHandleDemo() {
  const childRef = useRef();

  return (
    <div className="p-4 border rounded shadow-sm">
      <h3 className="text-lg font-bold mb-2">useRef & useImperativeHandle</h3>

      <RefDemo />

      <div className="mt-4 p-2 border border-dashed">
        <h4 className="font-semibold mb-2">useImperativeHandle Demo</h4>
        <div className="mb-2">
          <CustomInput ref={childRef} />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => childRef.current.focus()}
            className="px-3 py-1 bg-yellow-100 rounded"
          >
            Parent Focus Child
          </button>
          <button
            onClick={() => childRef.current.setValue('Hello!')}
            className="px-3 py-1 bg-yellow-100 rounded"
          >
            Set Value
          </button>
          <button
            onClick={() => childRef.current.clear()}
            className="px-3 py-1 bg-yellow-100 rounded"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
