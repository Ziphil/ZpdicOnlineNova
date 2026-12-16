//

import {
  DocumentType,
  Ref,
  getModelForClass,
  index,
  isDocument,
  modelOptions,
  prop
} from "@typegoose/typegoose";
import Fuse from "fuse.js";
import type {DictionaryStatistics, WordSpellingFrequencies} from "/server/internal/skeleton";
import {Article, ArticleModel, EditableArticle} from "/server/model/article/article";
import {Deserializer} from "/server/model/dictionary/deserializer";
import {DICTIONARY_AUTHORITIES, DictionaryAuthority, DictionaryAuthorityUtil} from "/server/model/dictionary/dictionary-authority";
import {DictionaryMaxNumbersModel, DictionaryMaxNumbersSchema} from "/server/model/dictionary/dictionary-max-numbers";
import {DictionarySettings, DictionarySettingsModel, DictionarySettingsSchema} from "/server/model/dictionary/dictionary-settings";
import {DictionaryLimitsModel, DictionaryLimitsSchema} from "/server/model/dictionary/limits/dictionary-limits";
import {ResolvedDictionaryWordLimits} from "/server/model/dictionary/limits/dictionary-word-limits";
import {OldDictionaryModel} from "/server/model/dictionary/old-dictionary";
import {Serializer} from "/server/model/dictionary/serializer";
import {DictionaryParameter} from "/server/model/dictionary-parameter/dictionary-parameter";
import {CustomError} from "/server/model/error";
import {EditableExample, Example, ExampleModel} from "/server/model/example/example";
import {ExampleParameter} from "/server/model/example-parameter/example-parameter";
import {InvitationModel} from "/server/model/invitation";
import {Member, MemberModel} from "/server/model/member/member";
import {EditableTemplateWord} from "/server/model/template-word/template-word";
import {User, UserSchema} from "/server/model/user/user";
import {OldWord, OldWordModel} from "/server/model/word/old-word";
import {Relation} from "/server/model/word/relation";
import {Suggestion} from "/server/model/word/suggestion";
import {EditableWord, Word, WordModel} from "/server/model/word/word";
import {NormalWordParameter} from "/server/model/word-parameter/normal-word-parameter";
import {WordParameter} from "/server/model/word-parameter/word-parameter";
import {calcDictionaryStatistics, calcWordSpellingFrequencies} from "/server/util/dictionary";
import {LiteralType, LiteralUtilType} from "/server/util/literal-type";
import {LogUtil} from "/server/util/log";
import {isMongoTimeoutError} from "/server/util/mongo";
import {QueryRange, WithSize} from "/server/util/query";
import {createSequentialQueue} from "/server/util/queue";
import {IDENTIFIER_REGEXP, calcDataSize} from "/server/util/validation";


export const DICTIONARY_STATUSES = ["ready", "saving", "error"] as const;
export type DictionaryStatus = LiteralType<typeof DICTIONARY_STATUSES>;
export const DictionaryStatusUtil = LiteralUtilType.create(DICTIONARY_STATUSES);

export const DICTIONARY_VISIBILITIES = ["public", "unlisted", "private"] as const;
export type DictionaryVisibility = LiteralType<typeof DICTIONARY_VISIBILITIES>;
export const DictionaryVisibilityUtil = LiteralUtilType.create(DICTIONARY_VISIBILITIES);


@modelOptions({schemaOptions: {collection: "dictionaries", minimize: false}})
@index({"paramName": 1}, {"sparse": true})
@index({"visibility": 1, "updatedDate": -1, "number": -1})
@index({"visibility": 1, "createdDate": -1, "updatedDate": -1, "number": -1})
@index({"visibility": 1, "updatedDate": -1, "_id": -1})
@index({"visibility": 1, "createdDate": -1, "_id": -1})
@index({"user": 1})
export class DictionarySchema {

  @prop({required: true, ref: "UserSchema"})
  public user!: Ref<UserSchema>;

  @prop({required: true, unique: true})
  public number!: number;

  @prop({validate: IDENTIFIER_REGEXP})
  public paramName?: string;

  @prop({required: true})
  public name!: string;

  @prop({required: true, enum: DICTIONARY_STATUSES})
  public status!: DictionaryStatus;

  @prop({required: true, enum: DICTIONARY_VISIBILITIES})
  public visibility!: DictionaryVisibility;

