import { useState, useEffect } from 'react';
import { Button } from 'antd-mobile';

interface CalculatorProps {
  currentBalance: number;
  onConfirm: (newBalance: number, isStatSaved?: boolean) => void;
  onClose: () => void;
}

type OperationMode = 'income' | 'expense';

const Calculator = ({ currentBalance, onConfirm, onClose }: CalculatorProps) => {
  const [expression, setExpression] = useState('0');
  const [isResult, setIsResult] = useState(false);
  const [mode, setMode] = useState<OperationMode>('expense');

  useEffect(() => {
    handleClear();
  }, [currentBalance]);

  const evaluateExpression = (expr: string): number => {
    if (!expr) return 0;
    const cleanExpr = expr.replace(/[+\-]$/, '');
    if (!cleanExpr) return 0;

    let result = 0;
    let currentOp = '+';
    let currentNum = '';

    for (let i = 0; i < cleanExpr.length; i++) {
      const char = cleanExpr[i];
      if (char === '+' || char === '-') {
        if (currentNum) {
          const num = parseFloat(currentNum);
          result = currentOp === '+' ? result + num : result - num;
          currentNum = '';
        }
        currentOp = char;
      } else {
        currentNum += char;
      }
    }
    
    if (currentNum) {
      const num = parseFloat(currentNum);
      result = currentOp === '+' ? result + num : result - num;
    }
    
    return parseFloat(result.toFixed(2));
  };

  const handleNumber = (num: string) => {
    if (isResult) {
      setExpression(num);
      setIsResult(false);
    } else {
      setExpression(expression === '0' ? num : expression + num);
    }
  };

  const handleOperator = (op: '+' | '-') => {
    setIsResult(false);
    const lastChar = expression.slice(-1);
    
    if (lastChar === '+' || lastChar === '-') {
      setExpression(expression.slice(0, -1) + op);
    } else if (lastChar === '.') {
      setExpression(expression.slice(0, -1) + op);
    } else {
      setExpression(expression + op);
    }
  };

  const handleDecimal = () => {
    if (isResult) {
      setExpression('0.');
      setIsResult(false);
      return;
    }
    const parts = expression.split(/[+\-]/);
    const currentPart = parts[parts.length - 1];
    
    if (!currentPart.includes('.')) {
      setExpression(expression + '.');
    }
  };

  const handleEquals = () => {
    const result = evaluateExpression(expression);
    setExpression(String(result));
    setIsResult(true);
  };

  const handleDelete = () => {
    if (isResult) {
      setExpression('0');
      setIsResult(false);
      return;
    }
    setExpression(expression.length > 1 ? expression.slice(0, -1) : '0');
  };

  const handleClear = () => {
    setExpression('0');
    setIsResult(false);
  };

  const getFinalBalance = () => {
    const delta = evaluateExpression(expression);
    return mode === 'income' ? currentBalance + delta : currentBalance - delta;
  };

  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫'];

  return (
    <div className="p-2 bg-white">
      {/* 显示区：单行紧凑 */}
      <div className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-1.5 mb-2 border border-gray-200">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium ${mode === 'income' ? 'text-green-500' : 'text-red-500'}`}>
            {mode === 'income' ? '收' : '支'}
          </span>
          <span className="text-xs text-gray-400">{currentBalance.toFixed(2)}</span>
        </div>
        <span className="text-lg font-mono font-bold text-gray-800">
          {expression}
        </span>
        <span className="text-xs text-blue-500">→ {getFinalBalance().toFixed(2)}</span>
      </div>

      {/* 按键区：紧凑排列 */}
      <div className="flex gap-1.5">
        {/* 数字键盘：4列 */}
        <div className="grid grid-cols-4 gap-0.5 flex-1">
          {keys.map((key) => (
            <Button
              key={key}
              size="mini"
              className="!p-0 !rounded !bg-white !border !border-gray-200 !h-6"
              style={{ fontSize: '11px', color: key === '⌫' ? '#9ca3af' : '#374151' }}
              onClick={() => {
                if (key === '.') handleDecimal();
                else if (key === '⌫') handleDelete();
                else handleNumber(key);
              }}
            >
              {key}
            </Button>
          ))}
        </div>

        {/* 右侧操作列 */}
        <div className="flex flex-col gap-0.5 w-10">
          <div className="flex gap-0.5 h-6">
            <Button
              size="mini"
              className={`!p-0 !border-0 !rounded !flex-1 ${mode === 'income' ? '!bg-green-500 !text-white' : '!bg-gray-100 !text-gray-500'}`}
              style={{ fontSize: '10px' }}
              onClick={() => setMode('income')}
            >
              收
            </Button>
            <Button
              size="mini"
              className={`!p-0 !border-0 !rounded !flex-1 ${mode === 'expense' ? '!bg-red-500 !text-white' : '!bg-gray-100 !text-gray-500'}`}
              style={{ fontSize: '10px' }}
              onClick={() => setMode('expense')}
            >
              支
            </Button>
          </div>

          <div className="flex gap-0.5 h-6">
            <Button
              size="mini"
              className="!p-0 !border-0 !bg-gray-100 !rounded !flex-1 !text-blue-500 font-bold"
              style={{ fontSize: '12px' }}
              onClick={() => handleOperator('+')}
            >
              +
            </Button>
            <Button
              size="mini"
              className="!p-0 !border-0 !bg-gray-100 !rounded !flex-1 !text-blue-500 font-bold"
              style={{ fontSize: '12px' }}
              onClick={() => handleOperator('-')}
            >
              −
            </Button>
          </div>

          <div className="flex gap-0.5 h-6">
            <Button
              size="mini"
              className="!p-0 !border-0 !bg-gray-100 !rounded !flex-1 !text-gray-500"
              style={{ fontSize: '10px' }}
              onClick={handleClear}
            >
              C
            </Button>
            <Button
              size="mini"
              className="!p-0 !border-0 !bg-blue-500 !rounded !flex-1 !text-white font-bold"
              style={{ fontSize: '12px' }}
              onClick={handleEquals}
            >
              =
            </Button>
          </div>

          <Button
            size="mini"
            className="!p-0 !border-0 !bg-blue-600 !rounded !flex-1 !text-white font-bold"
            style={{ fontSize: '10px' }}
            onClick={() => onConfirm(getFinalBalance(), false)}
          >
            确认
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Calculator;
