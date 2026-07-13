import axios, { AxiosError } from 'axios'
import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import { AXIOS_BASE_URL, AXIOS_TIMEOUT, RequestMethod } from './api';
import { PROJECT_UID } from '@addresses';
import toast from 'react-hot-toast';

const axiosInstance = axios.create({
  baseURL: AXIOS_BASE_URL,
  timeout: AXIOS_TIMEOUT,
});

type TDataRequest = {
  method:RequestMethod,
  url:string,
  headers?:Record<string,string>,
  query?:Record<string,any>,
  data?:Record<string,any>,
}
export function request(params:TDataRequest){
  const config:AxiosRequestConfig = {
    method: params.method,
    url: params.url,
  }
  if (params.headers) config.headers = {
    ...params.headers,
    UID:PROJECT_UID
  }
  if (params.data) config.data = params.data
  if (params.query) config.params = params.query

  return new Promise(async (resolve, reject)=>{
    try {
      const result:AxiosResponse = await axiosInstance.request(config)            
      catchErrorCodes(result)
      resolve(result.data.data)
    } catch (error:any) {
      console.log('error===========',error);
      if (error.status != 200){
        if (error.status == 401){
          window.eventEmitter?.emit('tokenExpired')
        }else {
          toast.error(error.response?.data?.msg || error.msg || error.message || error.name, error.status)
          const err = new AxiosError(error.response?.data?.msg || error.msg || error.message || error.name, error.status)
          reject(err)
        }
      }
    }
  })
}

function catchErrorCodes(result:AxiosResponse){  
  if (result.data.code != 200){
    toast.error(result.data.msg)
    throw new AxiosError(result.statusText,String(result.status))
  }
}


export function uploadFile(params: TDataRequest) {
  const formData = new FormData();
  if (params.data) {
    Object.keys(params.data).forEach(key => {
      formData.append(key, params.data![key]);
    });
  }

  const config: AxiosRequestConfig = {
    method: params.method,
    url: params.url,
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
      ...params.headers,
    },
  };

  if (params.query) config.params = params.query;

  return new Promise(async (resolve, reject) => {
    try {
      const result: AxiosResponse = await axiosInstance.request(config);
      catchErrorCodes(result);
      resolve(result.data.response);
    } catch (error: any) {
      if (error.status != 200) {
        if (error.status == 401) {
          window.eventEmitter?.emit('tokenExpired');
        } else {
          toast.error(error.response?.data?.msg || error.msg || error.message || error.name, error.status);
          const err = new AxiosError(error.response?.data?.msg || error.msg || error.message || error.name, error.status);
          reject(err);
        }
      }
    }
  });
}