  @prop()
  public explanation?: string;

  @prop({required: true})
  public settings!: DictionarySettingsSchema;

  @prop({required: true})
  public maxNumbers!: DictionaryMaxNumbersSchema;

  @prop({required: true})
  public limits!: DictionaryLimitsSchema;

  @prop()
  public createdDate?: Date;

  @prop()
  public updatedDate?: Date;

  public static async addEmpty(name: string, user: User): Promise<Dictionary> {
    await user.assertDictionaryCountLimits();
    const dictionary = new DictionaryModel({
      user,
      number: await DictionaryModel.fetchNextNumber(),
      name,
      status: "ready",
      visibility: "public",
      settings: DictionarySettingsModel.createDefault(),
      maxNumbers: DictionaryMaxNumbersModel.createDefault(),
      limits: DictionaryLimitsModel.createDefault(),
      createdDate: new Date(),
      updatedDate: new Date()
    });
    await dictionary.save();
    return dictionary;
  }

  public static async fetch(order: string, range?: QueryRange): Promise<WithSize<Dictionary>> {
    const sortArg = (order === "createdDate") ? "-createdDate -updatedDate -number" : "-updatedDate -number";
    const query = DictionaryModel.find().where("visibility", "public").sort(sortArg);
    const result = await QueryRange.restrictWithSize(query, range);
    return result;
  }

  public static async fetchOneByNumber(number: number): Promise<Dictionary | null> {
    const dictionary = await DictionaryModel.findOne().where("number", number);
    return dictionary;
  }

  public static async fetchOneByIdentifier(identifier: number | string): Promise<Dictionary | null> {
    const value = (typeof identifier === "number") ? identifier : (identifier.match(/^\d+$/)) ? +identifier : identifier;
    const key = (typeof value === "number") ? "number" : "paramName";
    const dictionary = await DictionaryModel.findOne().where(key, value);
    return dictionary;
  }

  /** 指定されたユーザーが関与している辞書のうち、自分自身から見ることのできるものを全て返します。
   * `me` に `null` を指定した場合は、ユーザーに関わらず全員が見ることのできる辞書のみを返します (公開範囲が限定公開以下のものは除外される)。*/
  public static async fetchByUser(user: User, me: Pick<User, "id"> | null): Promise<Array<Dictionary>> {
    const meInvolvedDictionaryIds = (me !== null) ? await MemberModel.fetchDictionaryIdsByUser(me, "edit") : [];
    const dictionaries = await DictionaryModel.find().where("user", user).or([
      {"visibility": "public"},
      DictionaryModel.find().where("user", me).getFilter(),
      DictionaryModel.find().in("_id", meInvolvedDictionaryIds).getFilter()
    ]).sort({"updatedDate": -1, "number": -1}).exec();
    return dictionaries;
  }

  /** 自分自身が関与している辞書を全て返します。
   * これは、自分が所有している辞書と、自分が編集権限をもっている辞書から成ります。 */
  public static async fetchInvolvedByMe(me: Pick<User, "id">): Promise<Array<Dictionary>> {
    const meInvolvedDictionaryIds = await MemberModel.fetchDictionaryIdsByUser(me, "edit");
    const dictionaries = await DictionaryModel.find().or([
      DictionaryModel.find().where("user", me).getFilter(),
      DictionaryModel.find().in("_id", meInvolvedDictionaryIds).getFilter()
    ]).sort({"updatedDate": -1, "number": -1}).exec();
    return dictionaries;
  }

  public static async search(parameter: DictionaryParameter, range?: QueryRange): Promise<WithSize<Dictionary>> {
    const query = parameter.createQuery();
    const dictionaries = await QueryRange.restrictWithSize(query, range);
    return dictionaries;
  }

  /** 公開されている全ての辞書を横断し、与えられた検索パラメータにヒットした単語のリストを、各単語が属する辞書とともに返します。
   * 検索文字列が空の場合は、全単語がヒットしてしまうのを避けるため、DB を検索せずに空のリストを返します。*/
  public static async searchWordsGlobally(parameter: NormalWordParameter, range?: QueryRange): Promise<WithSize<{dictionary: Dictionary, word: Word}>> {
    if (parameter.text.length > 0) {
      const dictionaries = await DictionaryModel.find().where("visibility", "public");
      const dictionaryMap = new Map(dictionaries.map((dictionary) => [dictionary.id, dictionary] as const));
      const query = parameter.createQuery(dictionaries);
      const [words, size] = await DictionarySchema.rethrowSearchTimeout(QueryRange.restrictWithSize(query, range));
      const hitResults = words.map((word) => ({dictionary: dictionaryMap.get(word.dictionary.toString())!, word}));
      return [hitResults, size];
    } else {
      return [[], 0];
    }
  }

