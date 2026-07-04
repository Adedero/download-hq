import { ApiResponseMap } from "./responses.type";
import { FetchOptions, FetchRequest } from "ofetch";

export type ApiUrl = keyof ApiResponseMap;
export type ApiMethod<U extends ApiUrl> = ApiResponseMap[U]["method"];
export type ApiData<U extends ApiUrl> = ApiResponseMap[U]["data"];

type ApiQuery<U extends ApiUrl> = ApiResponseMap[U] extends { query: infer Q }
  ? Q
  : undefined;
type WithQuery<U extends ApiUrl> =
  ApiQuery<U> extends undefined
    ? { query?: Record<string, string | number | boolean | null | undefined> }
    : { query: ApiQuery<U> };

export type ApiBody<U extends ApiUrl> = ApiResponseMap[U] extends {
  body: infer Q;
}
  ? Q
  : undefined;
type WithBody<U extends ApiUrl> =
  ApiBody<U> extends undefined ? { body?: unknown } : { body: ApiBody<U> };

export type FetchOptionsFor<U extends ApiUrl> = Omit<FetchOptions, "method"> & {
  method?: ApiMethod<U>;
} & WithBody<U> &
  WithQuery<U>;
