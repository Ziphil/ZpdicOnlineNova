/* eslint-disable react/jsx-closing-bracket-location */

import {faPlus, faTrashAlt} from "@fortawesome/sharp-regular-svg-icons";
import dayjs from "dayjs";
import {ReactElement, useMemo} from "react";
import {AdditionalProps, Button, ButtonIconbag, Card, CardBody, CardFooter, GeneralIcon, MultiLineText, useTrans} from "zographia";
import {EditExampleDialog} from "/client/component/compound/edit-example-dialog";
import {EditExampleFormValue} from "/client/component/compound/edit-example-form";
import {create} from "/client/component/create";
import {DictionaryWithExecutors, ExampleProposal} from "/server/internal/skeleton";
import {useDiscardExampleProposal} from "./example-proposal-card-hook";


export const ExampleProposalCard = create(
  require("./example-proposal-card.scss"), "ExampleProposalCard",
  function ({
    dictionary,
    proposal,
    ...rest
  }: {
    dictionary: DictionaryWithExecutors,
    proposal: ExampleProposal,
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans, transDate} = useTrans("exampleProposalList");

    const formValue = useMemo(() => getFormValue(proposal), [proposal]);

    const discardProposal = useDiscardExampleProposal(dictionary, proposal);

    return (
      <Card styleName="root" {...rest}>
        <CardBody styleName="body">
          <div styleName="date">
            <time dateTime={dayjs(proposal.createdDate).toISOString()}>{transDate(proposal.createdDate)}</time>
          </div>
          <MultiLineText styleName="name">
            {proposal.translation}
          </MultiLineText>
          {(!!proposal.comment) && (
            <MultiLineText styleName="comment">
              {proposal.comment}
            </MultiLineText>
          )}
        </CardBody>
        <CardFooter styleName="footer">
          <EditExampleDialog dictionary={dictionary} initialData={{type: "form", value: formValue}} trigger={(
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


function getFormValue(proposal: ExampleProposal): EditExampleFormValue {
  const value = {
    number: null,
    sentence: "",
    translation: proposal.translation,
    supplement: "",
    tags: [],
    words: [],
    offer: null
  } satisfies EditExampleFormValue;
  return value;
}
