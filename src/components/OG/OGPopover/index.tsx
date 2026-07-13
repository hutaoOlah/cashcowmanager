import { useState, useRef, useEffect, useCallback, type ReactNode, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';

type Position = 'top' | 'bottom' | 'left' | 'right';

interface OGPopoverProps {
  trigger: ReactNode;
  children: ReactNode;
  position?: Position;
  className?: string;
  contentClassName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnScroll?: boolean;
}

export default function OGPopover({
  trigger,
  children,
  position = 'bottom',
  className = '',
  contentClassName = '',
  open: externalOpen,
  onOpenChange,
  closeOnScroll = true,
}: OGPopoverProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = externalOpen !== undefined;
  const isOpen = isControlled ? externalOpen : internalOpen;

  const [popoverStyle, setPopoverStyle] = useState<any>({});
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const setIsOpen = useCallback((value: boolean) => {
    if (onOpenChange) {
      onOpenChange(value);
    }
    if (!isControlled) {
      setInternalOpen(value);
    }
  }, [isControlled, onOpenChange]);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    
    const rect = triggerRef.current.getBoundingClientRect();
    
    if (isOpen && popoverRef.current) {
      const popoverRect = popoverRef.current.getBoundingClientRect();
      const spacing = 8;
      const windowPadding = 12;
      
      const fixedTop = rect.top;
      const fixedLeft = rect.left;
      
      let style: any = {};
      let transform = '';

      switch (position) {
        case 'top':
          style.bottom = window.innerHeight - fixedTop + spacing;
          style.left = fixedLeft + rect.width / 2;
          transform = 'translateX(-50%)';
          break;
        case 'bottom':
          style.top = fixedTop + rect.height + spacing;
          style.left = fixedLeft + rect.width / 2;
          transform = 'translateX(-50%)';
          break;
        case 'left':
          style.top = fixedTop + rect.height / 2;
          style.right = window.innerWidth - fixedLeft + spacing;
          transform = 'translateY(-50%)';
          break;
        case 'right':
          style.top = fixedTop + rect.height / 2;
          style.left = fixedLeft + rect.width + spacing;
          transform = 'translateY(-50%)';
          break;
      }

      // Boundary handling for left/right
      if (position === 'top' || position === 'bottom') {
        const halfWidth = popoverRect.width / 2;
        const idealLeft = fixedLeft + rect.width / 2;
        
        if (idealLeft - halfWidth < windowPadding) {
          // Overflows left
          style.left = windowPadding;
          transform = 'translateX(0)';
        } else if (idealLeft + halfWidth > window.innerWidth - windowPadding) {
          // Overflows right
          style.left = 'auto';
          style.right = windowPadding;
          transform = 'translateX(0)';
        }
      }

      setPopoverStyle({ ...style, transform });
    }
  }, [isOpen, position]);

  useLayoutEffect(() => {
    if (isOpen) {
      updatePosition();
    }
  }, [isOpen, updatePosition]);

  useEffect(() => {
    const handleScroll = () => {
      if (isOpen && closeOnScroll) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', handleScroll, true);
    }
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen, updatePosition, setIsOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, setIsOpen]);

  const getAnimationProps = () => {
    const transform = popoverStyle.transform || '';
    switch (position) {
      case 'top':
        return { 
          initial: { opacity: 0, y: 10, transform: `${transform} scale(0.95)` }, 
          animate: { opacity: 1, y: 0, transform: `${transform} scale(1)` }, 
          exit: { opacity: 0, y: 10, transform: `${transform} scale(0.95)` } 
        };
      case 'bottom':
        return { 
          initial: { opacity: 0, y: -10, transform: `${transform} scale(0.95)` }, 
          animate: { opacity: 1, y: 0, transform: `${transform} scale(1)` }, 
          exit: { opacity: 0, y: -10, transform: `${transform} scale(0.95)` } 
        };
      case 'left':
        return { 
          initial: { opacity: 0, x: 10, transform: `${transform} scale(0.95)` }, 
          animate: { opacity: 1, x: 0, transform: `${transform} scale(1)` }, 
          exit: { opacity: 0, x: 10, transform: `${transform} scale(0.95)` } 
        };
      case 'right':
        return { 
          initial: { opacity: 0, x: -10, transform: `${transform} scale(0.95)` }, 
          animate: { opacity: 1, x: 0, transform: `${transform} scale(1)` }, 
          exit: { opacity: 0, x: -10, transform: `${transform} scale(0.95)` } 
        };
    }
  };

  return (
    <div className={`relative inline-block ${className}`} ref={triggerRef}>
      <div onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
        {trigger}
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={popoverRef}
                className={`fixed z-[9999] min-w-[120px] ${contentClassName}`}
                style={popoverStyle}
                {...getAnimationProps()}
              >
                {children}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
