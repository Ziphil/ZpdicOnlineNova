/* eslint-disable react/jsx-closing-bracket-location, no-useless-computed-key */

import {faCheck} from "@fortawesome/sharp-regular-svg-icons";
import {ReactElement} from "react";
import {
  AdditionalProps,
  Button,
  ButtonIconbag,
  CheckableCard,
  CheckableCardBody,
  ControlContainer,
  ControlLabel,
  GeneralIcon,
  MultiLineText,
  Radio,
  useTrans
} from "zographia";
import {ControlErrorMessage} from "/client/component/atom/control-container";
import {create} from "/client/component/create";
import {APPEARANCE_FONTS} from "/client/constant/appearance";
import {useChangeAppearance} from "./change-appearance-form-hook";


export const ChangeAppearanceForm = create(
  require("../common.scss"), "ChangeAppearanceForm",
  function ({
    ...rest
  }: {
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("changeAppearanceForm");

    const {form, handleSubmit} = useChangeAppearance();
    const {register} = form;

    return (
      <form styleName="root" {...rest}>
        <ControlContainer label={false}>
          <ControlLabel>{trans("label.theme.label")}</ControlLabel>
          <div styleName="card-group">
            <CheckableCard styleName="card">
              <Radio value="normal-light" {...register("theme")}/>
              <CheckableCardBody styleName="card-body">
                <div styleName="label">
                  <div styleName="label-main">{trans("label.theme.light")} · {trans("label.scheme.normal")}</div>
                </div>
              </CheckableCardBody>
            </CheckableCard>
            <CheckableCard styleName="card">
              <Radio value="dimmed-light" {...register("theme")}/>
              <CheckableCardBody styleName="card-body">
                <div styleName="label">
                  <div styleName="label-main">{trans("label.theme.light")} · {trans("label.scheme.dimmed")}</div>
                </div>
              </CheckableCardBody>
            </CheckableCard>
            <CheckableCard styleName="card">
              <Radio value="normal-dark" {...register("theme")}/>
              <CheckableCardBody styleName="card-body">
                <div styleName="label">
                  <div styleName="label-main">{trans("label.theme.dark")}</div>
                  <MultiLineText styleName="label-helper" lineHeight="narrow">{trans("labelHelper.theme.dark")}</MultiLineText>
                </div>
              </CheckableCardBody>
            </CheckableCard>
          </div>
          <ControlErrorMessage name="theme" form={form} trans={trans}/>
        </ControlContainer>
        <ControlContainer label={false}>
          <ControlLabel>{trans("label.font.label")}</ControlLabel>
          <div styleName="card-group">
            {APPEARANCE_FONTS.map((font) => (
              <CheckableCard styleName="card" key={font}>
                <Radio value={font} {...register("font")}/>
                <CheckableCardBody styleName="card-body">
                  <div styleName="label">
                    <div styleName="label-main">{trans(`label.font.${font}`)}</div>
                  </div>
                </CheckableCardBody>
              </CheckableCard>
            ))}
          </div>
          <ControlErrorMessage name="font" form={form} trans={trans}/>
        </ControlContainer>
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
