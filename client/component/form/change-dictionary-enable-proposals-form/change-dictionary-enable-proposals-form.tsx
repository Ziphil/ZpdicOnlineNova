//

import {faCheck} from "@fortawesome/sharp-regular-svg-icons";
import {ReactElement} from "react";
import {AdditionalProps, Button, ButtonIconbag, CheckableCard, CheckableCardBody, ControlContainer, ControlLabel, GeneralIcon, MultiLineText, Radio, useTrans} from "zographia";
import {create} from "/client/component/create";
import {Dictionary} from "/server/internal/skeleton";
import {useChangeDictionaryEnableProposals} from "./change-dictionary-enable-proposals-form-hook";


export const ChangeDictionaryEnableProposalsForm = create(
  require("./change-dictionary-enable-proposals-form.scss"), "ChangeDictionaryEnableProposalsForm",
  function ({
    dictionary,
    ...rest
  }: {
    dictionary: Dictionary,
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("changeDictionaryEnableProposalsForm");

    const {form, handleSubmit} = useChangeDictionaryEnableProposals(dictionary);
    const {register} = form;

    return (
      <form styleName="root" {...rest}>
        {(["word", "example"] as const).map((kind) => (
          <ControlContainer key={kind} label={false}>
            <ControlLabel>{trans(`label.${kind}`)}</ControlLabel>
            <div styleName="card-group">
              {(["true", "false"] as const).map((value) => (
                <CheckableCard styleName="card" key={value}>
                  <Radio value={value} {...register(kind)}/>
                  <CheckableCardBody styleName="card-body">
                    <div styleName="label">
                      <div styleName="label-main">{trans(`label.${value}`)}</div>
                      <MultiLineText styleName="label-helper" lineHeight="narrow">{trans(`labelHelper.${kind}.${value}`)}</MultiLineText>
                    </div>
                  </CheckableCardBody>
                </CheckableCard>
              ))}
            </div>
          </ControlContainer>
        ))}
        <div>
          <Button variant="light" type="submit" onClick={handleSubmit}>
            <ButtonIconbag><GeneralIcon icon={faCheck}/></ButtonIconbag>
            {trans(":commonForm.button.change")}
          </Button>
        </div>
      </form>
    );

  }
);
