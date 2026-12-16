/* eslint-disable react/jsx-closing-bracket-location */

import {faSearch, faShuffle} from "@fortawesome/sharp-regular-svg-icons";
import {ReactElement, useCallback} from "react";
import {Controller} from "react-hook-form";
import {AdditionalProps, Button, ButtonIconbag, GeneralIcon, Input, InputAddon, useTrans} from "zographia";
import {WordModeSelect} from "/client/component/atom/word-mode-select";
import {WordTypeSelect} from "/client/component/atom/word-type-select";
import {create} from "/client/component/create";
import {UseFormReturn} from "/client/hook/form";
import {useSearchForm} from "/client/hook/search-form";
import {preventDefault} from "/client/util/form";
import {NormalWordParameter, WordMode, WordType} from "/server/internal/skeleton";


export const SimpleSearchWordForm = create(
  require("./simple-search-word-form.scss"), "SimpleSearchWordForm",
  function ({
    parameter,
    onParameterCommit,
    ...rest
  }: {
    parameter: NormalWordParameter,
    onParameterCommit: (parameter: NormalWordParameter) => void,
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("simpleSearchWordForm");

    const {form, commit} = useSearchForm({parameter, debouncedNames: ["text"], toFormValue, fromFormValue, onCommit: onParameterCommit, onChange: resetShuffleSeed});
    const {register, control, setValue} = form;

    const shuffle = useCallback(function (): void {
      setValue("shuffleSeed", Date.now().toString());
      commit();
    }, [setValue, commit]);

    return (
      <form styleName="root" onSubmit={preventDefault} {...rest}>
        <Input styleName="input" type="search" {...register("text")}>
          <InputAddon position="left">
            <GeneralIcon styleName="icon" icon={faSearch}/>
          </InputAddon>
        </Input>
        <div styleName="select-group">
          <Controller name="mode" control={control} render={({field}) => (
            <WordModeSelect optionModes={FORM_WORD_MODES} kind="flexible" mode={field.value} onSet={field.onChange}/>
          )}/>
          <Controller name="type" control={control} render={({field}) => (
            <WordTypeSelect optionTypes={FORM_WORD_TYPES} kind="flexible" type={field.value} onSet={field.onChange}/>
          )}/>
        </div>
        <div styleName="row">
          <Button scheme="secondary" variant="underline" onClick={shuffle}>
            <ButtonIconbag><GeneralIcon icon={faShuffle}/></ButtonIconbag>
            {trans("button.shuffleResult")}
          </Button>
        </div>
      </form>
    );

  }
);


const FORM_WORD_MODES = ["both", "spelling", "term"] as ReadonlyArray<WordMode>;
const FORM_WORD_TYPES = ["prefix", "exact"] as ReadonlyArray<WordType>;

function resetShuffleSeed(form: UseFormReturn<SimpleSearchWordFormValue>, name: string | undefined): void {
  if (name !== "shuffleSeed" && form.getValues("shuffleSeed") !== null) {
    form.setValue("shuffleSeed", null);
  }
}

function toFormValue(parameter: NormalWordParameter): SimpleSearchWordFormValue {
  const mode = (FORM_WORD_MODES.includes(parameter.mode)) ? parameter.mode : "both";
  const type = (FORM_WORD_TYPES.includes(parameter.type)) ? parameter.type : "prefix";
  const value = {
    text: parameter.text,
    mode,
    type,
    shuffleSeed: parameter.options.shuffleSeed
  } satisfies SimpleSearchWordFormValue;
  return value;
}

function fromFormValue(value: SimpleSearchWordFormValue): NormalWordParameter {
  const parameter = {
    kind: "normal",
    text: value.text,
    mode: value.mode,
    type: value.type,
    order: {mode: "unicode", direction: "ascending"},
    options: {
      ignore: {case: false},
      shuffleSeed: value.shuffleSeed,
      enableSuggestions: false
    }
  } satisfies NormalWordParameter;
  return parameter;
}

type SimpleSearchWordFormValue = {
  text: string,
  mode: WordMode,
  type: WordType,
  shuffleSeed: string | null
};
