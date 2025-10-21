'use client';

import { useEffect, useCallback, useId, useRef } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'default' | 'danger';
  isProcessing?: boolean;
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'default',
  isProcessing = false
}: ConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const confirmButtonRef = useRef<HTMLButtonElement | null>(null);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!isOpen) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      onCancel();
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      if (!isProcessing) {
        onConfirm();
      }
    }
  }, [isOpen, isProcessing, onCancel, onConfirm]);

  const handleBackdropClick = useCallback((event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onCancel();
    }
  }, [onCancel]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [handleKeyDown, isOpen]);

  useEffect(() => {
    if (isOpen && confirmButtonRef.current) {
      confirmButtonRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const isDestructive = variant === 'danger';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-lg bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="border-b border-gray-200 px-6 py-4">
          <h2
            id={titleId}
            className={`text-lg font-semibold ${isDestructive ? 'text-red-900' : 'text-gray-900'}`}
          >
            {title}
          </h2>
        </div>

        <div className="px-6 py-4">
          <p
            id={descriptionId}
            className="whitespace-pre-line text-gray-700"
          >
            {message}
          </p>
        </div>

        <div className="flex justify-end space-x-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            disabled={isProcessing}
          >
            {cancelText}
          </button>

          <button
            type="button"
            ref={confirmButtonRef}
            onClick={() => {
              if (!isProcessing) {
                onConfirm();
              }
            }}
            className={`rounded-md px-4 py-2 text-sm font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
              isDestructive
                ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
            } ${isProcessing ? 'opacity-75' : ''}`}
            disabled={isProcessing}
            aria-busy={isProcessing}
          >
            {isProcessing ? `${confirmText}...` : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

