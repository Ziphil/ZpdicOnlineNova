//

import type {
  Aggregation,
  ApiCredential,
  Article,
  CustomError,
  Dictionary,
  DictionaryAuthority,
  DictionaryParameter,
  DictionarySettings,
  DictionaryStatistics,
  DictionaryVisibility,
  DictionaryWithAuthorities,
  DictionaryWithUser,
  EditableArticle,
  EditableExample,
  EditableTemplateWord,
  EditableWord,
  Example,
  ExampleOffer,
  ExampleOfferParameter,
  ExampleParameter,
  ExampleProposal,
  ExampleWithDictionary,
  History,
  Invitation,
  InvitationType,
  Member,
  NormalWordParameter,
  Notification,
  ObjectId,
  Relation,
  Suggestion,
  User,
  UserSocial,
  UserWithDetail,
  Word,
  WordParameter,
  WordProposal,
  WordSpellingFrequencies,
  WordWithDictionary,
  WordWithExamples
} from "/server/internal/skeleton";
import type {WithRecaptcha} from "/server/internal/type/common";
import type {WithSize} from "/server/util/query";


export const SERVER_PATH_PREFIX = "/internal/" + process.env["npm_package_version"];

type ServerSpecs = {
  createDictionary: {
    request: {name: string},
    response: {
      success: Dictionary,
      error: CustomError<"dictionaryCountExceeded">
    }
  },
  discardDictionary: {
    request: {number: number},
    response: {
      success: null,
      error: CustomError<"noSuchDictionary">
    }
  },
  changeDictionaryName: {
    request: {number: number, name: string},
    response: {
      success: Dictionary,
      error: CustomError<"noSuchDictionary">
    }
  },
  changeDictionaryParamName: {
    request: {number: number, paramName: string},
    response: {
      success: Dictionary,
      error: CustomError<"noSuchDictionary" | "duplicateDictionaryParamName" | "invalidDictionaryParamName">
    }
  },
  changeDictionaryVisibility: {
    request: {number: number, visibility: DictionaryVisibility},
    response: {
      success: Dictionary,
      error: CustomError<"noSuchDictionary">
    }
  },
  changeDictionaryExplanation: {
    request: {number: number, explanation: string},
    response: {
      success: Dictionary,
      error: CustomError<"noSuchDictionary">
    }
  },
  changeDictionarySettings: {
    request: {number: number, settings: Partial<Omit<DictionarySettings, "templateWords">>},
    response: {
      success: Dictionary,
      error: CustomError<"noSuchDictionary">
    }
  },
  applyIncreaseDictionaryLimit: {
    request: {number: number, kind: "wordCount" | "exampleCount" | "articleCount", message: string},
    response: {
      success: null,
      error: CustomError<"noSuchDictionary" | "administratorNotFound">
    }
  },
  editDictionaryTemplateWord: {
    request: {number: number, word: EditableTemplateWord},
    response: {
      success: Dictionary,
      error: CustomError<"noSuchDictionary" | "wordSizeExceeded" | "invalidWord">
    }
  },
  discardDictionaryTemplateWord: {
    request: {number: number, id: ObjectId},
    response: {
      success: Dictionary,
      error: CustomError<"noSuchDictionary" | "noSuchDictionaryTemplateWord">
    }
  },
  discardMember: {
    request: {number: number, id: ObjectId},
    response: {
      success: null,
      error: CustomError<"noSuchDictionary" | "noSuchMember">
    }
  },
  addInvitation: {
    request: {number: number, type: InvitationType, userName: string},
    response: {
      success: Invitation,
      error: CustomError<"noSuchDictionary" | "noSuchUser" | "userCanAlreadyEdit" | "userCanAlreadyOwn" | "editInvitationAlreadyAdded" | "transferInvitationAlreadyAdded">
    }
  },
  respondInvitation: {
    request: {id: ObjectId, accept: boolean},
    response: {
      success: Invitation,
      error: CustomError<"noSuchInvitation" | "dictionaryCountExceeded">
    }
  },
  editWord: {
    request: {number: number, word: EditableWord},
    response: {
      success: Word,
      error: CustomError<"noSuchDictionary" | "dictionarySaving" | "wordCountExceeded" | "wordSizeExceeded" | "invalidWord">
    }
  },
  discardWord: {
    request: {number: number, wordNumber: number},
    response: {
      success: Word,
      error: CustomError<"noSuchDictionary" | "noSuchWord" | "dictionarySaving">
    }
  },
  addRelations: {
    request: {number: number, specs: Array<{wordNumber: number, relation: Relation}>},
    response: {
      success: null,
      error: CustomError<"noSuchDictionary" | "failAddRelations" | "wordSizeExceeded" | "invalidWord">
    }
  },
  editExample: {
    request: {number: number, example: EditableExample},
    response: {
      success: Example,
      error: CustomError<"noSuchDictionary" | "dictionarySaving" | "exampleCountExceeded" | "exampleSizeExceeded" | "invalidExample">
    }
  },
  discardExample: {
    request: {number: number, exampleNumber: number},
    response: {
      success: Example,
      error: CustomError<"noSuchDictionary" | "noSuchExample" | "dictionarySaving">
    }
  },
  editArticle: {
    request: {number: number, article: EditableArticle},
    response: {
      success: Article,
      error: CustomError<"noSuchDictionary" | "dictionarySaving" | "articleCountExceeded" | "articleSizeExceeded" | "invalidArticle">
    }
  },
  discardArticle: {
    request: {number: number, articleNumber: number},
    response: {
      success: Article,
      error: CustomError<"noSuchDictionary" | "noSuchArticle" | "dictionarySaving">
    }
  },
  addWordProposal: {
    request: WithRecaptcha<{number: number, name: string, comment?: string}>,
    response: {
      success: WordProposal,
      error: CustomError<"noSuchDictionary" | "emptyWordProposalName" | "invalidWordProposal">
    }
  },
  discardWordProposal: {
    request: {number: number, id: ObjectId},
    response: {
      success: WordProposal,
      error: CustomError<"noSuchDictionary" | "noSuchWordProposal">
    }
  },
  fetchWordProposals: {
    request: {number: number, offset?: number, size?: number},
    response: {
      success: WithSize<WordProposal>,
      error: CustomError<"noSuchDictionary">
    }
  },
  addExampleProposal: {
    request: WithRecaptcha<{number: number, translation: string, comment?: string}>,
    response: {
      success: ExampleProposal,
      error: CustomError<"noSuchDictionary" | "emptyExampleProposalTranslation" | "invalidExampleProposal">
    }
  },
  discardExampleProposal: {
    request: {number: number, id: ObjectId},
    response: {
      success: ExampleProposal,
      error: CustomError<"noSuchDictionary" | "noSuchExampleProposal">
    }
  },
  fetchExampleProposals: {
    request: {number: number, offset?: number, size?: number},
    response: {
      success: WithSize<ExampleProposal>,
      error: CustomError<"noSuchDictionary">
    }
  },
  searchDictionaries: {
    request: {parameter: DictionaryParameter, offset?: number, size?: number},
    response: {
      success: WithSize<DictionaryWithUser>,
      error: never
    }
  },
  searchWords: {
    request: {number: number, parameter: WordParameter, offset?: number, size?: number},
    response: {
      success: {words: WithSize<WordWithExamples>, suggestions: Array<Suggestion>},
      error: CustomError<"noSuchDictionary" | "searchTimeout">
    }
  },
  searchWordsGlobally: {
    request: {parameter: NormalWordParameter, offset?: number, size?: number},
    response: {
      success: WithSize<WordWithDictionary>,
      error: CustomError<"searchTimeout">
    }
  },
  searchRelationWords: {
    request: {number: number, pattern: string},
    response: {
      success: Array<Word>,
      error: CustomError<"noSuchDictionary" | "searchTimeout">
    }
  },
  queueDownloadDictionary: {
    request: {number: number, format: "slime" | "zpdic"},
    response: {
      success: {id: string},
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchDownloadDictionaryProgress: {
    request: {id: string},
    response: {
      success: {status: "processing" | "success" | "error", errorCode: string | null},
      error: CustomError<"noSuchJob">
    }
  },
  queueUploadDictionary: {
    request: WithRecaptcha<{number: string}>,
    response: {
      success: {id: string},
      error: CustomError<"dictionarySizeTooLarge" | "invalidArgument">
    }
  },
  fetchUploadDictionaryProgress: {
    request: {id: string},
    response: {
      success: {status: "processing" | "success" | "error", errorCode: string | null},
      error: CustomError<"noSuchJob">
    }
  },
  downloadDictionaryFile: {
    request: {id: string},
    response: {
      success: any,
      error: CustomError<"noSuchJob">
    }
  },
  suggestDictionaryTitles: {
    request: {number: number, propertyName: string, pattern: string},
    response: {
      success: Array<string>,
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchMembers: {
    request: {number: number},
    response: {
      success: Array<Member>,
      error: CustomError<"noSuchDictionary">
    }
  },
  fecthMyDictionaryAuthorities: {
    request: {identifier: number | string},
    response: {
      success: Array<DictionaryAuthority>,
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchDictionary: {
    request: {identifier: number | string},
    response: {
      success: DictionaryWithUser,
      error: CustomError<"noSuchDictionary" | "invalidArgument">
    }
  },
  fetchDictionarySizes: {
    request: {number: number},
    response: {
      success: {word: number, example: number, article: number},
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchWordNameFrequencies: {
    request: {number: number},
    response: {
      success: WordSpellingFrequencies,
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchDictionaryStatistics: {
    request: {number: number},
    response: {
      success: DictionaryStatistics,
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchUserDictionaries: {
    request: {name: string},
    response: {
      success: Array<DictionaryWithAuthorities>,
      error: CustomError<"noSuchUser">
    }
  },
  fetchOverallAggregation: {
    request: {},
    response: {
      success: {dictionary: Aggregation, word: Aggregation, example: Aggregation, user: Aggregation},
      error: never
    }
  },
  fetchWord: {
    request: {number: number, wordNumber: number},
    response: {
      success: WordWithExamples,
      error: CustomError<"noSuchDictionary" | "noSuchWord">
    }
  },
  fetchWordSpellings: {
    request: {number: number, wordNumbers: Array<number>},
    response: {
      success: {spellings: Record<number, string | null>},
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchOldWords: {
    request: {number: number, wordNumber: number, offset?: number, size?: number},
    response: {
      success: WithSize<Word>,
      error: CustomError<"noSuchDictionary" | "noSuchWord">
    }
  },
  checkDuplicateWordSpelling: {
    request: {number: number, name: string, excludedWordNumber?: number},
    response: {
      success: {duplicate: boolean},
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchExample: {
    request: {number: number, exampleNumber: number},
    response: {
      success: Example,
      error: CustomError<"noSuchDictionary" | "noSuchExample">
    }
  },
  searchExamples: {
    request: {number: number, parameter: ExampleParameter, offset?: number, size?: number},
    response: {
      success: WithSize<Example>,
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchExamplesByOffer: {
    request: {number: number, offer: ExampleOffer, offset?: number, size?: number},
    response: {
      success: WithSize<ExampleWithDictionary>,
      error: never
    }
  },
  fetchAllExamplesByOffer: {
    request: {offer: ExampleOffer, offset?: number, size?: number},
    response: {
      success: WithSize<ExampleWithDictionary>,
      error: never
    }
  },
  fetchExampleOffer: {
    request: {catalog: string, number: number},
    response: {
      success: ExampleOffer,
      error: CustomError<"noSuchExampleOffer">
    }
  },
  fetchExampleOfferOrNull: {
    request: {catalog: string, number: number},
    response: {
      success: ExampleOffer | null,
      error: never
    }
  },
  searchExampleOffers: {
    request: {parameter: ExampleOfferParameter, offset?: number, size?: number},
    response: {
      success: WithSize<ExampleOffer>,
      error: never
    }
  },
  fetchExampleOfferCatalogs: {
    request: {},
    response: {
      success: Array<string>,
      error: never
    }
  },
  fetchArticle: {
    request: {number: number, articleNumber: number},
    response: {
      success: Article,
      error: CustomError<"noSuchDictionary" | "noSuchArticle">
    }
  },
  searchArticles: {
    request: {number: number, offset?: number, size?: number},
    response: {
      success: WithSize<Article>,
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchInvitations: {
    request: {type: InvitationType},
    response: {
      success: Array<Invitation>,
      error: never
    }
  },
  fetchUploadResourcePost: {
    request: WithRecaptcha<{number: number, name: string, type: string}>,
    response: {
      success: {url: string, fields: Record<string, string>},
      error: CustomError<"noSuchDictionary" | "resourceCountExceeded" | "awsError">
    }
  },
  discardResource: {
    request: {number: number, name: string},
    response: {
      success: null,
      error: CustomError<"noSuchDictionary" | "awsError">
    }
  },
  fetchResources: {
    request: {number: number, offset?: number, size?: number},
    response: {
      success: WithSize<string>,
      error: CustomError<"noSuchDictionary" | "awsError">
    }
  },
  fetchUploadDictionaryFontPost: {
    request: WithRecaptcha<{number: number}>,
    response: {
      success: {url: string, fields: Record<string, string>},
      error: CustomError<"noSuchDictionary" | "awsError">
    }
  },
  login: {
    request: {name: string, password: string},
    response: {
      success: {token: string, user: UserWithDetail},
      error: never
    }
  },
  logout: {
    request: {},
    response: {
      success: null,
      error: never
    }
  },
  registerUser: {
    request: WithRecaptcha<{name: string, email: string, password: string}>,
    response: {
      success: User,
      error: CustomError<"duplicateUserName" | "duplicateUserEmail" | "invalidUserName" | "invalidUserEmail" | "invalidUserPassword">
    }
  },
  changeMyScreenName: {
    request: {screenName: string},
    response: {
      success: User,
      error: never
    }
  },
  changeMyEmail: {
    request: {email: string},
    response: {
      success: User,
      error: CustomError<"duplicateUserEmail" | "invalidUserEmail">
    }
  },
  changeMyPassword: {
    request: {password: string},
    response: {
      success: User,
      error: CustomError<"invalidUserPassword">
    }
  },
  changeMyTermsAgreement: {
    request: {termsVersion: number},
    response: {
      success: User,
      error: never
    }
  },
  changeMySocials: {
    request: {socials: Array<UserSocial>},
    response: {
      success: User,
      error: never
    }
  },
  issueMyActivateToken: {
    request: WithRecaptcha<{}>,
    response: {
      success: null,
      error: CustomError<"noSuchUser" | "userAlreadyActivated">
    }
  },
  issueUserResetToken: {
    request: WithRecaptcha<{email: string}>,
    response: {
      success: null,
      error: CustomError<"noSuchUser">
    }
  },
  resetUserPassword: {
    request: {key: string, password: string},
    response: {
      success: User,
      error: CustomError<"invalidResetToken" | "invalidUserPassword">
    }
  },
  activateMe: {
    request: {key: string},
    response: {
      success: User,
      error: CustomError<"invalidActivateToken">
    }
  },
  discardMe: {
    request: {},
    response: {
      success: null,
      error: never
    }
  },
  fetchMe: {
    request: {},
    response: {
      success: UserWithDetail,
      error: never
    }
  },
  fetchUser: {
    request: {id?: ObjectId, name?: string},
    response: {
      success: User,
      error: CustomError<"noSuchUser">
    }
  },
  fetchUploadMyAvatarPost: {
    request: WithRecaptcha<{}>,
    response: {
      success: {url: string, fields: Record<string, string>},
      error: CustomError<"awsError">
    }
  },
  generateMyApiCredential: {
    request: {},
    response: {
      success: ApiCredential,
      error: CustomError<"apiCredentialCountExceeded">
    }
  },
  fetchMySizes: {
    request: {},
    response: {
      success: {dictionary: number, apiCredential: number},
      error: never
    }
  },
  applyIncreaseUserLimit: {
    request: {kind: "dictionaryCount", message: string},
    response: {
      success: null,
      error: CustomError<"administratorNotFound">
    }
  },
  fetchMyApiCredentials: {
    request: {},
    response: {
      success: Array<ApiCredential>,
      error: never
    }
  },
  discardMyApiCredential: {
    request: {id: ObjectId},
    response: {
      success: null,
      error: CustomError<"noSuchApiCredential">
    }
  },
  suggestUsers: {
    request: {pattern: string},
    response: {
      success: Array<User>,
      error: never
    }
  },
  addNotification: {
    request: {type: string, title: string, text: string},
    response: {
      success: Notification,
      error: never
    }
  },
  fetchNotifications: {
    request: {offset?: number, size?: number},
    response: {
      success: WithSize<Notification>,
      error: never
    }
  },
  fetchHistories: {
    request: {number: number, from: string},
    response: {
      success: Array<History>,
      error: CustomError<"noSuchDictionary">
    }
  },
  fetchDocument: {
    request: {locale: string, path: string},
    response: {
      success: string,
      error: CustomError<"noSuchDocument">
    }
  },
  contact: {
    request: WithRecaptcha<{name: string, email: string, subject: string, text: string}>,
    response: {
      success: null,
      error: CustomError<"emptyContactText" | "administratorNotFound">
    }
  }
};

export type ResponseStatus = "success" | "error";
export type ProcessName = keyof ServerSpecs;

export type RequestData<N extends ProcessName> = ServerSpecs[N]["request"];
export type ResponseData<N extends ProcessName> = SuccessResponseData<N> | ErrorResponseData<N>;
export type SuccessResponseData<N extends ProcessName> = ServerSpecs[N]["response"]["success"];
export type ErrorResponseData<N extends ProcessName> = ServerSpecs[N]["response"]["error"];
