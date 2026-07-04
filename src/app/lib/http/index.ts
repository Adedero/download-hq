import type { ApiUrl, ApiData, FetchOptionsFor } from "./types/http.type";
import { $fetch } from "ofetch";

export async function http<U extends ApiUrl>(
  url: U,
  options?: FetchOptionsFor<U>
) {
  return $fetch<ApiData<U>>(url, {
    onResponseError({ response }) {
      const { message } = response._data;
      throw new Error(message);
    },
    ...options
  });
}
