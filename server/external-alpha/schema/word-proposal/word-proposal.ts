//

import {InferType, object, string} from "yup";


export const EditableWordProposal$In = object({

  term: string().defined(),
  comment: string().default("")

});


export interface WordProposal$Out {

  id: string;
  term: string;
  comment: string;
  createdDate: string;

}


export type EditableWordProposal$In = InferType<typeof EditableWordProposal$In>;
