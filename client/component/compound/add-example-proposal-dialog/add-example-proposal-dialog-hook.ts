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
  translation: string().max(DICTIONARY_LIMITS.exampleProposal.translationLength, "translationTooLong").required("translationRequired"),
  comment: string().max(DICTIONARY_LIMITS.exampleProposal.commentLength, "commentTooLong")
});
const DEFAULT_VALUE = {
  translation: ""
} satisfies FormValue;
type FormValue = Asserts<typeof SCHEMA>;

export type AddExampleProposalSpec = {
  form: UseFormReturn<FormValue>,
  handleSubmit: (event: BaseSyntheticEvent, onSubmit?: () => unknown) => Promise<void>
};

export function useAddExampleProposal(dictionary: Dictionary): AddExampleProposalSpec {
  const form = useForm<FormValue>(SCHEMA, DEFAULT_VALUE, {});
  const request = useRequest();
  const {dispatchSuccessToast} = useToast();
  const handleSubmit = useCallback(async function (event: BaseSyntheticEvent, onSubmit?: () => unknown): Promise<void> {
    form.handleSubmit(async (value) => {
      const response = await request("addExampleProposal", getQuery(dictionary, value), {useRecaptcha: true});
      await switchResponse(response, async () => {
        await invalidateResponses("fetchExampleProposals", (query) => query.number === dictionary.number);
        await onSubmit?.();
        dispatchSuccessToast("addExampleProposal");
      });
    })(event);
  }, [dictionary, request, form, dispatchSuccessToast]);
  return {form, handleSubmit};
}

function getQuery(dictionary: Dictionary, value: FormValue): Omit<RequestData<"addExampleProposal">, "recaptchaToken"> {
  const query = {
    number: dictionary.number,
    translation: value.translation,
    comment: value.comment
  } satisfies Omit<RequestData<"addExampleProposal">, "recaptchaToken">;
  return query;
}