  /** ファイルから読み込んだデータが各種の上限に違反していないか検査します。
   * `upload` の内部から、既存のデータを削除する前に呼び出されます。
   * このメソッドは DB への書き込みを一切行いません。
   * `deserializer` にはデシリアライズ開始前 (`start` メソッドを呼ぶ前) のデシリアライザを渡してください。*/
  public async assertUploadable(this: Dictionary, deserializer: Deserializer): Promise<void> {
    const limits = this.limits.resolve();
    await new Promise<void>((resolve, reject) => {
      const counts = {word: 0, example: 0};
      const queue = createSequentialQueue();
      deserializer.on("words", (words) => {
        counts.word += words.length;
        const count = counts.word;
        queue.enqueue(async () => {
          if (count > limits.dictionary.wordCount) {
            throw new CustomError("wordCountExceeded");
          }
          for (const word of words) {
            await word.assertLimits(limits.word);
          }
        });
      });
      deserializer.on("examples", (examples) => {
        counts.example += examples.length;
        const count = counts.example;
        queue.enqueue(async () => {
          if (count > limits.dictionary.exampleCount) {
            throw new CustomError("exampleCountExceeded");
          }
          for (const example of examples) {
            await example.assertLimits(limits.example);
          }
        });
      });
      deserializer.on("end", () => {
        queue.settle().then(resolve, reject);
      });
      deserializer.on("error", (error) => {
        LogUtil.error("model/dictionary/assertUploadable", null, error);
        reject(error);
      });
      deserializer.start();
    });
    LogUtil.log("model/dictionary/assertUploadable", {number: this.number});
  }

  /** この辞書に登録されているデータを全て削除し、ファイルから読み込んだデータを代わりに保存します。
   * 辞書の内部データも、ファイルから読み込んだものに更新されます。
   * 既存のデータの削除は、`assertUploadable` による検査を通過した後に行われるので、上限に違反したファイルによってデータが失われることはありません。
   * ファイルから読み込んだデータの番号はそのまま使うので、保持している最大番号も併せて更新します。
   * ただし、履歴データの番号と重複しないように、最大番号は減少させません。
   * ファイルを 2 回読み込むため、`createDeserializer` にはデシリアライザを生成する関数を渡してください。 */
  public async upload(this: Dictionary, createDeserializer: () => Deserializer): Promise<Dictionary> {
    await this.assertUploadable(createDeserializer());
    const deserializer = createDeserializer();
    await this.startUpload();
    const maxNumbers = {word: this.maxNumbers.word, example: this.maxNumbers.example};
    const settings = this.settings as any;
    await new Promise<Dictionary>((resolve, reject) => {
      const counts = {word: 0, example: 0};
      const queue = createSequentialQueue();
      deserializer.on("words", (words) => {
        queue.enqueue(async () => {
          await WordModel.insertMany(words);
          counts.word += words.length;
          maxNumbers.word = Math.max(maxNumbers.word, ...words.map((word) => word.number));
          LogUtil.log("model/dictionary/upload", {number: this.number, counts});
          LogUtil.log("model/dictionary/upload", Object.fromEntries(Object.entries(process.memoryUsage()).map(([key, value]) => [key.toLowerCase(), Math.round(value / 1048576 * 100) / 100])));
        });
      });
      deserializer.on("examples", (examples) => {
        queue.enqueue(async () => {
          await ExampleModel.insertMany(examples);
          counts.example += examples.length;
          maxNumbers.example = Math.max(maxNumbers.example, ...examples.map((example) => example.number));
          LogUtil.log("model/dictionary/upload", {number: this.number, counts});
          LogUtil.log("model/dictionary/upload", Object.fromEntries(Object.entries(process.memoryUsage()).map(([key, value]) => [key.toLowerCase(), Math.round(value / 1048576 * 100) / 100])));
        });
      });
      deserializer.on("property", (key, value) => {
        if (value !== undefined) {
          this[key] = value;
        }
      });
      deserializer.on("settings", (key, value) => {
        if (value !== undefined) {
          settings[key] = value;
        }
      });
      deserializer.on("end", () => {
        queue.settle().then(() => {
          this.status = "ready";
          this.settings = settings;
          this.maxNumbers.word = maxNumbers.word;
          this.maxNumbers.example = maxNumbers.example;
          resolve(this);
        }, (error) => {
          this.status = "error";
          LogUtil.error("model/dictionary/upload", null, error);
          reject(error);
        });
      });
      deserializer.on("error", (error) => {
        this.status = "error";
        LogUtil.error("model/dictionary/upload", null, error);
        reject(error);
      });
      deserializer.start();
    });
    await this.save();
    return this;
  }

