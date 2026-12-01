/* eslint-disable react/jsx-closing-bracket-location */

import {ReactElement, useCallback, useState, useTransition} from "react";
import {AdditionalProps, Button, ButtonIconbag, GeneralIcon, LoadingIcon, useTrans} from "zographia";
import {GoogleAdsense} from "/client/component/atom/google-adsense";
import {fakScrollCirclePlus} from "/client/component/atom/icon";
import {ArticleList} from "/client/component/compound/article-list";
import {EditArticleDialog} from "/client/component/compound/edit-article-dialog";
import {create} from "/client/component/create";
import {useDictionary} from "/client/hook/dictionary";
import {useSuspenseResponse} from "/client/hook/request";
import {calcOffsetSpec} from "/client/util/misc";


export const DictionaryArticlePart = create(
  require("./dictionary-article-part.scss"), "DictionaryArticlePart",
  function ({
    ...rest
  }: {
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans, transNumber} = useTrans("dictionaryArticlePart");

    const dictionary = useDictionary();

    const [authorities] = useSuspenseResponse("fecthMyDictionaryAuthorities", {identifier: dictionary.number});

    const [page, setPage] = useState(0);
    const [pending, startTransition] = useTransition();
    const [[hitArticles, hitSize]] = useSuspenseResponse("searchArticles", {number: dictionary.number, ...calcOffsetSpec(page, 50)});

    const handlePageSet = useCallback(function (page: number): void {
      startTransition(() => {
        setPage(page);
      });
    }, []);

    return (
      <div styleName="root" {...rest}>
        <GoogleAdsense styleName="adsense" clientId="9429549748934508" slotId="2898231395"/>
        <div styleName="main">
          <div styleName="header">
            {(authorities?.includes("edit")) ? (
              <EditArticleDialog dictionary={dictionary} initialData={null} trigger={(
                <Button variant="light">
                  <ButtonIconbag><GeneralIcon icon={fakScrollCirclePlus}/></ButtonIconbag>
                  {trans("button.addArticle")}
                </Button>
              )}/>
            ) : (
              <div/>
            )}
            <div styleName="size">
              {(pending) ? <LoadingIcon/> : transNumber(hitSize)}
            </div>
          </div>
          <ArticleList dictionary={dictionary} articles={hitArticles} pageSpec={{size: 50, hitSize, page, onPageSet: handlePageSet}}/>
        </div>
      </div>
    );

  }
);