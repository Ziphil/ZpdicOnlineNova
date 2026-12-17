//

import {before, endpoint, restController} from "/server/controller/rest/decorator";
import {FilledRequest, Response} from "/server/external-alpha/controller/rest/base";
import {ExternalRestController} from "/server/external-alpha/controller/rest/base";
import {checkDictionary, checkMe, limit} from "/server/external-alpha/controller/rest/middleware";
import {validateBody, validateQuery} from "/server/external-alpha/controller/rest/middleware/validate";
import {ExampleProposalCreator} from "/server/external-alpha/creator";
import {SERVER_PATH_PREFIX} from "/server/external-alpha/type/rest";
import {ExampleProposalModel} from "/server/model";
import {QueryRange} from "/server/util/query";
import {mapWithSize} from "/server/util/with-size";


@restController(SERVER_PATH_PREFIX)
export class ExampleProposalExternalRestController extends ExternalRestController {

  @endpoint("/dictionary/:identifier/exampleProposals", "get")
  @before(checkMe(), limit(), validateQuery("fetchExampleProposals"), checkDictionary("edit"))
  public async [Symbol()](request: FilledRequest<"fetchExampleProposals", "dictionary">, response: Response<"fetchExampleProposals">): Promise<void> {
    const {dictionary} = request.middlewareBody;
    const {skip, limit} = request.query;
    const range = new QueryRange(skip, limit);
    const hitResult = await ExampleProposalModel.fetchByDictionary(dictionary, range);
    const [hitProposals, hitSize] = mapWithSize(hitResult, ExampleProposalCreator.skeletonize);
    const body = {exampleProposals: hitProposals, total: hitSize};
    ExternalRestController.respond(response, 200, body);
  }

  @endpoint("/dictionary/:identifier/exampleProposal", "post")
  @before(checkMe(), limit(), validateBody("addExampleProposal"), checkDictionary("edit"))
  public async [Symbol()](request: FilledRequest<"addExampleProposal", "dictionary">, response: Response<"addExampleProposal">): Promise<void> {
    const {dictionary} = request.middlewareBody;
    const {translation, comment} = request.body.exampleProposal;
    if (translation !== "") {
      try {
        const proposal = await ExampleProposalModel.add(dictionary, translation, comment);
        const body = {exampleProposal: ExampleProposalCreator.skeletonize(proposal)};
        ExternalRestController.respond(response, 201, body);
      } catch (error) {
        ExternalRestController.respondByLimitError(response, error);
      }
    } else {
      ExternalRestController.respond(response, 400, {error: "invalidExampleProposal"});
    }
  }

  @endpoint("/dictionary/:identifier/exampleProposal/:exampleProposalId", "delete")
  @before(checkMe(), limit(), validateQuery("discardExampleProposal"), checkDictionary("edit"))
  public async [Symbol()](request: FilledRequest<"discardExampleProposal", "dictionary">, response: Response<"discardExampleProposal">): Promise<void> {
    const {dictionary} = request.middlewareBody;
    const exampleProposalId = request.params.exampleProposalId;
    const proposal = await ExampleProposalModel.fetchOneByDictionaryAndId(dictionary, exampleProposalId);
    if (proposal) {
      await proposal.discard();
      const body = {exampleProposal: ExampleProposalCreator.skeletonize(proposal)};
      ExternalRestController.respond(response, 200, body);
    } else {
      ExternalRestController.respond(response, 404, {error: "noSuchExampleProposal"});
    }
  }

}
