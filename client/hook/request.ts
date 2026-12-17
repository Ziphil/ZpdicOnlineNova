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
import type {CustomErrorType} from "/server/internal/skeleton";
import type {ErrorResponseData, ProcessName, RequestData, ResponseData, SuccessResponseData} from "/server/internal/type/rest";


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

/** `useSuspenseResponse` と同様にレスポンスを取得します。
 * ただし、`acceptedErrorTypes` に含まれるタイプのエラーが返された場合は、例外を投げずに、レスポンスデータの代わりにそのエラーのタイプを返します。
 * それ以外のエラーが返された場合は、`useSuspenseResponse` と同様に例外を投げます。*/
export function useSuspenseResponseWithError<N extends ProcessName, T extends CustomErrorType<ErrorResponseData<N>>>(name: N, data: RequestData<N>, acceptedErrorTypes: Array<T>, config: SuspenseResponseWithErrorConfig<N, T> = {}): [SuccessResponseData<N> | undefined, T | null, SuspenseResponseWithErrorRest<N, T>] {
  const responseResult = useRawSuspenseQuery<ResponseDataOrErrorType<N, T>>({
    ...config,
    queryKey: [name, data, "withError"],
    queryFn: async () => {
      const response = await doRequest(name, data, config);
      return switchResponse<N, ResponseDataOrErrorType<N, T>>(response, (data) => {
        return {data, errorType: null};
      }, (body) => {
        const errorType = findAcceptedErrorType(body, acceptedErrorTypes);
        if (errorType !== null) {
          return {data: undefined, errorType};
        } else {
          throw new ResponseError(name, data, response);
        }
      });
    }
  });
  const {data: responseData, errorType} = responseResult.data;
  return [responseData, errorType, responseResult];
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

function findAcceptedErrorType<T extends string>(body: unknown, acceptedErrorTypes: Array<T>): T | null {
  if (typeof body === "object" && body !== null && "type" in body && acceptedErrorTypes.includes(body.type as T)) {
    return body.type as T;
  } else {
    return null;
  }
}

type ResponseConfig<N extends ProcessName> = RequestConfig & Omit<UseQueryOptions<ResponseData<N>>, "queryKey" | "queryFn">;
type SuspenseResponseConfig<N extends ProcessName> = RequestConfig & Omit<UseSuspenseQueryOptions<SuccessResponseData<N>>, "queryKey" | "queryFn">;
type ResponseRest<N extends ProcessName> = Omit<UseQueryResult<ResponseData<N>>, "data" | "error">;
type SuspenseResponseRest<N extends ProcessName> = Omit<UseSuspenseQueryResult<SuccessResponseData<N>>, "data" | "error">;

type SuspenseResponseWithErrorConfig<N extends ProcessName, T extends string> = RequestConfig & Omit<UseSuspenseQueryOptions<ResponseDataOrErrorType<N, T>>, "queryKey" | "queryFn">;
type SuspenseResponseWithErrorRest<N extends ProcessName, T extends string> = Omit<UseSuspenseQueryResult<ResponseDataOrErrorType<N, T>>, "data" | "error">;
type ResponseDataOrErrorType<N extends ProcessName, T extends string> = {data: SuccessResponseData<N>, errorType: null} | {data: undefined, errorType: T};

type FalsyData = undefined | null | false;
