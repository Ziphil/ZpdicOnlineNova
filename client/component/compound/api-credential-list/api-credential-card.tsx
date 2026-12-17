//

import {faCopy, faTrashAlt} from "@fortawesome/sharp-regular-svg-icons";
import dayjs from "dayjs";
import {ReactElement, useCallback} from "react";
import {AdditionalProps, Button, ButtonIconbag, Card, CardBody, CardFooter, GeneralIcon, IconButton, MultiLineText, data, useTrans} from "zographia";
import {create} from "/client/component/create";
import {useToast} from "/client/hook/toast";
import {copyToClipboard} from "/client/util/clipboard";
import {ApiCredential} from "/server/internal/skeleton";
import {useDiscardApiCredential} from "./api-credential-card-hook";


export const ApiCredentialCard = create(
  require("./api-credential-card.scss"), "ApiCredentialCard",
  function ({
    credential,
    ...rest
  }: {
    credential: ApiCredential,
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans, transNode, transDate} = useTrans("apiCredentialList");
    const {dispatchInfoToast} = useToast();

    const discardCredential = useDiscardApiCredential(credential);

    const copyKey = useCallback(async function (): Promise<void> {
      if (credential.key !== undefined) {
        await copyToClipboard(credential.key);
        dispatchInfoToast(trans("toast.copy"));
      }
    }, [credential.key, trans, dispatchInfoToast]);

    return (
      <Card styleName="root" {...rest}>
        <CardBody styleName="body">
          {(credential.key !== undefined) ? (
            <div>
              <div styleName="code-container">
                <pre styleName="code">
                  {credential.key}
                </pre>
                <IconButton styleName="code-button" scheme="gray" variant="light" label={trans("button.copy")} onClick={copyKey}>
                  <GeneralIcon icon={faCopy}/>
                </IconButton>
              </div>
              <MultiLineText styleName="caution" lineHeight="narrow">
                {trans("caution")}
              </MultiLineText>
            </div>
          ) : (
            <pre styleName="code" {...data({masked: true})}>
              {"•".repeat(40)}
            </pre>
          )}
          <div styleName="limit">
            {transNode("label.limit", {
              limit: credential.limit,
              number: (parts) => <span styleName="number">{parts}</span>,
              unit: (parts) => <span styleName="unit">{parts}</span>
            })}
          </div>
          <dl styleName="table">
            <dt styleName="table-label">{trans("table.createdDate")}</dt>
            <dd styleName="table-value"><time dateTime={dayjs(credential.createdDate).toISOString()}>{transDate(credential.createdDate)}</time></dd>
            <dt styleName="table-label">{trans("table.lastUsedDate")}</dt>
            <dd styleName="table-value">
              {(credential.lastUsedDate !== null) ? (
                <time dateTime={dayjs(credential.lastUsedDate).toISOString()}>{transDate(credential.lastUsedDate)}</time>
              ) : (
                trans("table.neverUsed")
              )}
            </dd>
          </dl>
        </CardBody>
        <CardFooter styleName="footer">
          <Button scheme="red" variant="underline" onClick={discardCredential}>
            <ButtonIconbag><GeneralIcon icon={faTrashAlt}/></ButtonIconbag>
            {trans("button.discard")}
          </Button>
        </CardFooter>
      </Card>
    );

  }
);
