//

import {BaseSyntheticEvent, useMemo} from "react";
import {Asserts, object, string} from "yup";
import {UseFormReturn, useForm} from "/client/hook/form";
import {invalidateResponses, useRequest} from "/client/hook/request";
import {useToast} from "/client/hook/toast";
import {switchResponse} from "/client/util/response";
import {Dictionary} from "/server/internal/skeleton";


const SCHEMA = object({
  word: string().oneOf(["true", "false"]).required(),
  example: string().oneOf(["true", "false"]).required()
});
type FormValue = Asserts<typeof SCHEMA>;

export type ChangeDictionaryEnableProposalsSpec = {
  form: UseFormReturn<FormValue>,
  handleSubmit: (event: BaseSyntheticEvent) => void
};

export function useChangeDictionaryEnableProposals(dictionary: Dictionary): ChangeDictionaryEnableProposalsSpec {
  const form = useForm<FormValue>(SCHEMA, getDefaultFormValue(dictionary), {});
  const request = useRequest();
  const {dispatchSuccessToast} = useToast();
  const handleSubmit = useMemo(() => form.handleSubmit(async (value) => {
    const response = await request("changeDictionarySettings", {number: dictionary.number, settings: {enableWordProposal: value.word === "true", enableExampleProposal: value.example === "true"}});
    await switchResponse(response, async () => {
      await invalidateResponses("fetchDictionary", (query) => +query.identifier === dictionary.number || query.identifier === dictionary.paramName);
      dispatchSuccessToast("changeDictionaryEnableProposals");
    });
  }), [dictionary.number, dictionary.paramName, request, form, dispatchSuccessToast]);
  return {form, handleSubmit};
}

function getDefaultFormValue(dictionary: Dictionary): FormValue {
  const value = {
    word: (dictionary.settings.enableWordProposal) ? "true" : "false",
    example: (dictionary.settings.enableExampleProposal) ? "true" : "false"
  } satisfies FormValue;
  return value;
}
