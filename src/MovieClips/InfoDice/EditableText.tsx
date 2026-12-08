import { useEffect, useState, type CSSProperties, type FC, type ReactNode } from 'react';

export interface EditableTextProps {
  value: string;
  label: string;
  isEditing: boolean;
  onStartEdit: () => void;
  onCancel: () => void;
  onSave: (nextValue: string) => Promise<boolean>;
  multiline?: boolean;
  maxLength?: number;
  allowEmpty?: boolean;
  containerStyle?: CSSProperties;
  renderDisplay: (value: string) => ReactNode;
}

export const PencilIcon: FC = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

export const EditableText: FC<EditableTextProps> = ({
  value,
  label,
  isEditing,
  onStartEdit,
  onCancel,
  onSave,
  multiline = false,
  maxLength = 200,
  allowEmpty = true,
  containerStyle,
  renderDisplay,
}) => {
  const [draft, setDraft] = useState(value);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isEditing) {
      setDraft(value);
      setIsSaving(false);
    }
  }, [isEditing, value]);

  const isDirty = draft !== value && (allowEmpty || draft.trim().length > 0);

  const handleCommit = async () => {
    if (!isDirty || isSaving) return;
    setIsSaving(true);
    try {
      const ok = await onSave(draft.trim());
      if (ok) {
        onCancel();
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (!isEditing) {
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          maxWidth: '100%',
          ...containerStyle,
        }}
      >
        <button
          type="button"
          aria-label={`Edit ${label}`}
          title={`Edit ${label}`}
          onClick={(e) => {
            e.stopPropagation();
            onStartEdit();
          }}
          style={{
            width: '22px',
            height: '22px',
            padding: 0,
            flexShrink: 0,
            borderRadius: '6px',
            border: '1px solid rgba(15, 23, 42, 0.16)',
            backgroundColor: '#F8FAFC',
            color: '#475569',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <PencilIcon />
        </button>
        {renderDisplay(value)}
      </div>
    );
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        display: 'flex',
        flexDirection: multiline ? 'column' : 'row',
        alignItems: multiline ? 'stretch' : 'center',
        justifyContent: 'center',
        gap: '6px',
        width: '100%',
        maxWidth: '100%',
        ...containerStyle,
      }}
    >
      {multiline ? (
        <textarea
          aria-label={label}
          value={draft}
          maxLength={maxLength}
          rows={3}
          autoFocus
          disabled={isSaving}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              onCancel();
            }
          }}
          style={{
            width: '100%',
            padding: '6px 8px',
            borderRadius: '8px',
            border: '1.5px solid #15868F',
            backgroundColor: '#FFFFFF',
            color: '#0F172A',
            fontSize: '13px',
            lineHeight: 1.4,
            fontFamily: 'inherit',
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
      ) : (
        <input
          type="text"
          aria-label={label}
          value={draft}
          maxLength={maxLength}
          autoFocus
          disabled={isSaving}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              onCancel();
            } else if (e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
              void handleCommit();
            }
          }}
          style={{
            flex: 1,
            minWidth: '80px',
            padding: '4px 8px',
            borderRadius: '8px',
            border: '1.5px solid #15868F',
            backgroundColor: '#FFFFFF',
            color: '#0F172A',
            fontSize: '13px',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
        />
      )}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: multiline ? 'flex-end' : 'center',
          gap: '4px',
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          disabled={!isDirty || isSaving}
          onClick={() => void handleCommit()}
          style={{
            padding: '4px 10px',
            borderRadius: '7px',
            border: 'none',
            backgroundColor: isDirty && !isSaving ? '#15868F' : '#CBD5E1',
            color: isDirty && !isSaving ? '#FFFFFF' : '#64748B',
            fontSize: '12px',
            fontWeight: 600,
            cursor: isDirty && !isSaving ? 'pointer' : 'not-allowed',
          }}
        >
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <button
          type="button"
          disabled={isSaving}
          aria-label={`Cancel editing ${label}`}
          onClick={onCancel}
          style={{
            padding: '4px 8px',
            borderRadius: '7px',
            border: '1px solid rgba(15, 23, 42, 0.16)',
            backgroundColor: '#F8FAFC',
            color: '#475569',
            fontSize: '12px',
            fontWeight: 600,
            cursor: isSaving ? 'not-allowed' : 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
