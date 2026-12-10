//

import {before, post, restController} from "/server/controller/rest/decorator";
import {FilledMiddlewareBody, InternalRestController, Request, Response} from "/server/internal/controller/rest/base";
import {checkDictionary, checkMe, checkRecaptcha, parseDictionary} from "/server/internal/controller/rest/middleware";
import {WordProposalCreator} from "/server/internal/creator";
import {SERVER_PATH_PREFIX} from "/server/internal/type/rest";
import {WordProposalModel} from "/server/model";
import {QueryRange} from "/server/util/query";
import {mapWithSize} from "/server/util/with-size";


@restController(SERVER_PATH_PREFIX)
export class WordProposalRestController extends InternalRestController {

  @post("/addWordProposal")
  @before(checkRecaptcha(), parseDictionary())
  public async [Symbol()](request: Request<"addWordProposal">, response: Response<"addWordProposal">): Promise<void> {
    const {dictionary} = request.middlewareBody as FilledMiddlewareBody<"dictionary">;
    const {name, comment} = request.body;
    if (name !== "") {
      try {
        const proposal = await WordProposalModel.add(dictionary, name, comment);
        const body = WordProposalCreator.skeletonize(proposal);
        InternalRestController.respond(response, body);
      } catch (error) {
        InternalRestController.respondByCustomError(response, ["invalidWordProposal"], error);
      }
    } else {
      InternalRestController.respondError(response, "emptyWordProposalName");
    }
  }

  @post("/discardWordProposal")
  @before(checkMe(), checkDictionary("edit"))
  public async [Symbol()](request: Request<"discardWordProposal">, response: Response<"discardWordProposal">): Promise<void> {
    const {dictionary} = request.middlewareBody as FilledMiddlewareBody<"dictionary">;
    const {id} = request.body;
    const proposal = await WordProposalModel.fetchOneByDictionaryAndId(dictionary, id);
    if (proposal) {
      await proposal.discard();
      const body = WordProposalCreator.skeletonize(proposal);
      InternalRestController.respond(response, body);
    } else {
      InternalRestController.respondError(response, "noSuchWordProposal");
    }
  }

  @post("/fetchWordProposals")
  @before(checkMe(), checkDictionary("edit"))
  public async [Symbol()](request: Request<"fetchWordProposals">, response: Response<"fetchWordProposals">): Promise<void> {
    const {dictionary} = request.middlewareBody as FilledMiddlewareBody<"dictionary">;
    const {offset, size} = request.body;
    const range = new QueryRange(offset, size);
    const hitResult = await WordProposalModel.fetchByDictionary(dictionary, range);
    const body = mapWithSize(hitResult, WordProposalCreator.skeletonize);
    return InternalRestController.respond(response, body);
  }

}