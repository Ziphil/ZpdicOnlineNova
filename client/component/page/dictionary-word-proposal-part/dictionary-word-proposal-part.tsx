/* eslint-disable react/jsx-closing-bracket-location */

import {faCommentQuestion} from "@fortawesome/sharp-regular-svg-icons";
import {ReactElement, useState} from "react";
import {AdditionalProps, Button, ButtonIconbag, GeneralIcon, useTrans} from "zographia";
import {AddWordProposalDialog} from "/client/component/compound/add-word-proposal-dialog";
import {WordProposalList} from "/client/component/compound/word-proposal-list";
import {create} from "/client/component/create";
import {useDictionary} from "/client/hook/dictionary";
import {useSuspenseResponse} from "/client/hook/request";
import {calcOffsetSpec} from "/client/util/misc";


export const DictionaryWordProposalPart = create(
  require("./dictionary-word-proposal-part.scss"), "DictionaryWordProposalPart",
  function ({
    ...rest
  }: {
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("dictionaryWordProposalPart");

    const dictionary = useDictionary();

    const [page, setPage] = useState(0);
    const [[hitProposals, hitSize]] = useSuspenseResponse("fetchWordProposals", {number: dictionary.number, ...calcOffsetSpec(page, 50)});

    return (
      <div styleName="root" {...rest}>
        <div styleName="list-container">
          <AddWordProposalDialog dictionary={dictionary} trigger={(
            <Button styleName="button" variant="light">
              <ButtonIconbag><GeneralIcon icon={faCommentQuestion}/></ButtonIconbag>
              {trans("button.addWordProposal")}
            </Button>
          )}/>
          <WordProposalList dictionary={dictionary} proposals={hitProposals} pageSpec={{size: 50, hitSize, page, onPageSet: setPage}}/>
        </div>
      </div>
    );

  }
);