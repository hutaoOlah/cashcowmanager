import { useEffect, useLayoutEffect, useState } from "react";

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useLayoutEffect(() => {
    const checkIfMobile = () => {
      const isMobileView = window.innerWidth < 768;
      setIsMobile(isMobileView);
    };

    checkIfMobile();

    window.addEventListener('resize', checkIfMobile);

    return () => {
      window.removeEventListener('resize', checkIfMobile);
    };
  }, []);

  return isMobile;
}

export function useComponentSize(ref:any) {
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (ref && ref.current) {
      function updateSize(){
        if (ref && ref.current){
          setWidth(ref.current.offsetWidth);
          setHeight(ref.current.offsetHeight);
        }
      }
      updateSize();
      const observer = new ResizeObserver(updateSize);
      observer.observe(ref.current);
      return () => observer.disconnect();
    }
  }, [ref]);

  return [width,height];
}

export function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return size;
}

export function useHasNavbar() {
  const [hasNavbar, setHasNavbar] = useState(false);

  useLayoutEffect(() => {
    const check = () => {
      if (/Android/i.test(navigator.userAgent)) {
        const diff = window.screen.height - window.innerHeight;
        setHasNavbar(diff > 24);
      }
    };

    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return hasNavbar;
}


