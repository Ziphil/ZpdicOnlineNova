//

import {BaseSyntheticEvent, useCallback} from "react";
import {Asserts, object, string} from "yup";
import {UseFormReturn, useForm} from "/client/hook/form";
import {invalidateResponses, useRequest} from "/client/hook/request";
import {useToast} from "/client/hook/toast";
import {switchResponse} from "/client/util/response";
import {Dictionary} from "/server/internal/skeleton";
import type {RequestData} from "/server/internal/type/rest";
import {DICTIONARY_LIMITS} from "/server/model/constant";


const SCHEMA = object({
  name: string().max(DICTIONARY_LIMITS.wordProposal.termLength, "nameTooLong").required("nameRequired"),
  comment: string().max(DICTIONARY_LIMITS.wordProposal.commentLength, "commentTooLong")
});
const DEFAULT_VALUE = {
  name: ""
} satisfies FormValue;
type FormValue = Asserts<typeof SCHEMA>;

export type AddWordProposalSpec = {
  form: UseFormReturn<FormValue>,
  handleSubmit: (event: BaseSyntheticEvent, onSubmit?: () => unknown) => Promise<void>
};

export function useAddWordProposal(dictionary: Dictionary): AddWordProposalSpec {
  const form = useForm<FormValue>(SCHEMA, DEFAULT_VALUE, {});
  const request = useRequest();
  const {dispatchSuccessToast} = useToast();
  const handleSubmit = useCallback(async function (event: BaseSyntheticEvent, onSubmit?: () => unknown): Promise<void> {
    form.handleSubmit(async (value) => {
      const response = await request("addWordProposal", getQuery(dictionary, value), {useRecaptcha: true});
      await switchResponse(response, async () => {
        await invalidateResponses("fetchWordProposals", (query) => query.number === dictionary.number);
        await onSubmit?.();
        dispatchSuccessToast("addWordProposal");
      });
    })(event);
  }, [dictionary, request, form, dispatchSuccessToast]);
  return {form, handleSubmit};
}

function getQuery(dictionary: Dictionary, value: FormValue): Omit<RequestData<"addWordProposal">, "recaptchaToken"> {
  const query = {
    number: dictionary.number,
    name: value.name,
    comment: value.comment
  } satisfies Omit<RequestData<"addWordProposal">, "recaptchaToken">;
  return query;
}