  public async startUpload(this: Dictionary): Promise<void> {
    this.status = "saving";
    this.updatedDate = new Date();
    await this.save();
    await Promise.all([
      WordModel.deleteMany().where("dictionary", this),
      ExampleModel.deleteMany().where("dictionary", this)
    ]);
    LogUtil.log("model/dictionary/startUpload", {number: this.number});
  }

  /** この辞書に登録されているデータを JSON ファイルに出力します。
   * `serializer` にはシリアライズ開始前 (`start` メソッドを呼ぶ前) のシリアライザを渡してください。 */
  public async download(this: Dictionary, serializer: Serializer): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      serializer.on("end", () => {
        resolve();
      });
      serializer.on("error", (error) => {
        reject(error);
      });
      serializer.start();
    });
  }

  /** この辞書を削除します。
   * この辞書データを `dictionaries` コレクションから物理削除した上で、同じ内容に削除日時を付加した履歴データを `oldDictionaries` コレクションに移動します。
   * 万が一削除した辞書を復元する必要が生じたときに削除する直前の状態に戻せるように、`_id` を保持したまま移動し、また、この辞書に属する単語データなどの削除は行いません。*/
  public async discard(this: Dictionary): Promise<void> {
    await InvitationModel.deleteMany({}).where("dictionary", this);
    const oldDictionary = new OldDictionaryModel(this.toObject({depopulate: true}));
    oldDictionary.deletedDate = new Date();
    await oldDictionary.save();
    await DictionaryModel.deleteOne().where("_id", this["_id"]);
  }

  public async fetchOneWordByNumber(this: Dictionary, number: number): Promise<Word | null> {
    const query = WordModel.findOne().where("dictionary", this).where("number", number);
    const word = await query.exec();
    return word;
  }

  public async fetchWordSpellings<N extends number>(this: Dictionary, numbers: Array<N>): Promise<Record<N, string | null>> {
    const words = await WordModel.find().where("dictionary", this).where("number", numbers).select(["number", "name"]).lean();
    const spellingMap = new Map(words.map((word) => [word.number, word.name]));
    const entries = numbers.map((number) => [number, spellingMap.get(number) ?? null] as const);
    const names = Object.fromEntries(entries) as any;
    return names;
  }

  public async checkDuplicateWordSpelling(this: Dictionary, name: string, excludedWordNumber?: number): Promise<boolean> {
    let query = WordModel.findOne().where("dictionary", this).where("name", name);
    if (excludedWordNumber !== undefined) {
      query = query.ne("number", excludedWordNumber);
    }
    const word = await query.exec();
    return word !== null;
  }

  public async changeParamName(this: Dictionary, paramName: string): Promise<Dictionary> {
    if (paramName !== "") {
      const formerDictionary = await DictionaryModel.findOne().where("paramName", paramName);
      if (formerDictionary && formerDictionary.id !== this.id) {
        throw new CustomError("duplicateDictionaryParamName");
      }
      this.paramName = paramName;
    } else {
      this.paramName = undefined;
    }
    await this.save();
    return this;
  }

  public async changeName(this: Dictionary, name: string): Promise<Dictionary> {
    this.name = name;
    await this.save();
    return this;
  }

  public async changeVisibility(this: Dictionary, visibility: DictionaryVisibility): Promise<Dictionary> {
    this.visibility = visibility;
    await this.save();
    return this;
  }

  public async changeExplanation(this: Dictionary, explanation: string): Promise<Dictionary> {
    this.explanation = explanation;
    await this.save();
    return this;
  }

  public async changeSettings(this: Dictionary, settings: Partial<DictionarySettings>): Promise<Dictionary> {
    const anySettings = this.settings as any;
    for (const [key, value] of Object.entries(settings)) {
      if (value !== undefined) {
        anySettings[key] = value;
      }
    }
    await this.save();
    return this;
  }

  public async editTemplateWord(this: Dictionary, word: EditableTemplateWord): Promise<Dictionary> {
    const limits = this.limits.resolve().word;
    this.assertTemplateWordSizeLimits(word, limits);
    this.assertTemplateWordFieldLimits(word, limits);
    const currentTemplateWords = this.settings.templateWords ?? [];
    const index = currentTemplateWords.findIndex((currentTemplateWord) => (currentTemplateWord as any)["_id"].toString() === word.id);
    if (index >= 0) {
      currentTemplateWords[index] = word;
    } else {
      currentTemplateWords.push(word);
    }
    this.settings.templateWords = currentTemplateWords;
    await this.assertTemplateWordSchema();
    await this.save();
    return this;
  }

  /** テンプレート単語データ全体の大きさが上限を超えていないか検査します。
   * 上限は通常の単語データと共通です。*/
  public assertTemplateWordSizeLimits(word: EditableTemplateWord, limits: ResolvedDictionaryWordLimits): void {
    if (calcDataSize(word) > limits.size) {
      throw new CustomError("wordSizeExceeded");
    }
  }

  /** テンプレート単語データの各フィールドが辞書ごとの上限を超えていないか検査します。
   * 見出しの長さを除いて、上限は通常の単語データと共通です。*/
  public assertTemplateWordFieldLimits(word: EditableTemplateWord, limits: ResolvedDictionaryWordLimits): void {
    const valid = (
      word.name.length <= limits.spellingLength &&
      word.pronunciation.length <= limits.pronunciationLength &&
      word.tags.length <= limits.tagCount &&
      word.tags.every((tag) => tag.length <= limits.tagLength) &&
      word.sections.length <= limits.sectionCount &&
      word.sections.every((section) => (
        section.equivalents.length <= limits.equivalentCountPerSection &&
        section.informations.length <= limits.informationCountPerSection &&
        section.informations.every((information) => information.title.length <= limits.informationTitleLength && information.text.length <= limits.informationTextLength) &&
        section.phrases.length <= limits.phraseCountPerSection &&
        section.variations.length <= limits.variationCountPerSection &&
        section.relations.length <= limits.relationCountPerSection
      ))
    );
    if (!valid) {
      throw new CustomError("invalidWord");
    }
  }

  /** テンプレート単語データがスキーマの制約を満たしているか検査します。
   * スキーマに設定されている上限は辞書ごとの上限の上界にあたるので、この検査は最後の防波堤として機能します。
   * 辞書データ全体ではなくテンプレート単語のみを検証することで、無関係なフィールドの不備が上限違反として報告されるのを防ぎます。*/
  public async assertTemplateWordSchema(this: Dictionary): Promise<void> {
    try {
      await this.validate(["settings.templateWords"]);
    } catch (error) {
      if (error instanceof Error && error.name === "ValidationError") {
        throw new CustomError("invalidWord");
      } else {
        throw error;
      }
    }
  }

  public async discardTemplateWord(this: Dictionary, id: string): Promise<Dictionary> {
    const currentTemplateWords = this.settings.templateWords ?? [];
    const index = currentTemplateWords.findIndex((currentTemplateWord) => (currentTemplateWord as any)["_id"].toString() === id);
    if (index >= 0) {
      currentTemplateWords.splice(index, 1);
    } else {
      throw new CustomError("noSuchDictionaryTemplateWord");
    }
    this.settings.templateWords = currentTemplateWords;
    await this.save();
    return this;
  }

  public async editWord(this: Dictionary, word: EditableWord, user: User): Promise<Word> {
    if (this.status !== "saving") {
      const resultWord = await WordModel.edit(this, word, user);
      await this.updateOne({status: "ready", updatedDate: new Date()});
      return resultWord;
    } else {
      throw new CustomError("dictionarySaving");
    }
  }

  public async discardWord(this: Dictionary, number: number): Promise<Word> {
    if (this.status !== "saving") {
      const word = await WordModel.discard(this, number);
      return word;
    } else {
      throw new CustomError("dictionarySaving");
    }
  }

  public async addRelation(this: Dictionary, number: number, relation: Relation): Promise<Word | null> {
    if (this.status !== "saving") {
      const word = await WordModel.addRelation(this, number, relation);
      return word;
    } else {
      throw new CustomError("dictionarySaving");
    }
  }

  public async fetchOneExampleByNumber(this: Dictionary, number: number): Promise<Example | null> {
    const query = ExampleModel.findOne().where("dictionary", this).where("number", number);
    const example = await query.exec();
    return example;
  }

  public async editExample(this: Dictionary, example: EditableExample, user: User): Promise<Example> {
    if (this.status !== "saving") {
      const resultExample = await ExampleModel.edit(this, example, user);
      await this.updateOne({status: "ready", updatedDate: new Date()});
      return resultExample;
    } else {
      throw new CustomError("dictionarySaving");
    }
  }

  public async discardExample(this: Dictionary, number: number): Promise<Example> {
    if (this.status !== "saving") {
      const example = await ExampleModel.discard(this, number);
      return example;
    } else {
      throw new CustomError("dictionarySaving");
    }
  }

  public async fetchOneArticleByNumber(this: Dictionary, number: number): Promise<Article | null> {
    const query = ArticleModel.findOne().where("dictionary", this).where("number", number);
    const article = await query.exec();
    return article;
  }

  public async editArticle(this: Dictionary, article: EditableArticle, user: User): Promise<Article> {
    if (this.status !== "saving") {
      const resultArticle = await ArticleModel.edit(this, article, user);
      await this.updateOne({status: "ready", updatedDate: new Date()});
      return resultArticle;
    } else {
      throw new CustomError("dictionarySaving");
    }
  }

  public async discardArticle(this: Dictionary, number: number): Promise<Article> {
    if (this.status !== "saving") {
      const example = await ArticleModel.discard(this, number);
      return example;
    } else {
      throw new CustomError("dictionarySaving");
    }
  }

  /** 与えられた検索パラメータを用いて辞書を検索し、ヒットした単語のリストとサジェストのリストを返します。*/
  public async searchWords(this: Dictionary, parameter: WordParameter, range?: QueryRange): Promise<{words: WithSize<Word>, suggestions: Array<Suggestion>}> {
    const query = parameter.createQuery([this]);
    const suggestionQuery = parameter.createSuggestionQuery([this]);
    const [words, suggestions] = await DictionarySchema.rethrowSearchTimeout(Promise.all([
      QueryRange.restrictWithSize(query, range),
      suggestionQuery?.then((suggestions) => suggestions.map((suggestion) => new Suggestion(suggestion.title, suggestion.word))) ?? Promise.resolve([])
    ]));
    return {words, suggestions};
  }

  public async searchRelationWords(this: Dictionary, pattern: string): Promise<Array<Word>> {
    const range = new QueryRange(0, 50);
    const exactParameter = new NormalWordParameter(pattern, "both", "exact", {mode: "unicode", direction: "ascending"}, {ignore: {case: true}, shuffleSeed: null, enableSuggestions: false});
    const partParameter = new NormalWordParameter(pattern, "both", "part", {mode: "unicode", direction: "ascending"}, {ignore: {case: true}, shuffleSeed: null, enableSuggestions: false});
    const exactQuery = exactParameter.createQuery([this]);
    const partQuery = partParameter.createQuery([this]);
    const [exactWords, partWords] = await DictionarySchema.rethrowSearchTimeout(Promise.all([
      QueryRange.restrict(exactQuery, range),
      QueryRange.restrict(partQuery, range)
    ]));
    const exactWordIds = new Set<string>(exactWords.map((word) => word.id));
    const words = [...exactWords, ...partWords.filter((word) => !exactWordIds.has(word.id))].slice(0, 50);
    return words;
  }

  public async searchExamples(this: Dictionary, parameter: ExampleParameter, range?: QueryRange): Promise<WithSize<Example>> {
    const query = parameter.createQuery(this);
    const examples = await QueryRange.restrictWithSize(query, range);
    return examples;
  }

  public async searchArticles(this: Dictionary, range?: QueryRange): Promise<WithSize<Article>> {
    const query = ArticleModel.find().where("dictionary", this).sort("-updatedDate");
    const examples = await QueryRange.restrictWithSize(query, range);
    return examples;
  }

  public async fetchOldWords(this: Dictionary, wordNumber: number, range?: QueryRange): Promise<WithSize<OldWord>> {
    const query = OldWordModel.find().where("dictionary", this).where("number", wordNumber).sort("-updatedDate");
    const words = await QueryRange.restrictWithSize(query, range);
    return words;
  }

  public async suggestTitles(propertyName: string, pattern: string): Promise<Array<string>> {
    const key = (() => {
      if (propertyName === "tag") {
        return "tags";
      } else if (propertyName === "equivalent") {
        return "sections.equivalents.titles";
      } else if (propertyName === "information") {
        return "sections.informations.title";
      } else if (propertyName === "phrase") {
        return "sections.phrases.titles";
      } else if (propertyName === "variation") {
        return "sections.variations.title";
      } else if (propertyName === "relation") {
        return "sections.relations.titles";
      } else {
        return "";
      }
    })();
    const titles = await WordModel.find().where("dictionary", this).distinct<string, string>(key);
    const hitTitles = (() => {
      if (pattern !== "") {
        const fuse = new Fuse(titles, {threshold: 1, distance: 40});
        return fuse.search(pattern).map((result) => result.item);
      } else {
        return titles.filter((title) => title !== "");
      }
    })();
    return hitTitles;
  }

  public async countWords(): Promise<number> {
    const count = await WordModel.find().where("dictionary", this).countDocuments();
    return count;
  }

  public async countExamples(): Promise<number> {
    const count = await ExampleModel.find().where("dictionary", this).countDocuments();
    return count;
  }

  public async countArticles(): Promise<number> {
    const count = await ArticleModel.find().where("dictionary", this).countDocuments();
    return count;
  }

  public async fetchCountWithLimit(this: Dictionary, kind: "wordCount" | "exampleCount" | "articleCount"): Promise<{count: number, limit: number}> {
    const count = await (async () => {
      if (kind === "wordCount") {
        return await this.countWords();
      } else if (kind === "exampleCount") {
        return await this.countExamples();
      } else {
        return await this.countArticles();
      }
    })();
    const limit = this.limits.resolve().dictionary[kind];
    return {count, limit};
  }

  /** この辞書において、次に単語・例文・記事のデータに割り振るべき番号を払い出します。
   * 同時に呼び出されても同じ番号を返さないように、`$inc` によって原子的に最大番号を更新します。
   * 実際に存在するデータではなく辞書が保持している最大番号を基準にするので、履歴データが自動削除された後でも番号が再利用されることはありません。*/
  public async issueNextNumber(this: Dictionary, kind: "word" | "example" | "article"): Promise<number> {
    const dictionary = await DictionaryModel.findOneAndUpdate({"_id": this["_id"]}, {"$inc": {[`maxNumbers.${kind}`]: 1}}, {returnDocument: "after"});
    if (dictionary !== null) {
      return dictionary.maxNumbers[kind];
    } else {
      throw new CustomError("noSuchDictionary");
    }
  }

  /** この辞書が保持している最大番号を、指定された番号まで引き上げます。
   * すでに指定された番号以上である場合は何もしません。
   * データの番号が外部から与えられる場合に、その番号が後から再利用されるのを防ぐために呼び出します。*/
  public async raiseMaxNumber(this: Dictionary, kind: "word" | "example" | "article", number: number): Promise<void> {
    await DictionaryModel.updateOne({"_id": this["_id"]}, {"$max": {[`maxNumbers.${kind}`]: number}});
  }

  /** この辞書に登録されている単語数が上限に達していないか検査します。
   * 単語データを新たに追加する場合にのみ呼び出します。*/
  public async assertWordCountLimits(this: Dictionary): Promise<void> {
    const count = await this.countWords();
    if (count >= this.limits.resolve().dictionary.wordCount) {
      throw new CustomError("wordCountExceeded");
    }
  }

  /** この辞書に登録されている例文数が上限に達していないか検査します。
   * 例文データを新たに追加する場合にのみ呼び出します。*/
  public async assertExampleCountLimits(this: Dictionary): Promise<void> {
    const count = await this.countExamples();
    if (count >= this.limits.resolve().dictionary.exampleCount) {
      throw new CustomError("exampleCountExceeded");
    }
  }

  /** この辞書に登録されている記事数が上限に達していないか検査します。
   * 記事データを新たに追加する場合にのみ呼び出します。*/
  public async assertArticleCountLimits(this: Dictionary): Promise<void> {
    const count = await this.countArticles();
    if (count >= this.limits.resolve().dictionary.articleCount) {
      throw new CustomError("articleCountExceeded");
    }
  }

  public async calcWordSpellingFrequencies(): Promise<WordSpellingFrequencies> {
    const query = WordModel.find().where("dictionary", this).select("name").lean().cursor();
    const frequencies = await calcWordSpellingFrequencies(query);
    return frequencies;
  }

  public async calcStatistics(): Promise<DictionaryStatistics> {
    const wordCursor = WordModel.find().where("dictionary", this).select(["name", "sections.equivalents", "sections.informations"]).lean().cursor();
    const exampleCursor = ExampleModel.find().where("dictionary", this).select(["sentence"]).lean().cursor();
    const statistics = await calcDictionaryStatistics(wordCursor, exampleCursor);
    return statistics;
  }

  /** 指定されたユーザーが指定された権限以上の権限をもっているか判定します。
   * `user` が `null` の場合は、匿名ユーザー (限定公開以上の辞書に対して閲覧権限のみがある) として扱います。 */
  public async hasAuthority(this: Dictionary, user: User | null, authority: DictionaryAuthority): Promise<boolean> {
    if (user !== null) {
      await this.populate("user");
      if (isDocument(this.user)) {
        if (user.authority !== "admin") {
          if (authority === "own") {
            return this.user.id === user.id;
          } else if (authority === "edit") {
            return this.user.id === user.id || await MemberModel.existMember(this, user, "edit");
          } else if (authority === "view") {
            return this.user.id === user.id || (this.visibility === "public" || this.visibility === "unlisted") || await MemberModel.existMember(this, user, "edit");
          } else {
            authority satisfies never;
            throw new Error("cannot happen");
          }
        } else {
          return true;
        }
      } else {
        throw new Error("cannot happen");
      }
    } else {
      if (authority !== "view") {
        return false;
      } else {
        return this.visibility === "public" || this.visibility === "unlisted";
      }
    }
  }

  /** 指定されたユーザーがこの辞書に対してもっている権限を全て返します。
   * 例えば、own 権限をもっているユーザーに対しては `["own", "edit"]` を返します。 */
  public async fetchAuthorities(this: Dictionary, user: User): Promise<Array<DictionaryAuthority>> {
    const authorities = await Promise.all(DICTIONARY_AUTHORITIES.map(async (authority) => {
      const predicate = await this.hasAuthority(user, authority);
      return (predicate) ? authority : null;
    }));
    const filteredAuthorities = authorities.filter(DictionaryAuthorityUtil.is, DictionaryAuthorityUtil);
    return filteredAuthorities;
  }

  public async fetchMembers(this: Dictionary): Promise<Array<Member>> {
    const members = await MemberModel.fetchByDictionary(this, "edit");
    return members;
  }

  public async discardMember(this: Dictionary, id: string): Promise<void> {
    await MemberModel.discard(this, id);
  }

  /** 次に辞書に割り振るべき番号を返します。
   * すでに削除された辞書の番号と重複しないように、`oldDictionaries` コレクション内の履歴データも含めた最大番号に 1 を加えた値を返します。*/
  private static async fetchNextNumber(): Promise<number> {
    const [dictionaries, oldDictionaries] = await Promise.all([
      DictionaryModel.find().select("number").sort("-number").limit(1),
      OldDictionaryModel.find().select("number").sort("-number").limit(1)
    ]);
    const maxNumber = Math.max(dictionaries[0]?.number ?? 0, oldDictionaries[0]?.number ?? 0);
    return maxNumber + 1;
  }

  /** 与えられた検索処理の結果を待って返します。
   * 検索クエリが制限時間を超えて DB 側で打ち切られた場合は、`searchTimeout` エラーとして投げ直します。*/
  private static async rethrowSearchTimeout<T>(promise: PromiseLike<T>): Promise<T> {
    try {
      const result = await promise;
      return result;
    } catch (error) {
      if (isMongoTimeoutError(error)) {
        throw new CustomError("searchTimeout");
      } else {
        throw error;
      }
    }
  }

}


export type Dictionary = DocumentType<DictionarySchema>;
export const DictionaryModel = getModelForClass(DictionarySchema);