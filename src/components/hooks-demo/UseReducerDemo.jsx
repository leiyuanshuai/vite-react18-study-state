import React, { useReducer } from 'react';

// 最佳实践：
// 1. 将 reducer 函数定义在组件外部，保持组件纯净
// 2. 使用常量定义 Action Types，避免拼写错误
// 3. 状态逻辑复杂或下一个状态依赖前一个状态时使用

const ACTION_TYPES = {
  INCREMENT: 'INCREMENT',
  DECREMENT: 'DECREMENT',
  SET_STEP: 'SET_STEP',
  RESET: 'RESET',
};

const initialState = {
  count: 0,
  step: 1,
};

function counterReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.INCREMENT:
      return { ...state, count: state.count + state.step };
    case ACTION_TYPES.DECREMENT:
      return { ...state, count: state.count - state.step };
    case ACTION_TYPES.SET_STEP:
      return { ...state, step: action.payload };
    case ACTION_TYPES.RESET:
      return initialState;
    default:
      throw new Error(`Unknown action type: ${action.type}`);
  }
}

export default function UseReducerDemo() {
  const [state, dispatch] = useReducer(counterReducer, initialState);

  return (
    <div className="p-4 border rounded shadow-sm">
      <h3 className="text-lg font-bold mb-2">useReducer Demo</h3>
      <div className="mb-4">
        <p>
          Count: <span className="font-mono text-xl">{state.count}</span>
        </p>
        <p>Step: {state.step}</p>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => dispatch({ type: ACTION_TYPES.DECREMENT })}
          className="px-3 py-1 bg-red-100 rounded hover:bg-red-200"
        >
          -
        </button>
        <button
          onClick={() => dispatch({ type: ACTION_TYPES.INCREMENT })}
          className="px-3 py-1 bg-green-100 rounded hover:bg-green-200"
        >
          +
        </button>
      </div>

      <div className="flex gap-2 items-center">
        <label>Set Step:</label>
        <input
          type="range"
          min="1"
          max="10"
          value={state.step}
          onChange={(e) =>
            dispatch({
              type: ACTION_TYPES.SET_STEP,
              payload: Number(e.target.value),
            })
          }
        />
        <button
          onClick={() => dispatch({ type: ACTION_TYPES.RESET })}
          className="px-3 py-1 bg-gray-200 rounded text-sm"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
