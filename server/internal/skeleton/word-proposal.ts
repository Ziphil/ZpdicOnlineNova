//

import {DateString, ObjectId} from "/server/internal/skeleton/common";


export interface WordProposal {

  id: ObjectId;
  term: string;
  comment: string;
  createdDate: DateString;

}