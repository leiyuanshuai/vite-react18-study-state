import React, { createContext, useContext, useState } from 'react';

// 最佳实践：
// 1. Context 应该用于全局或子树共享数据（如主题、用户、语言）
// 2. 将 Provider 封装成独立的组件
// 3. 导出自定义 Hook (useTheme) 来消费 Context，提供更好的 DX 和错误检查

// 创建 Context
const ThemeContext = createContext(null);

// 封装 Provider
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const value = {
    theme,
    toggleTheme,
    isDark: theme === 'dark',
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// 自定义 Hook
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// 消费组件
function ThemedCard() {
  const { theme, toggleTheme, isDark } = useTheme();

  const styles = {
    backgroundColor: isDark ? '#333' : '#fff',
    color: isDark ? '#fff' : '#000',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #ccc',
  };

  return (
    <div style={styles}>
      <p>
        Current Theme: <strong>{theme}</strong>
      </p>
      <button onClick={toggleTheme} className="mt-2 px-3 py-1 bg-blue-500 text-white rounded">
        Toggle Theme
      </button>
    </div>
  );
}

export default function UseContextDemo() {
  return (
    <div className="p-4 border rounded shadow-sm">
      <h3 className="text-lg font-bold mb-2">useContext Demo</h3>
      <ThemeProvider>
        <ThemedCard />
      </ThemeProvider>
    </div>
  );
}
