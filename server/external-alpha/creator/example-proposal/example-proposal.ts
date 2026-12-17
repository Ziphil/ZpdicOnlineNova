//

import type {
  ExampleProposal$Out
} from "/server/external-alpha/schema";
import {
  ExampleProposal
} from "/server/model";


export namespace ExampleProposalCreator {

  export function skeletonize(raw: ExampleProposal): ExampleProposal$Out {
    const skeleton = {
      id: raw.id.toString(),
      translation: raw.translation,
      comment: raw.comment ?? "",
      createdDate: raw.createdDate.toISOString()
    } satisfies ExampleProposal$Out;
    return skeleton;
  }

}
