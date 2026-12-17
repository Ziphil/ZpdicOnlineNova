/* eslint-disable react/jsx-closing-bracket-location */

import {faPlus, faTrashAlt} from "@fortawesome/sharp-regular-svg-icons";
import dayjs from "dayjs";
import {ReactElement, useMemo} from "react";
import {AdditionalProps, Button, ButtonIconbag, Card, CardBody, CardFooter, GeneralIcon, MultiLineText, useTrans} from "zographia";
import {EditWordDialog} from "/client/component/compound/edit-word-dialog";
import {create} from "/client/component/create";
import {DictionaryWithExecutors, EditableWord, WordProposal} from "/server/internal/skeleton";
import {useDiscardWordProposal} from "./word-proposal-card-hook";


export const WordProposalCard = create(
  require("./word-proposal-card.scss"), "WordProposalCard",
  function ({
    dictionary,
    proposal,
    ...rest
  }: {
    dictionary: DictionaryWithExecutors,
    proposal: WordProposal,
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans, transDate} = useTrans("wordProposalList");

    const word = useMemo(() => getWord(proposal), [proposal]);

    const discardProposal = useDiscardWordProposal(dictionary, proposal);

    return (
      <Card styleName="root" {...rest}>
        <CardBody styleName="body">
          <div styleName="date">
            <time dateTime={dayjs(proposal.createdDate).toISOString()}>{transDate(proposal.createdDate)}</time>
          </div>
          <MultiLineText styleName="name">
            {proposal.term}
          </MultiLineText>
          {(!!proposal.comment) && (
            <MultiLineText styleName="comment">
              {proposal.comment}
            </MultiLineText>
          )}
        </CardBody>
        <CardFooter styleName="footer">
          <EditWordDialog dictionary={dictionary} initialData={{type: "word", word}} trigger={(
            <Button scheme="secondary" variant="underline">
              <ButtonIconbag><GeneralIcon icon={faPlus}/></ButtonIconbag>
              {trans("button.add")}
            </Button>
          )}/>
          <Button scheme="red" variant="underline" onClick={discardProposal}>
            <ButtonIconbag><GeneralIcon icon={faTrashAlt}/></ButtonIconbag>
            {trans("button.discard")}
          </Button>
        </CardFooter>
      </Card>
    );

  }
);


function getWord(proposal: WordProposal): EditableWord {
  const word = {
    number: null,
    spelling: "",
    pronunciation: "",
    tags: [],
    sections: [{
      equivalents: [{titles: [], terms: [proposal.term], termString: proposal.term, hidden: false}],
      informations: [],
      phrases: [],
      variations: [],
      relations: []
    }]
  } satisfies EditableWord;
  return word;
}