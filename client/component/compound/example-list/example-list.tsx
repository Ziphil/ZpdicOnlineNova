/* eslint-disable react/jsx-closing-bracket-location */

import {faCommentQuestion, faPlus} from "@fortawesome/sharp-regular-svg-icons";
import {ReactElement} from "react";
import {AdditionalProps, Button, ButtonIconbag, GeneralIcon, List, ListBody, ListEmptyView, ListLoadingView, ListPagination, PageSpec, useTrans} from "zographia";
import {AddExampleProposalDialog} from "/client/component/compound/add-example-proposal-dialog";
import {EditExampleDialog} from "/client/component/compound/edit-example-dialog";
import {create} from "/client/component/create";
import {DictionaryWithExecutors, Example} from "/server/internal/skeleton";
import {ExampleCard} from "./example-card";


export const ExampleList = create(
  require("./example-list.scss"), "ExampleList",
  function ({
    dictionary,
    examples,
    showInfo = false,
    emptyType,
    pageSpec,
    ...rest
  }: {
    dictionary: DictionaryWithExecutors,
    examples: Array<Example>,
    showInfo?: boolean,
    emptyType: "create" | "proposal",
    pageSpec: PageSpec,
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("exampleList");

    return (
      <List styleName="root" items={examples} pageSpec={pageSpec} {...rest}>
        <ListBody styleName="body">
          {(example) => <ExampleCard key={example.id} dictionary={dictionary} example={example} showInfo={showInfo}/>}
          <ListLoadingView/>
          <ListEmptyView styleName="empty">
            <span>
              {trans("empty")}
            </span>
            {(emptyType === "create") ? (
              <EditExampleDialog dictionary={dictionary} initialData={null} trigger={(
                <Button scheme="gray" variant="light">
                  <ButtonIconbag><GeneralIcon icon={faPlus}/></ButtonIconbag>
                  {trans("button.create")}
                </Button>
              )}/>
            ) : (emptyType === "proposal" && dictionary.settings.enableExampleProposal) ? (
              <AddExampleProposalDialog dictionary={dictionary} trigger={(
                <Button scheme="gray" variant="light">
                  <ButtonIconbag><GeneralIcon icon={faCommentQuestion}/></ButtonIconbag>
                  {trans("button.proposal")}
                </Button>
              )}/>
            ) : null}
          </ListEmptyView>
        </ListBody>
        <ListPagination styleName="pagination"/>
      </List>
    );

  }
);