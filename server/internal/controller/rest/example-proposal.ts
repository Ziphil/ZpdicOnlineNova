//

import {before, post, restController} from "/server/controller/rest/decorator";
import {FilledMiddlewareBody, InternalRestController, Request, Response} from "/server/internal/controller/rest/base";
import {checkDictionary, checkMe, checkRecaptcha, parseDictionary} from "/server/internal/controller/rest/middleware";
import {ExampleProposalCreator} from "/server/internal/creator";
import {SERVER_PATH_PREFIX} from "/server/internal/type/rest";
import {ExampleProposalModel} from "/server/model";
import {QueryRange} from "/server/util/query";
import {mapWithSize} from "/server/util/with-size";


@restController(SERVER_PATH_PREFIX)
export class ExampleProposalRestController extends InternalRestController {

  @post("/addExampleProposal")
  @before(checkRecaptcha(), parseDictionary())
  public async [Symbol()](request: Request<"addExampleProposal">, response: Response<"addExampleProposal">): Promise<void> {
    const {dictionary} = request.middlewareBody as FilledMiddlewareBody<"dictionary">;
    const {translation, comment} = request.body;
    if (translation !== "") {
      try {
        const proposal = await ExampleProposalModel.add(dictionary, translation, comment);
        const body = ExampleProposalCreator.skeletonize(proposal);
        InternalRestController.respond(response, body);
      } catch (error) {
        InternalRestController.respondByCustomError(response, ["invalidExampleProposal"], error);
      }
    } else {
      InternalRestController.respondError(response, "emptyExampleProposalTranslation");
    }
  }

  @post("/discardExampleProposal")
  @before(checkMe(), checkDictionary("edit"))
  public async [Symbol()](request: Request<"discardExampleProposal">, response: Response<"discardExampleProposal">): Promise<void> {
    const {dictionary} = request.middlewareBody as FilledMiddlewareBody<"dictionary">;
    const {id} = request.body;
    const proposal = await ExampleProposalModel.fetchOneByDictionaryAndId(dictionary, id);
    if (proposal) {
      await proposal.discard();
      const body = ExampleProposalCreator.skeletonize(proposal);
      InternalRestController.respond(response, body);
    } else {
      InternalRestController.respondError(response, "noSuchExampleProposal");
    }
  }

  @post("/fetchExampleProposals")
  @before(checkMe(), checkDictionary("edit"))
  public async [Symbol()](request: Request<"fetchExampleProposals">, response: Response<"fetchExampleProposals">): Promise<void> {
    const {dictionary} = request.middlewareBody as FilledMiddlewareBody<"dictionary">;
    const {offset, size} = request.body;
    const range = new QueryRange(offset, size);
    const hitResult = await ExampleProposalModel.fetchByDictionary(dictionary, range);
    const body = mapWithSize(hitResult, ExampleProposalCreator.skeletonize);
    return InternalRestController.respond(response, body);
  }

}