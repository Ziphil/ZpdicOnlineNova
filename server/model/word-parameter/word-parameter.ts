//

import {Aggregate} from "mongoose";
import {Dictionary} from "/server/model/dictionary/dictionary";
import {Word} from "/server/model/word/word";
import {LiteralType, LiteralUtilType} from "/server/util/literal-type";
import {escapeRegexp} from "/server/util/misc";
import {QueryLike} from "/server/util/query";


export abstract class WordParameter {

  /** この検索パラメータで単語を検索するためのクエリを返します。
   * `QueryRange` で件数とともに取得する際に DB への問い合わせを 1 回で済ませたい場合 (シャッフル時など) は、`Promise` を返すことがあります。
   * 呼び出し側は、このメソッドを呼んだ時点で DB への問い合わせが始まり得るので、呼び出したら速やかに結果を待ってください。
   * 実装側は、`Promise` の代わりに `Aggregate` を返すと `then` されるたびに再実行されるので、必ず `exec()` してから返してください。*/
  public abstract createQuery(dictionaries: Array<Dictionary>): QueryLike<Array<Word>, Word>;

  /** この検索パラメータからサジェストされる単語を検索するためのクエリを返します。
   * 何もサジェストする必要がない場合は `null` を返します。*/
  public abstract createSuggestionQuery(dictionaries: Array<Dictionary>): Aggregate<Array<RawSuggestion>> | null;

  protected static createKeys(mode: WordMode): Array<string> {
    if (mode === "spelling") {
      return ["name"];
    } else if (mode === "term") {
      return ["sections.equivalents.names", "sections.phrases.terms"];
    } else if (mode === "both") {
      return ["name", "sections.equivalents.names", "sections.phrases.terms"];
    } else if (mode === "tag") {
      return ["tags"];
    } else if (mode === "information") {
      return ["sections.informations.text"];
    } else if (mode === "variation") {
      return ["sections.variations.name"];
    } else if (mode === "relation") {
      return ["sections.relations.name"];
    } else if (mode === "content") {
      return ["name", "sections.equivalents.names", "sections.phrases.terms", "sections.informations.text", "sections.variations.name", "sections.relations.name"];
    } else {
      const dummy = mode satisfies never;
      throw new Error("cannot happen");
    }
  }

  protected static createNeedle(text: string, type: WordType, ignoreOptions: WordIgnoreOptions): string | RegExp {
    const escapedText = escapeRegexp(text);
    if (type === "exact") {
      if (ignoreOptions.case) {
        return new RegExp("^" + escapedText + "$", "i");
      } else {
        return text;
      }
    } else if (type === "prefix") {
      const flags = (ignoreOptions.case) ? "i" : undefined;
      return new RegExp("^" + escapedText, flags);
    } else if (type === "suffix") {
      const flags = (ignoreOptions.case) ? "i" : undefined;
      return new RegExp(escapedText + "$", flags);
    } else if (type === "part") {
      const flags = (ignoreOptions.case) ? "i" : undefined;
      return new RegExp(escapedText, flags);
    } else if (type === "regular") {
      try {
        const flags = (ignoreOptions.case) ? "i" : undefined;
        return new RegExp(text, flags);
      } catch (error) {
        return "";
      }
    } else {
      const dummy = type satisfies never;
      throw new Error("cannot happen");
    }
  }

  protected static createSortKey(order: WordOrder): string {
    const mode = order.mode;
    const directionSign = (order.direction === "ascending") ? "" : "-";
    if (mode === "unicode") {
      return `${directionSign}name ${directionSign}_id`;
    } else if (mode === "custom") {
      return `${directionSign}sortString ${directionSign}_id`;
    } else if (mode === "updatedDate") {
      return `${directionSign}updatedDate ${directionSign}_id`;
    } else if (mode === "createdDate") {
      return `${directionSign}createdDate ${directionSign}_id`;
    } else {
      const dummy = mode satisfies never;
      throw new Error("cannot happen");
    }
  }

}


export const WORD_MODES = ["spelling", "term", "both", "tag", "information", "variation", "relation", "content"] as const;
export type WordMode = LiteralType<typeof WORD_MODES>;
export const WordModeUtil = LiteralUtilType.create(WORD_MODES);

export const WORD_TYPES = ["exact", "prefix", "suffix", "part", "regular"] as const;
export type WordType = LiteralType<typeof WORD_TYPES>;
export const WordTypeUtil = LiteralUtilType.create(WORD_TYPES);

export const WORD_ORDER_MODES = ["unicode", "custom", "updatedDate", "createdDate"] as const;
export type WordOrderMode = LiteralType<typeof WORD_ORDER_MODES>;
export const WordOrderModeUtil = LiteralUtilType.create(WORD_ORDER_MODES);

export const WORD_ORDER_DIRECTIONS = ["ascending", "descending"] as const;
export type WordOrderDirection = LiteralType<typeof WORD_ORDER_DIRECTIONS>;
export const WordOrderDirectionUtil = LiteralUtilType.create(WORD_ORDER_DIRECTIONS);

export type WordOrder = {mode: WordOrderMode, direction: WordOrderDirection};
export type WordIgnoreOptions = {case: boolean};
export type RawSuggestion = {title: string, word: Word};