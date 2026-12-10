//

import {DateString, ObjectId} from "/server/internal/skeleton/common";


export interface ExampleProposal {

  id: ObjectId;
  translation: string;
  comment: string;
  createdDate: DateString;

}