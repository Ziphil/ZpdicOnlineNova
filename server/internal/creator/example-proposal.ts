//

import type {
  ExampleProposal as ExampleProposalSkeleton,
  ObjectId
} from "/server/internal/skeleton";
import {
  ExampleProposal
} from "/server/model";


export namespace ExampleProposalCreator {

  export function skeletonize(raw: ExampleProposal): ExampleProposalSkeleton {
    const skeleton = {
      id: raw.id.toString() as ObjectId,
      translation: raw.translation,
      comment: raw.comment ?? "",
      createdDate: raw.createdDate.toISOString()
    } satisfies ExampleProposalSkeleton;
    return skeleton;
  }

}