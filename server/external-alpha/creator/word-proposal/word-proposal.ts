//

import type {
  WordProposal$Out
} from "/server/external-alpha/schema";
import {
  WordProposal
} from "/server/model";


export namespace WordProposalCreator {

  export function skeletonize(raw: WordProposal): WordProposal$Out {
    const skeleton = {
      id: raw.id.toString(),
      term: raw.name,
      comment: raw.comment ?? "",
      createdDate: raw.createdDate.toISOString()
    } satisfies WordProposal$Out;
    return skeleton;
  }

}
