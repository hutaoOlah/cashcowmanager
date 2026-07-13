import { useAppKitAccount } from "@reown/appkit/react";
import { useWalletClient } from "wagmi";
import { AuthService } from "@/services";
import dayjs from "dayjs";
import { useEffect, useState, useRef, useCallback, useMemo } from "react";



function isSameAddress(a?: string, b?: string) {
  if (!a || !b) return false;
  return a.toLowerCase() === b.toLowerCase();
}

function isUserRejectedSignatureError(err: unknown) {
  const e = err as any;
  const code = e?.code ?? e?.cause?.code;
  if (code === 4001) return true; // EIP-1193 userRejectedRequest
  const msg = String(e?.shortMessage ?? e?.message ?? e?.cause?.message ?? '');
  return /user rejected|rejected|denied|declined/i.test(msg);
}

// 防止重复调用的时间间隔（毫秒）
const REPEAT_AUTO_LOGIN_TIME = 5000; // 5秒内只允许调用一次

function normalizeAddressKey(address: string) {
  return address.toLowerCase();
}

function tokenStorageKey(address: string) {
  return `token.${normalizeAddressKey(address)}`;
}

function signatureStorageKey(address: string) {
  return `signature.${normalizeAddressKey(address)}`;
}

/**
 * 自定义hook：钱包连接后自动登录获取token
 * 1. 检查本地是否存在token，如果有则不操作
 * 2. 如果没有token，则获取nonce -> 签名 -> 登录 -> 保存token
 */
