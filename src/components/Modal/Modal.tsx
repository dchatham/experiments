import React from 'react';
import {
  Dialog,
  DialogTrigger,
  Modal as AriaModal,
  ModalOverlay,
  Heading,
  type DialogProps,
} from 'react-aria-components';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ModalProps extends Omit<DialogProps, 'children'> {
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  title?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
  children: React.ReactNode;
  trigger?: React.ReactNode;
}

const modalSizes = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-full mx-4',
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onOpenChange,
  title,
  description,
  size = 'md',
  showCloseButton = true,
  children,
  trigger,
  ...props
}) => {
  const modalContent = (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      className={cn(
        'fixed inset-0 z-50 bg-gray-900/50 flex items-center justify-center p-4',
        'data-[entering]:animate-in data-[entering]:fade-in',
        'data-[exiting]:animate-out data-[exiting]:fade-out'
      )}
    >
      <AriaModal
        className={cn(
          'bg-white rounded-xl shadow-2xl w-full overflow-hidden',
          'data-[entering]:animate-in data-[entering]:zoom-in-95',
          'data-[exiting]:animate-out data-[exiting]:zoom-out-95',
          modalSizes[size]
        )}
      >
        <Dialog className="outline-none" {...props}>
          {({ close }) => (
            <>
              {(title || showCloseButton) && (
                <div className="flex items-start justify-between p-6 border-b border-gray-200">
                  <div className="flex-1">
                    {title && (
                      <Heading slot="title" className="text-lg font-semibold text-gray-900">
                        {title}
                      </Heading>
                    )}
                    {description && (
                      <p className="mt-1 text-sm text-gray-600">{description}</p>
                    )}
                  </div>
                  {showCloseButton && (
                    <button
                      onClick={close}
                      className="ml-4 p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                      aria-label="Close modal"
                    >
                      <X size={20} />
                    </button>
                  )}
                </div>
              )}
              <div className="p-6">{children}</div>
            </>
          )}
        </Dialog>
      </AriaModal>
    </ModalOverlay>
  );

  if (trigger) {
    return (
      <DialogTrigger>
        {trigger}
        {modalContent}
      </DialogTrigger>
    );
  }

  return modalContent;
};

Modal.displayName = 'Modal';
