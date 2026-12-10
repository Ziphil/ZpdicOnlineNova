//

import type {
  ObjectId,
  WordProposal as WordProposalSkeleton
} from "/server/internal/skeleton";
import {
  WordProposal
} from "/server/model";


export namespace WordProposalCreator {

  export function skeletonize(raw: WordProposal): WordProposalSkeleton {
    const skeleton = {
      id: raw.id.toString() as ObjectId,
      term: raw.name,
      comment: raw.comment ?? "",
      createdDate: raw.createdDate.toISOString()
    } satisfies WordProposalSkeleton;
    return skeleton;
  }

}