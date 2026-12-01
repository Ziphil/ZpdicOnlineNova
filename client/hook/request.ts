//

import {QueryClient, UseQueryOptions, UseQueryResult, UseSuspenseQueryOptions, UseSuspenseQueryResult, useQuery as useRawQuery, useSuspenseQuery as useRawSuspenseQuery} from "@tanstack/react-query";
import {useCallback} from "react";
import {useToast} from "/client/hook/toast";
import {
  CommonResponse,
  RequestConfig,
  WithFile,
  determineErrorToastType,
  request as doRequest,
  requestFile as doRequestFile
} from "/client/util/request";
import {switchResponse} from "/client/util/response";
import {ResponseError} from "/client/util/response-error";
import type {ProcessName, RequestData, ResponseData, SuccessResponseData} from "/server/internal/type/rest";


export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 1000 * 60 * 60,
      staleTime: 1000 * 60 * 10,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    }
  }
});

export function useRequest(): typeof doRequest {
  const {dispatchErrorToast} = useToast();
  const request = useCallback(async function <N extends ProcessName>(name: N, data: RequestData<N>, config: RequestConfig = {}): Promise<CommonResponse<N>> {
    const response = await doRequest(name, data, config);
    if ((config.ignoreError === undefined || !config.ignoreError) && response.status >= 400) {
      const type = determineErrorToastType(response);
      dispatchErrorToast(type);
    }
    return response;
  }, [dispatchErrorToast]);
  return request;
}

export function useRequestFile(): typeof doRequestFile {
  const {dispatchErrorToast} = useToast();
  const requestFile = useCallback(async function <N extends ProcessName>(name: N, data: WithFile<RequestData<N>>, config: RequestConfig = {}): Promise<CommonResponse<N>> {
    const response = await doRequestFile(name, data, config);
    if ((config.ignoreError === undefined || !config.ignoreError) && response.status >= 400) {
      const type = determineErrorToastType(response);
      dispatchErrorToast(type);
    }
    return response;
  }, [dispatchErrorToast]);
  return requestFile;
}

export function useResponse<N extends ProcessName>(name: N, data: RequestData<N> | FalsyData, config: ResponseConfig<N> = {}): [SuccessResponseData<N> | undefined, unknown, ResponseRest<N>] {
  const responseResult = useRawQuery<ResponseData<N>>({
    ...config,
    queryKey: [name, data],
    queryFn: async () => {
      if (data) {
        const response = await doRequest(name, data, config);
        return switchResponse(response, (data) => {
          return data;
        }, () => {
          throw new ResponseError(name, data, response);
        });
      } else {
        throw new Error("cannot happen");
      }
    },
    enabled: !!data
  });
  const responseData = responseResult.data;
  const responseError = responseResult.error;
  return [responseData, responseError, responseResult];
}

export function useSuspenseResponse<N extends ProcessName>(name: N, data: RequestData<N>, config: SuspenseResponseConfig<N> = {}): [SuccessResponseData<N>, SuspenseResponseRest<N>] {
  const responseResult = useRawSuspenseQuery<SuccessResponseData<N>>({
    ...config,
    queryKey: [name, data],
    queryFn: async () => {
      const response = await doRequest(name, data, config);
      return switchResponse(response, (data) => {
        return data;
      }, () => {
        throw new ResponseError(name, data, response);
      });
    }
  });
  const responseData = responseResult.data;
  return [responseData, responseResult];
}

export async function fetchResponse<N extends ProcessName>(name: N, data: RequestData<N>, config: RequestConfig = {}): Promise<SuccessResponseData<N>> {
  const responseResult = await queryClient.fetchQuery({
    queryKey: [name, data],
    queryFn: async () => {
      const response = await doRequest(name, data, config);
      return switchResponse(response, (data) => {
        return data;
      }, () => {
        throw new ResponseError(name, data, response);
      });
    }
  });
  return responseResult;
}

export async function prefetchResponse<N extends ProcessName>(name: N, data: RequestData<N>, config: RequestConfig = {}): Promise<void> {
  await queryClient.prefetchQuery({
    queryKey: [name, data],
    queryFn: async () => {
      const response = await doRequest(name, data, config);
      return switchResponse(response, (data) => {
        return data;
      }, () => {
        throw new ResponseError(name, data, response);
      });
    }
  });
}

export async function invalidateResponses<N extends ProcessName>(name: N, predicate?: (data: RequestData<N>) => boolean): Promise<void> {
  await queryClient.invalidateQueries({predicate: (query) => {
    if (predicate !== undefined) {
      return query.queryKey[0] === name && predicate(query.queryKey[1] as any);
    } else {
      return query.queryKey[0] === name;
    }
  }});
}

export async function invalidateAllResponses(): Promise<void> {
  await queryClient.invalidateQueries();
}

type ResponseConfig<N extends ProcessName> = RequestConfig & Omit<UseQueryOptions<ResponseData<N>>, "queryKey" | "queryFn">;
type SuspenseResponseConfig<N extends ProcessName> = RequestConfig & Omit<UseSuspenseQueryOptions<SuccessResponseData<N>>, "queryKey" | "queryFn">;
type ResponseRest<N extends ProcessName> = Omit<UseQueryResult<ResponseData<N>>, "data" | "error">;
type SuspenseResponseRest<N extends ProcessName> = Omit<UseSuspenseQueryResult<SuccessResponseData<N>>, "data" | "error">;

type FalsyData = undefined | null | false;
