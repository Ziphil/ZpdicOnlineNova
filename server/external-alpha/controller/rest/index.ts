//

import {Agenda} from "agenda";
import {Express} from "express";
import {ExampleProposalExternalRestController} from "./example-proposal";
import {WordExternalRestController} from "./word";
import {WordProposalExternalRestController} from "./word-proposal";


export function use(application: Express, agenda: Agenda): void {
  WordExternalRestController.use(application, agenda);
  WordProposalExternalRestController.use(application, agenda);
  ExampleProposalExternalRestController.use(application, agenda);
}
