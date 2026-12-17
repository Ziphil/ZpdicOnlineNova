//

import {ReactElement} from "react";
import {AdditionalProps, ListEmptyView, MultiLineText, useTrans} from "zographia";
import {create} from "/client/component/create";


export const TimeoutView = create(
  require("./timeout-view.scss"), "TimeoutView",
  function ({
    ...rest
  }: {
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("timeoutView");

    return (
      <ListEmptyView styleName="root" {...rest}>
        <MultiLineText styleName="message">
          {trans("message")}
        </MultiLineText>
      </ListEmptyView>
    );

  }
);
