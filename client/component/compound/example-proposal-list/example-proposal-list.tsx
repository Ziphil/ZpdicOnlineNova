//

import {ReactElement} from "react";
import {AdditionalProps, List, ListBody, ListEmptyView, ListLoadingView, ListPagination, PageSpec, useTrans} from "zographia";
import {create} from "/client/component/create";
import {DictionaryWithExecutors, ExampleProposal} from "/server/internal/skeleton";
import {ExampleProposalCard} from "./example-proposal-card";


export const ExampleProposalList = create(
  require("./example-proposal-list.scss"), "ExampleProposalList",
  function ({
    dictionary,
    proposals,
    pageSpec,
    ...rest
  }: {
    dictionary: DictionaryWithExecutors,
    proposals: Array<ExampleProposal>,
    pageSpec: PageSpec,
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("exampleProposalList");

    return (
      <List styleName="root" items={proposals} pageSpec={pageSpec} {...rest}>
        <ListBody styleName="body">
          {(proposal) => <ExampleProposalCard key={proposal.id} dictionary={dictionary} proposal={proposal}/>}
          <ListLoadingView styleName="loading"/>
          <ListEmptyView styleName="loading">
            {trans("empty")}
          </ListEmptyView>
        </ListBody>
        <ListPagination styleName="pagination"/>
      </List>
    );

  }
);