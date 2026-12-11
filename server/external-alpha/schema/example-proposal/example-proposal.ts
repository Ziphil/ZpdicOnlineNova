//

import {InferType, object, string} from "yup";


export const EditableExampleProposal$In = object({

  translation: string().defined(),
  comment: string().default("")

});


export interface ExampleProposal$Out {

  id: string;
  translation: string;
  comment: string;
  createdDate: string;

}


export type EditableExampleProposal$In = InferType<typeof EditableExampleProposal$In>;
