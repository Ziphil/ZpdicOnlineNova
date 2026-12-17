//

import {SetStateAction, useCallback, useMemo, useTransition} from "react";
import {SetURLSearchParams, useSearchParams as useRawSearch} from "react-router";
import {resolveStateAction} from "/client/util/misc";


export function useSearch(): [Search, SetSearch] {
  const [search, setSearch] = useRawSearch();
  return [search, setSearch];
}

/** 検索クエリを URL のクエリ文字列として管理します。
 * 第 3 要素は、クエリを変更してから新しいデータが表示されるまでの間だけ true になります。*/
export function useSearchQuery<Q>({serializeQuery, deserializeQuery}: SearchQueryConverter<Q>): [Q, SetSearchQuery<Q>, boolean] {
  const [search, setSearch] = useSearch();
  const [pending, startTransition] = useTransition();
  const query = useMemo(() => deserializeQuery(search), [search, deserializeQuery]);
  const setQuery = useCallback(function (query: SetStateAction<Q>, options?: SetSearchQueryOptions): void {
    startTransition(() => {
      setSearch((prevSearch) => serializeQuery(resolveStateAction(query, deserializeQuery(prevSearch))), options);
    });
  }, [setSearch, serializeQuery, deserializeQuery]);
  return [query, setQuery, pending];
}

export type Search = URLSearchParams;
export type SetSearch = SetURLSearchParams;

export type SearchQueryConverter<Q> = {
  serializeQuery: (query: Q) => Search,
  deserializeQuery: (search: Search) => Q
};
export type SetSearchQuery<Q> = (query: SetStateAction<Q>, options?: SetSearchQueryOptions) => void;
export type SetSearchQueryOptions = {replace?: boolean};
