//

import {
  DocumentType,
  Ref,
  getModelForClass,
  index,
  modelOptions,
  prop
} from "@typegoose/typegoose";
import {isValidObjectId} from "mongoose";
import {DICTIONARY_LIMITS} from "/server/model/constant";
import {Dictionary, DictionarySchema} from "/server/model/dictionary/dictionary";
import {CustomError} from "/server/model/error";
import {QueryRange, WithSize} from "/server/util/query";


@modelOptions({schemaOptions: {collection: "exampleProposals"}})
@index({"dictionary": 1, "createdDate": -1, "_id": -1})
export class ExampleProposalSchema {

  @prop({required: true, ref: "DictionarySchema"})
  public dictionary!: Ref<DictionarySchema>;

  @prop({required: true, maxlength: DICTIONARY_LIMITS.exampleProposal.translationLength})
  public translation!: string;

  @prop({maxlength: DICTIONARY_LIMITS.exampleProposal.commentLength})
  public comment?: string;

  @prop({required: true})
  public createdDate!: Date;

  public static async fetchByDictionary(dictionary: Dictionary, range?: QueryRange): Promise<WithSize<ExampleProposal>> {
    const query = ExampleProposalModel.find().where("dictionary", dictionary).sort("-createdDate");
    const result = await QueryRange.restrictWithSize(query, range);
    return result;
  }

  public static async fetchOneByDictionaryAndId(dictionary: Dictionary, id: string): Promise<ExampleProposal | null> {
    if (isValidObjectId(id)) {
      const proposal = await ExampleProposalModel.findById(id).where("dictionary", dictionary);
      return proposal;
    } else {
      return null;
    }
  }

  public static async add(dictionary: Dictionary, translation: string, comment?: string): Promise<ExampleProposal> {
    const createdDate = new Date();
    const proposal = new ExampleProposalModel({dictionary, translation, comment, createdDate});
    await proposal.assertSchema();
    await proposal.save();
    return proposal;
  }

  public async assertSchema(this: ExampleProposal): Promise<void> {
    try {
      await this.validate();
    } catch (error) {
      if (error instanceof Error && error.name === "ValidationError") {
        throw new CustomError("invalidExampleProposal");
      } else {
        throw error;
      }
    }
  }

  public async discard(this: ExampleProposal): Promise<void> {
    await this.deleteOne();
  }

}


export type ExampleProposal = DocumentType<ExampleProposalSchema>;
export const ExampleProposalModel = getModelForClass(ExampleProposalSchema);