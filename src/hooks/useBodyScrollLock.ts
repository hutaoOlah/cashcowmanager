import { useEffect, type RefObject } from 'react';

interface UseBodyScrollLockOptions {
  /**
   * 背景元素的选择器，默认 '#app'
   */
  backgroundSelector?: string;
  /**
   * 弹框容器元素的选择器或 ref
   */
  modalSelector?: string | RefObject<HTMLElement | null>;
  /**
   * 可滚动内容区域的选择器或 ref（可选）
   * 如果提供，则只允许在这个区域内滚动
   */
  scrollContentSelector?: string | RefObject<HTMLElement | null>;
  /**
   * 是否启用滚动锁定，默认 true
   */
  enabled?: boolean;
}

/**
 * 锁定背景页面滚动，防止弹框滚动时触发背景滚动
 * 
 * @example
 * // 基本用法
 * useBodyScrollLock({ enabled: isOpen });
 * 
 * @example
 * // 指定滚动容器
 * useBodyScrollLock({ 
 *   enabled: isOpen,
 *   scrollContentSelector: '#scrollContent'
 * });
 */
export function useBodyScrollLock({
  backgroundSelector = '#app',
  modalSelector,
  scrollContentSelector,
  enabled = true,
}: UseBodyScrollLockOptions = {}) {
  useEffect(() => {
    if (!enabled) return;

    const getElement = (
      selectorOrRef: string | RefObject<HTMLElement | null> | undefined
    ): HTMLElement | null => {
      if (!selectorOrRef) return null;
      if (typeof selectorOrRef === 'string') {
        return document.querySelector(selectorOrRef);
      }
      return selectorOrRef.current;
    };

    const appBody = document.querySelector(backgroundSelector) as HTMLElement;
    const modal = modalSelector ? getElement(modalSelector) : null;
    const scrollBox = scrollContentSelector ? getElement(scrollContentSelector) : null;
    const header = document.getElementById('header') as HTMLElement;
    if (!appBody || !header) return;

    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    appBody.dataset.scrollTop = scrollTop.toString();

    // 立即禁用背景滚动
    appBody.style.top = `-${scrollTop}px`;
    header.style.top = `0px`;
    // header.style.setProperty('background', '#ffffffcc', 'important');
    appBody.style.bottom = "0";
    appBody.style.width = "100%";
    appBody.style.position = "fixed";
    appBody.style.overflow = "hidden";

    // 阻止背景页面滚动
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    // 阻止模态框内的滚动事件冒泡到背景
    const preventBodyScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      if (scrollBox && scrollBox.contains(target)) {
        // 如果滚动发生在内容区域，允许滚动但阻止冒泡
        e.stopPropagation();
      } else {
        // 如果滚动发生在外部，阻止默认行为
        e.preventDefault();
      }
    };

    // 监听滚动事件，防止穿透
    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement;
      
      if (scrollBox && scrollBox.contains(target)) {
        // 检查内容区域是否需要滚动
        const { scrollTop, scrollHeight, clientHeight } = scrollBox;
        const isScrollable = scrollHeight > clientHeight;
        const isAtTop = scrollTop === 0;
        const isAtBottom = scrollTop + clientHeight >= scrollHeight - 1;

        // 如果内容区域可以滚动，允许滚动
        if (isScrollable && !(isAtTop && e.deltaY < 0) && !(isAtBottom && e.deltaY > 0)) {
          return; // 允许滚动
        }
        // 如果已经到达边界，阻止滚动穿透
        if ((isAtTop && e.deltaY < 0) || (isAtBottom && e.deltaY > 0)) {
          e.preventDefault();
          e.stopPropagation();
        }
      } else {
        // 不在内容区域的滚动，阻止
        e.preventDefault();
        e.stopPropagation();
      }
    };

    // 阻止触摸事件穿透（移动端）
    const handleTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement;
      if (scrollBox && scrollBox.contains(target)) {
        // 允许在内容区域内滚动
        return;
      }
      // 阻止背景滚动
      e.preventDefault();
    };

    // 添加事件监听
    if (modal) {
      modal.addEventListener('wheel', handleWheel, { passive: false });
      modal.addEventListener('touchmove', handleTouchMove, { passive: false });
    }
    document.addEventListener('wheel', preventBodyScroll, { passive: false });

    return () => {
      const savedScrollTop = Number(appBody.dataset.scrollTop || 0);

      // 恢复背景滚动
      appBody.style.overflow = "";
      appBody.style.position = "";
      appBody.style.top = '';
      header.style.top = '';
      appBody.style.bottom = '';
      appBody.style.width = '';
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      
      // 恢复滚动位置
      window.scrollTo(0, savedScrollTop);
      document.documentElement.scrollTop = savedScrollTop;

      // 移除事件监听
      if (modal) {
        modal.removeEventListener('wheel', handleWheel);
        modal.removeEventListener('touchmove', handleTouchMove);
      }
      document.removeEventListener('wheel', preventBodyScroll);
    };
  }, [enabled, backgroundSelector, modalSelector, scrollContentSelector]);
}