export function useAutoLogin(currentPathname?: string) {
  const { address } = useAppKitAccount();
  const { data: walletClient } = useWalletClient({ account: address as `0x${string}` });
  const isProcessingRef = useRef(false);
  const isReloadingRef = useRef(false);
  const lastAddressRef = useRef<string | undefined>(undefined);
  const lastCallTimeRef = useRef<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSignatureRejected, setIsSignatureRejected] = useState(false);
  const normalizedPathname = useMemo(() => {
    if (!currentPathname) return currentPathname;
    if (currentPathname === '/') return '/';
    return currentPathname.replace(/\/+$/, '');
  }, [currentPathname]);
  const shouldSkipSign = normalizedPathname === '/' || normalizedPathname === '/invite';  

  // 执行登录流程
  const handleAutoLogin = useCallback(async () => {
    // 首页或 /invite 页面不进行签名/登录流程
    if (shouldSkipSign) return;

    // 如果没有连接钱包，或者正在处理中，或者已经准备刷新页面，不执行
    if (!address || isProcessingRef.current || isReloadingRef.current) {
      if (!address) {
        lastAddressRef.current = undefined;
      }
      return;
    }

    isProcessingRef.current = true;
    setIsLoading(true);
    setIsSignatureRejected(false);

    try {
      // 固化本次登录流程对应的 address，避免异步过程中地址变化导致“用户-签名”错配
      const loginAddress = address;

      // 0. 如果本地已有 token，则无需重复签名/登录（避免切路由反复触发）
      const cachedToken = localStorage.getItem(tokenStorageKey(loginAddress));
      if (cachedToken) {
        return;
      }

      // 1. 调用 MemberService.getNonce 获取nonce
      const nonceResponse = await AuthService.getNonce({ address: loginAddress }) as any;        
      const nonce = nonceResponse?.signature

      if (!nonce) {
        console.error('Failed to get nonce');
        setIsSignatureRejected(true);
        return;
      }

      // 2. 优先从本地取签名（key=地址，value=签名）进行登录；失败再走钱包签名
      const cachedSignature = localStorage.getItem(signatureStorageKey(loginAddress));
      if (cachedSignature) {
        // address 变更则丢弃，避免错配
        if (!isSameAddress(address, loginAddress)) {
          console.log('address changed during nonce fetch, skip cached login');
          return;
        }
        try {
          const cachedLoginResp = await AuthService.login({
            address: loginAddress,
            signature: cachedSignature,
          }) as any;
          const token =
            typeof cachedLoginResp === 'string'
              ? cachedLoginResp
              : (cachedLoginResp?.token ?? cachedLoginResp?.access_token);
          const ok = Boolean(token);
          if (ok) {
            localStorage.setItem(tokenStorageKey(loginAddress), token);
            window.eventEmitter?.emit?.('authUpdated', { address: loginAddress });
            console.log('Login success (cached signature)');
            return;
          }
        } catch (e) {
          // cached signature 可能已失效，继续走签名流程
          console.log('cached signature login failed, fallback to sign');
        }
      }

      // 没有 walletClient 则无法签名，只能等待
      if (!walletClient) {
        console.log('walletClient not ready, cannot sign');
        setIsSignatureRejected(true);
        return;
      }

      // walletClient 可能会滞后于 address 更新，签名前先确保 account 一致
      const clientAccountAddress =
        typeof (walletClient as any)?.account?.address === 'string'
          ? ((walletClient as any).account.address as string)
          : undefined;
      if (clientAccountAddress && !isSameAddress(clientAccountAddress, loginAddress)) {
        console.log('walletClient account not ready for current address, skip signing');
        setIsSignatureRejected(true);
        return;
      }

      // 2. 调用钱包对nonce签名
      // 如果中途 address 变化，直接丢弃本次流程，等待新的 effect 触发
      if (!isSameAddress(address, loginAddress)) {
        console.log('address changed during nonce fetch, skip signing');
        setIsSignatureRejected(true);
        return;
      }
      const signature = await walletClient.signMessage({
        message: nonce,
        account: loginAddress as `0x${string}`,
      });

      // 将“用户(address) -> 签名(signature)”一一对应写入本地：key=当前地址，value=签名
      // 注意：签名通常与 nonce 绑定，每次登录会刷新；这里存储的目的是做对应关系记录
      localStorage.setItem(signatureStorageKey(loginAddress), signature);

      // 3. 调用 MemberService.login 方法得到token
      // 如果中途 address 变化，直接丢弃本次流程，避免“用户-签名”错配
      if (!isSameAddress(address, loginAddress)) {
        console.log('address changed during signing, skip login');
        setIsSignatureRejected(true);
        return;
      }
      const loginResponse = await AuthService.login({
        address: loginAddress,
        signature,
      }) as any;

      const token =
        typeof loginResponse === 'string'
          ? loginResponse
          : (loginResponse?.token ?? loginResponse?.access_token);
      const ok = Boolean(token);
      if (ok) {
        localStorage.setItem(tokenStorageKey(loginAddress), token);
        window.eventEmitter?.emit?.('authUpdated', { address: loginAddress });
        console.log('Login success');
      } else {
        console.error('Login failed');
      }
    } catch (error) {
      if (isUserRejectedSignatureError(error)) {
        setIsSignatureRejected(true);
      }
      console.error('Auto login failed:', error);
    } finally {
      isProcessingRef.current = false;
      setIsLoading(false);
    }
  }, [address, walletClient, shouldSkipSign]);

  useEffect(() => {
    // 首页或 /invite 页面不进行任何自动登录相关操作
    if (shouldSkipSign) return;

    // 1. 如果地址发生变化（且是从一个有效地址切换到另一个有效地址），清除旧的 token
    if (address && lastAddressRef.current && lastAddressRef.current !== address) {
      lastCallTimeRef.current = 0; // 重置时间限制，允许立即登录
      setIsSignatureRejected(false);
      console.log('Address changed, timer reset');
    }
    
    // 如果地址变为空（断开连接），重置 lastAddressRef
    if (!address) {
      lastAddressRef.current = undefined;
      setIsSignatureRejected(false);
      return;
    }

    // 更新当前地址记录
    lastAddressRef.current = address;

    // 2. 如果没有 walletClient，说明还在加载中，不执行登录逻辑，但保留在 useEffect 中等待 walletClient 加载
    if (!walletClient) {
      return;
    }

    // 3. 如果正在刷新页面，不执行
    if (isReloadingRef.current) {
      return;
    }

    // 4. 如果正在处理中，不重复执行
    if (isProcessingRef.current) {
      return;
    }

    // 6. 通过时间戳确保不会在短时间内重复触发 handleAutoLogin
    const currentTime = dayjs().valueOf();
    if (lastCallTimeRef.current && currentTime - lastCallTimeRef.current < REPEAT_AUTO_LOGIN_TIME) {
      console.log('重复调用，取消请求');
      return;
    }
    lastCallTimeRef.current = currentTime;

    handleAutoLogin();
  }, [address, walletClient, handleAutoLogin, shouldSkipSign]);

  useEffect(() => {
    if (shouldSkipSign) return;

    function handleTokenExpired() {
      if (shouldSkipSign) return;
      // token 过期：按地址清理本地 token + 签名，触发重新签名/登录
      if (lastAddressRef.current) {
        localStorage.removeItem(tokenStorageKey(lastAddressRef.current));
        localStorage.removeItem(signatureStorageKey(lastAddressRef.current));
      }
      handleAutoLogin();
    }
    
    window.eventEmitter.on('tokenExpired', handleTokenExpired);
    return () => {
      window.eventEmitter.removeListener('tokenExpired', handleTokenExpired);
    };
  }, [handleAutoLogin, shouldSkipSign]);

  return { isLoading, isSignatureRejected, handleAutoLogin };
}

