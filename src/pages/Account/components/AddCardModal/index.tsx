import { useState, useEffect } from 'react';
import { Modal, Input } from 'antd-mobile';
import type { Account } from '../../../../store/useAssetStore';

interface AddCardModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (account: Account) => void;
}

const colorOptions = [
  { label: '蓝色', value: 'bg-blue-200', gradient: 'bg-card-blue' },
  { label: '橙色', value: 'bg-orange-200', gradient: 'bg-card-orange' },
  { label: '绿色', value: 'bg-green-200', gradient: 'bg-card-green' },
  { label: '黄色', value: 'bg-yellow-200', gradient: 'bg-card-yellow' },
  { label: '粉色', value: 'bg-pink-200', gradient: 'bg-card-pink' },
  { label: '紫色', value: 'bg-purple-200', gradient: 'bg-card-purple' },
  { label: '青色', value: 'bg-cyan-200', gradient: 'bg-card-cyan' },
  { label: '灰色', value: 'bg-gray-200', gradient: 'bg-card-gray' },
];

const AddCardModal = ({ visible, onClose, onAdd }: AddCardModalProps) => {
  const [name, setName] = useState('');
  const [remark, setRemark] = useState('');
  const [balance, setBalance] = useState('');
  const [selectedColor, setSelectedColor] = useState('bg-blue-200');

  useEffect(() => {
    if (visible) {
      setName('');
      setRemark('');
      setBalance('');
      setSelectedColor('bg-blue-200');
    }
  }, [visible]);

  const handleAdd = () => {
    if (!name.trim()) return;

    const newAccount: Account = {
      id: Date.now().toString(),
      name: name.trim(),
      remark: remark.trim(),
      balance: parseFloat(balance) || 0,
      bgColor: selectedColor,
    };

    onAdd(newAccount);
    onClose();
  };

  const isValid = name.trim().length > 0;

  const content = (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-h)' }}>
          账户名称 <span className="text-[var(--expense)]">*</span>
        </label>
        <Input
          value={name}
          onChange={setName}
          placeholder="如：招商银行、微信钱包"
          className="!rounded-lg !border !px-3 !py-2"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
        />
      </div>

      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-h)' }}>
          备注 <span className="font-normal" style={{ color: 'var(--text-light)' }}>(选填)</span>
        </label>
        <Input
          value={remark}
          onChange={setRemark}
          placeholder="如：尾号 0123、日常消费"
          className="!rounded-lg !border !px-3 !py-2"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
        />
      </div>

      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-h)' }}>
          初始金额 <span className="font-normal" style={{ color: 'var(--text-light)' }}>(选填)</span>
        </label>
        <Input
          value={balance}
          onChange={setBalance}
          placeholder="0.00"
          type="number"
          className="!rounded-lg !border !px-3 !py-2"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
        />
      </div>

      <div>
        <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-h)' }}>卡片颜色</label>
        <div className="flex flex-wrap gap-2">
          {colorOptions.map((color) => (
            <button
              key={color.value}
              onClick={() => setSelectedColor(color.value)}
              className={`w-8 h-8 rounded-lg transition-all duration-150 ${color.gradient} ${
                selectedColor === color.value
                  ? 'ring-2 ring-offset-2 scale-110'
                  : 'hover:scale-105'
              }`}
              style={{
                borderColor: selectedColor === color.value ? 'var(--primary)' : undefined,
              }}
              title={color.label}
            />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <Modal
      visible={visible}
      title={
        <span className="font-semibold" style={{ color: 'var(--text-h)' }}>添加账户</span>
      }
      closeOnAction
      onClose={onClose}
      actions={[
        { key: 'cancel', text: '取消' },
        { key: 'add', text: '添加', disabled: !isValid },
      ]}
      onAction={(action) => {
        if (action.key === 'add') handleAdd();
      }}
      content={content}
      bodyClassName="!px-4 !py-3"
    />
  );
};

export default AddCardModal;
