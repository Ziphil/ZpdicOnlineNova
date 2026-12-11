//

import {before, endpoint, restController} from "/server/controller/rest/decorator";
import {FilledRequest, Response} from "/server/external-alpha/controller/rest/base";
import {ExternalRestController} from "/server/external-alpha/controller/rest/base";
import {checkDictionary, checkMe, limit} from "/server/external-alpha/controller/rest/middleware";
import {validateBody, validateQuery} from "/server/external-alpha/controller/rest/middleware/validate";
import {WordProposalCreator} from "/server/external-alpha/creator";
import {SERVER_PATH_PREFIX} from "/server/external-alpha/type/rest";
import {WordProposalModel} from "/server/model";
import {QueryRange} from "/server/util/query";
import {mapWithSize} from "/server/util/with-size";


@restController(SERVER_PATH_PREFIX)
export class WordProposalExternalRestController extends ExternalRestController {

  @endpoint("/dictionary/:identifier/wordProposals", "get")
  @before(checkMe(), limit(), validateQuery("fetchWordProposals"), checkDictionary("edit"))
  public async [Symbol()](request: FilledRequest<"fetchWordProposals", "dictionary">, response: Response<"fetchWordProposals">): Promise<void> {
    const {dictionary} = request.middlewareBody;
    const {skip, limit} = request.query;
    const range = new QueryRange(skip, limit);
    const hitResult = await WordProposalModel.fetchByDictionary(dictionary, range);
    const [hitProposals, hitSize] = mapWithSize(hitResult, WordProposalCreator.skeletonize);
    const body = {proposals: hitProposals, total: hitSize};
    ExternalRestController.respond(response, 200, body);
  }

  @endpoint("/dictionary/:identifier/wordProposal", "post")
  @before(checkMe(), limit(), validateBody("addWordProposal"), checkDictionary("edit"))
  public async [Symbol()](request: FilledRequest<"addWordProposal", "dictionary">, response: Response<"addWordProposal">): Promise<void> {
    const {dictionary} = request.middlewareBody;
    const {term, comment} = request.body.proposal;
    if (term !== "") {
      try {
        const proposal = await WordProposalModel.add(dictionary, term, comment);
        const body = {proposal: WordProposalCreator.skeletonize(proposal)};
        ExternalRestController.respond(response, 201, body);
      } catch (error) {
        ExternalRestController.respondByLimitError(response, error);
      }
    } else {
      ExternalRestController.respond(response, 400, {error: "invalidWordProposal"});
    }
  }

  @endpoint("/dictionary/:identifier/wordProposal/:proposalId", "delete")
  @before(checkMe(), limit(), validateQuery("discardWordProposal"), checkDictionary("edit"))
  public async [Symbol()](request: FilledRequest<"discardWordProposal", "dictionary">, response: Response<"discardWordProposal">): Promise<void> {
    const {dictionary} = request.middlewareBody;
    const proposalId = request.params.proposalId;
    const proposal = await WordProposalModel.fetchOneByDictionaryAndId(dictionary, proposalId);
    if (proposal) {
      await proposal.discard();
      const body = {proposal: WordProposalCreator.skeletonize(proposal)};
      ExternalRestController.respond(response, 200, body);
    } else {
      ExternalRestController.respond(response, 404, {error: "noSuchWordProposal"});
    }
  }

}
