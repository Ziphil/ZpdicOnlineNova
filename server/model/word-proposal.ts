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


@modelOptions({schemaOptions: {collection: "commissions"}})
@index({"dictionary": 1, "createdDate": -1, "_id": -1})
export class WordProposalSchema {

  @prop({required: true, ref: "DictionarySchema"})
  public dictionary!: Ref<DictionarySchema>;

  @prop({required: true, maxlength: DICTIONARY_LIMITS.wordProposal.termLength})
  public name!: string;

  @prop({maxlength: DICTIONARY_LIMITS.wordProposal.commentLength})
  public comment?: string;

  @prop({required: true})
  public createdDate!: Date;

  public static async fetchByDictionary(dictionary: Dictionary, range?: QueryRange): Promise<WithSize<WordProposal>> {
    const query = WordProposalModel.find().where("dictionary", dictionary).sort("-createdDate");
    const result = await QueryRange.restrictWithSize(query, range);
    return result;
  }

  public static async fetchOneByDictionaryAndId(dictionary: Dictionary, id: string): Promise<WordProposal | null> {
    if (isValidObjectId(id)) {
      const proposal = await WordProposalModel.findById(id).where("dictionary", dictionary);
      return proposal;
    } else {
      return null;
    }
  }

  public static async add(dictionary: Dictionary, name: string, comment?: string): Promise<WordProposal> {
    const createdDate = new Date();
    const proposal = new WordProposalModel({dictionary, name, comment, createdDate});
    await proposal.assertSchema();
    await proposal.save();
    return proposal;
  }

  public async assertSchema(this: WordProposal): Promise<void> {
    try {
      await this.validate();
    } catch (error) {
      if (error instanceof Error && error.name === "ValidationError") {
        throw new CustomError("invalidWordProposal");
      } else {
        throw error;
      }
    }
  }

  public async discard(this: WordProposal): Promise<void> {
    await this.deleteOne();
  }

}


export type WordProposal = DocumentType<WordProposalSchema>;
export const WordProposalModel = getModelForClass(WordProposalSchema);