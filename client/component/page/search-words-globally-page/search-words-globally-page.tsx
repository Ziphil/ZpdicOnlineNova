//

import {ReactElement, useCallback} from "react";
import {AdditionalProps, LoadingIcon, useTrans} from "zographia";
import {GoogleAdsense} from "/client/component/atom/google-adsense";
import {Header} from "/client/component/compound/header";
import {MainContainer, Page} from "/client/component/compound/page";
import {SimpleSearchWordForm} from "/client/component/compound/simple-search-word-form";
import {SimpleWordList} from "/client/component/compound/simple-word-list";
import {TimeoutView} from "/client/component/compound/timeout-view";
import {create} from "/client/component/create";
import {useSuspenseResponseWithError} from "/client/hook/request";
import {Search, useSearchQuery} from "/client/hook/search";
import {calcOffsetSpec} from "/client/util/misc";
import {NormalWordParameter} from "/server/internal/skeleton";


export const SearchWordsGloballyPage = create(
  require("./search-words-globally-page.scss"), "SearchWordsGloballyPage",
  function ({
    ...rest
  }: {
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans, transNumber} = useTrans("searchWordsGloballyPage");

    const [query, setQuery, pending] = useSearchQuery({serializeQuery, deserializeQuery});
    const [hitResult] = useSuspenseResponseWithError("searchWordsGlobally", {parameter: query.parameter, ...calcOffsetSpec(query.page, 50)}, ["searchTimeout"]);
    const hitSize = hitResult?.[1] ?? null;

    const showHitSizeCap = query.parameter.options.shuffleSeed !== null && hitSize !== null && hitSize >= 50;

    const handleParameterCommit = useCallback(function (parameter: NormalWordParameter): void {
      setQuery({parameter, page: 0});
    }, [setQuery]);

    const handlePageSet = useCallback(function (page: number): void {
      setQuery((prevQuery) => ({...prevQuery, page}));
      window.scrollTo(0, 0);
    }, [setQuery]);

    return (
      <Page title={trans("title")} headerNode={<Header/>} {...rest}>
        <MainContainer styleName="main" width="wide">
          <div styleName="left">
            <div styleName="sticky">
              <SimpleSearchWordForm styleName="form" parameter={query.parameter} onParameterCommit={handleParameterCommit}/>
            </div>
          </div>
          <div styleName="right">
            <GoogleAdsense styleName="adsense" clientId="9429549748934508" slotId="2898231395"/>
            <div styleName="content">
              <div styleName="header">
                <div styleName="size">
                  {(pending) ? <LoadingIcon/> : (hitSize === null) ? null : (showHitSizeCap) ? <>{transNumber(50)}+</> : transNumber(hitSize)}
                </div>
              </div>
              {(hitResult !== undefined) ? (
                <SimpleWordList
                  words={hitResult[0]}
                  emptyType={(query.parameter.text.length > 0) ? "normal" : "noText"}
                  pageSpec={{size: 50, hitSize: hitResult[1], page: query.page, onPageSet: handlePageSet}}
                />
              ) : (
                <TimeoutView/>
              )}
            </div>
          </div>
        </MainContainer>
      </Page>
    );

  }
);


function serializeQuery(query: WordQuery): Search {
  const search = NormalWordParameter.serialize(query.parameter);
  search.set("page", query.page.toString());
  return search;
}

function deserializeQuery(search: Search): WordQuery {
  const parameter = NormalWordParameter.deserialize(search);
  const page = (search.get("page") !== null) ? +search.get("page")! : 0;
  return {parameter, page};
}

type WordQuery = {parameter: NormalWordParameter, page: number};
