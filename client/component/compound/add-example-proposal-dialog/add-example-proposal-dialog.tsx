//

import {faCheck} from "@fortawesome/sharp-regular-svg-icons";
import {Fragment, ReactElement, cloneElement} from "react";
import {
  Button,
  ButtonIconbag,
  ControlContainer,
  ControlLabel,
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogPane,
  GeneralIcon,
  Textarea,
  useTrans
} from "zographia";
import {ControlErrorMessage} from "/client/component/atom/control-container";
import {create} from "/client/component/create";
import {useDialogOpen} from "/client/hook/dialog";
import {DictionaryWithExecutors} from "/server/internal/skeleton";
import {useAddExampleProposal} from "./add-example-proposal-dialog-hook";


export const AddExampleProposalDialog = create(
  require("./add-example-proposal-dialog.scss"), "AddExampleProposalDialog",
  function ({
    dictionary,
    trigger,
    ...rest
  }: {
    dictionary: DictionaryWithExecutors,
    trigger: ReactElement<any>,
    className?: string
  }): ReactElement {

    const {trans} = useTrans("addExampleProposalDialog");

    const {form, handleSubmit} = useAddExampleProposal(dictionary);
    const {open, setOpen, openDialog, handleSubmitAndClose} = useDialogOpen({handleSubmit, onOpen: form.resetAll});
    const {register, getFieldState, formState: {errors}} = form;

    return (
      <Fragment>
        {cloneElement(trigger, {onClick: openDialog})}
        <Dialog open={open} onOpenSet={setOpen} {...rest}>
          <DialogPane>
            <DialogCloseButton/>
            <DialogBody is="form">
              <h2 styleName="heading">{trans("heading")}</h2>
              <div styleName="control">
                <ControlContainer>
                  <ControlLabel>
                    {trans("label.translation")}
                  </ControlLabel>
                  <Textarea
                    styleName="textarea"
                    error={getFieldState("translation").error !== undefined}
                    required={true}
                    {...register("translation")}
                  />
                  <ControlErrorMessage name="translation" form={form} trans={trans}/>
                </ControlContainer>
                <ControlContainer>
                  <ControlLabel>
                    {trans("label.comment")}
                  </ControlLabel>
                  <Textarea
                    styleName="textarea"
                    error={getFieldState("comment").error !== undefined}
                    {...register("comment")}
                  />
                  <ControlErrorMessage name="comment" form={form} trans={trans}/>
                </ControlContainer>
              </div>
              <div styleName="button">
                <Button type="submit" onClick={handleSubmitAndClose}>
                  <ButtonIconbag><GeneralIcon icon={faCheck}/></ButtonIconbag>
                  {trans("button.confirm")}
                </Button>
              </div>
            </DialogBody>
          </DialogPane>
        </Dialog>
      </Fragment>
    );

  }
);