//

import {ReactElement} from "react";
import {AdditionalProps, List, ListBody, ListEmptyView, ListLoadingView, ListPagination, PageSpec, useTrans} from "zographia";
import {create} from "/client/component/create";
import {DictionaryWithExecutors, WordProposal} from "/server/internal/skeleton";
import {WordProposalCard} from "./word-proposal-card";


export const WordProposalList = create(
  require("./word-proposal-list.scss"), "WordProposalList",
  function ({
    dictionary,
    proposals,
    pageSpec,
    ...rest
  }: {
    dictionary: DictionaryWithExecutors,
    proposals: Array<WordProposal>,
    pageSpec: PageSpec,
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("wordProposalList");

    return (
      <List styleName="root" items={proposals} pageSpec={pageSpec} {...rest}>
        <ListBody styleName="body">
          {(proposal) => <WordProposalCard key={proposal.id} dictionary={dictionary} proposal={proposal}/>}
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