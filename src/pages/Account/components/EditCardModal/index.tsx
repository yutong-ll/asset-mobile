import { useState, useEffect } from 'react';
import { Modal, Input } from 'antd-mobile';
import type { Account } from '../../../../store/useAssetStore';

interface EditCardModalProps {
  visible: boolean;
  account: Account | null;
  onClose: () => void;
  onSave: (id: string, name: string, remark: string, bgColor: string) => void;
  onDelete: (id: string) => void;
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

const EditCardModal = ({ visible, account, onClose, onSave, onDelete }: EditCardModalProps) => {
  const [name, setName] = useState('');
  const [remark, setRemark] = useState('');
  const [selectedColor, setSelectedColor] = useState('bg-blue-200');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (account) {
      setName(account.name);
      setRemark(account.remark);
      setSelectedColor(account.bgColor);
    }
  }, [account]);

  const handleSave = () => {
    if (account && name.trim()) {
      onSave(account.id, name.trim(), remark.trim(), selectedColor);
      onClose();
    }
  };

  const handleDelete = () => {
    if (account) {
      onDelete(account.id);
      onClose();
      setShowDeleteConfirm(false);
    }
  };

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

  const deleteConfirmContent = (
    <div className="py-4 text-center">
      <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-red-50 flex items-center justify-center">
        <span className="text-2xl">🗑️</span>
      </div>
      <p className="mb-1" style={{ color: 'var(--text-h)' }}>
        确定要删除「{account?.name}」吗？
      </p>
      <p className="text-xs" style={{ color: 'var(--text-light)' }}>此操作不可撤销</p>
    </div>
  );

  return (
    <>
      <Modal
        visible={visible}
        title={
          <span className="font-semibold" style={{ color: 'var(--text-h)' }}>编辑账户</span>
        }
        closeOnAction
        onClose={onClose}
        actions={[
          { key: 'cancel', text: '取消' },
          { key: 'delete', text: '删除', danger: true },
          { key: 'save', text: '保存' },
        ]}
        onAction={(action) => {
          if (action.key === 'save') handleSave();
          else if (action.key === 'delete') setShowDeleteConfirm(true);
        }}
        content={content}
        bodyClassName="!px-4 !py-3"
      />

      <Modal
        visible={showDeleteConfirm}
        title={
          <span className="font-semibold" style={{ color: 'var(--expense)' }}>确认删除</span>
        }
        closeOnAction
        onClose={() => setShowDeleteConfirm(false)}
        actions={[
          { key: 'cancel', text: '取消' },
          { key: 'delete', text: '删除', danger: true },
        ]}
        onAction={(action) => {
          if (action.key === 'delete') handleDelete();
        }}
        content={deleteConfirmContent}
        bodyClassName="!px-4 !py-3"
      />
    </>
  );
};

export default EditCardModal;
