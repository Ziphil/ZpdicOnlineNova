/* eslint-disable react/jsx-closing-bracket-location */

import {faCommentQuestion} from "@fortawesome/sharp-regular-svg-icons";
import {ReactElement, useCallback} from "react";
import {AdditionalProps, Button, ButtonIconbag, GeneralIcon, LoadingIcon, useTrans} from "zographia";
import {GoogleAdsense} from "/client/component/atom/google-adsense";
import {Markdown} from "/client/component/atom/markdown";
import {AddWordProposalDialog} from "/client/component/compound/add-word-proposal-dialog";
import {SearchWordForm} from "/client/component/compound/search-word-form";
import {SuggestionCard} from "/client/component/compound/suggestion-card";
import {TimeoutView} from "/client/component/compound/timeout-view";
import {WordList} from "/client/component/compound/word-list";
import {create} from "/client/component/create";
import {useDictionary} from "/client/hook/dictionary";
import {useSuspenseResponse, useSuspenseResponseWithError} from "/client/hook/request";
import {Search, useSearchQuery} from "/client/hook/search";
import {getDictionarySpecialPaths} from "/client/util/dictionary";
import {calcOffsetSpec} from "/client/util/misc";
import {WordParameter} from "/server/internal/skeleton";
import {AddWordButton} from "./add-word-button";


export const DictionaryMainPart = create(
  require("./dictionary-main-part.scss"), "DictionaryMainPart",
  function ({
    ...rest
  }: {
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans, transNumber} = useTrans("dictionaryMainPart");

    const dictionary = useDictionary();

    const [authorities] = useSuspenseResponse("fecthMyDictionaryAuthorities", {identifier: dictionary.number});

    const [query, setQuery, pending] = useSearchQuery({serializeQuery, deserializeQuery});
    const [hitResult] = useSuspenseResponseWithError("searchWords", {number: dictionary.number, parameter: query.parameter, ...calcOffsetSpec(query.page, 50)}, ["searchTimeout"]);
    const hitSize = hitResult?.words[1] ?? null;

    const showHitSizeCap = query.parameter.kind === "normal" && query.parameter.options.shuffleSeed !== null && hitSize !== null && hitSize >= 50;

    const handleParameterCommit = useCallback(function (parameter: WordParameter): void {
      setQuery({parameter, page: 0, showExplanation: false});
    }, [setQuery]);

    const handlePageSet = useCallback(function (page: number): void {
      setQuery((prevQuery) => ({...prevQuery, page}));
      window.scrollTo(0, 0);
    }, [setQuery]);

    return (
      <div styleName="root" {...rest}>
        <div styleName="left">
          <div styleName="sticky">
            <SearchWordForm styleName="form" parameter={query.parameter} onParameterCommit={handleParameterCommit}/>
          </div>
        </div>
        <div styleName="right">
          <GoogleAdsense styleName="adsense" clientId="9429549748934508" slotId="2898231395"/>
          {(query.showExplanation && !!dictionary.explanation) && (
            <Markdown styleName="explanation" mode="article" specialPaths={getDictionarySpecialPaths(dictionary)} features={dictionary.settings.markdownFeatures}>
              {dictionary.explanation}
            </Markdown>
          )}
          <div styleName="main">
            <div styleName="header">
              {(authorities?.includes("edit")) ? (
                <AddWordButton dictionary={dictionary}/>
              ) : (dictionary.settings.enableWordProposal) ? (
                <AddWordProposalDialog dictionary={dictionary} trigger={(
                  <Button scheme="gray" variant="light">
                    <ButtonIconbag><GeneralIcon icon={faCommentQuestion}/></ButtonIconbag>
                    {trans("button.addWordProposal")}
                  </Button>
                )}/>
              ) : (
                <div/>
              )}
              <div styleName="size">
                {(pending) ? <LoadingIcon/> : (hitSize === null) ? null : (showHitSizeCap) ? <>{transNumber(50)}+</> : transNumber(hitSize)}
              </div>
            </div>
            {(hitResult !== undefined) ? (
              <>
                <SuggestionCard dictionary={dictionary} suggestions={hitResult.suggestions}/>
                <WordList
                  dictionary={dictionary}
                  words={hitResult.words[0]}
                  showInfo={true}
                  emptyType={(hitResult.suggestions.length > 0) ? "none" : (authorities?.includes("edit")) ? "create" : "proposal"}
                  pageSpec={{size: 50, hitSize: hitResult.words[1], page: query.page, onPageSet: handlePageSet}}
                />
              </>
            ) : (
              <TimeoutView/>
            )}
          </div>
        </div>
      </div>
    );

  }
);


function serializeQuery(query: WordQuery): Search {
  const search = WordParameter.serialize(query.parameter);
  search.set("page", query.page.toString());
  return search;
}

function deserializeQuery(search: Search): WordQuery {
  const parameter = WordParameter.deserialize(search);
  const page = (search.get("page") !== null) ? +search.get("page")! : 0;
  const showExplanation = search.size <= 0;
  return {parameter, page, showExplanation};
}

export type WordQuery = {parameter: WordParameter, page: number, showExplanation: boolean};
