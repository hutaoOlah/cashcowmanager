import { RequestMethod } from "./api"
import { request } from "./request"



export class MutilSwapService{

  public static getDexRouterData({
    from_token,
    to_token,
    amount
  }: {
    amount: string,
    from_token: string,
    to_token: string,
  }) {
    return request({
      url: '/route/route',
      method: RequestMethod.GET,
      query: {
        from_token,
        to_token,
        amount
      }
    })
  }

  public static getBSCAllTokens() {
    return request({
      url: '/token/tokens',
      method: RequestMethod.GET,
    })
  }
}



export class AuthService{

  public static getNonce({
    address
  }: {
    address: string,
  }) {
    return request({
      url: '/api/member/auth/nonce',
      method: RequestMethod.POST,
      data: {
        address
      }
    })
  }

  public static login({
    address,
    signature
  }: {
    address: string,
    signature: string,
  }) {
    return request({
      url: '/api/member/auth/login',
      method: RequestMethod.POST,
      data: {
        address,
        signature
      }
    })
  }
}


export class InviteService{
  public static getInviteInfo({
    address,
  }: {
    address: string,
  }) {
    return request({
      url: 'api/v1/users',
      method: RequestMethod.GET,
      query:{
        address,
      }
    })
  }
  public static getCommunityList({
    address,
  }: {
    address: string,
  }) {
    return request({
      url: '/api/v1/users/children',
      method: RequestMethod.GET,
      query:{
        address,
      },
    })
  }
}

export class PoolsService {

  public static getPools() {
    return request({
      url: '/pool/pool',
      method: RequestMethod.GET
    })
  }
  public static getUserPools({
    user
  }:{
    user:string
  }) {
    return request({
      url: '/pool/user/pool',
      method: RequestMethod.GET,
      query: {
        user,
      }
    })
  }
  public static getPoolsTokens() {
    return request({
      url: '/token/tokens',
      method: RequestMethod.GET,
    })
  }
  public static getPoolsCoins({
    pair_ids
  }:{
    pair_ids:string[]
  }) {
    return request({
      url: '/pool/pool/tokens',
      method: RequestMethod.POST,
      data:{
        pair_ids
      }
    })
  }
 
  public static getPoolsDashboard({
    pair_ids
  }:{
    pair_ids:string[]
  }) {
    return request({
      url: '/pool/pool/dashboard',
      method: RequestMethod.POST,
      data:{
        pair_ids
      }
    })
  }
}