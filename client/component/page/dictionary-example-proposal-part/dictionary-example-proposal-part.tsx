/* eslint-disable react/jsx-closing-bracket-location */

import {faCommentQuestion} from "@fortawesome/sharp-regular-svg-icons";
import {ReactElement, useState} from "react";
import {AdditionalProps, Button, ButtonIconbag, GeneralIcon, useTrans} from "zographia";
import {AddExampleProposalDialog} from "/client/component/compound/add-example-proposal-dialog";
import {ExampleProposalList} from "/client/component/compound/example-proposal-list";
import {create} from "/client/component/create";
import {useDictionary} from "/client/hook/dictionary";
import {useSuspenseResponse} from "/client/hook/request";
import {calcOffsetSpec} from "/client/util/misc";


export const DictionaryExampleProposalPart = create(
  require("./dictionary-example-proposal-part.scss"), "DictionaryExampleProposalPart",
  function ({
    ...rest
  }: {
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("dictionaryExampleProposalPart");

    const dictionary = useDictionary();

    const [page, setPage] = useState(0);
    const [[hitProposals, hitSize]] = useSuspenseResponse("fetchExampleProposals", {number: dictionary.number, ...calcOffsetSpec(page, 50)});

    return (
      <div styleName="root" {...rest}>
        <div styleName="list-container">
          <AddExampleProposalDialog dictionary={dictionary} trigger={(
            <Button styleName="button" variant="light">
              <ButtonIconbag><GeneralIcon icon={faCommentQuestion}/></ButtonIconbag>
              {trans("button.addExampleProposal")}
            </Button>
          )}/>
          <ExampleProposalList dictionary={dictionary} proposals={hitProposals} pageSpec={{size: 50, hitSize, page, onPageSet: setPage}}/>
        </div>
      </div>
    );

  }
);