//

import {faNote, faQuotes} from "@fortawesome/sharp-regular-svg-icons";
import {ReactElement} from "react";
import {Outlet, useMatch} from "react-router";
import {AdditionalProps, GeneralIcon, TabIconbag, TabList, useTrans} from "zographia";
import {LinkTab} from "/client/component/atom/tab";
import {create} from "/client/component/create";


export const DictionaryProposalPart = create(
  require("./dictionary-proposal-part.scss"), "DictionaryProposalPart",
  function ({
    ...rest
  }: {
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("dictionaryProposalPart");

    const match = useMatch("/dictionary/:identifier/requests/:tabPath?");
    const tabValue = getTabValue(match?.params.tabPath);

    return (
      <div styleName="root" {...rest}>
        <TabList styleName="tab-list" value={tabValue ?? ""} scheme="primary">
          <LinkTab value="word" href={`/dictionary/${match?.params.identifier}/requests`}>
            <TabIconbag><GeneralIcon icon={faNote}/></TabIconbag>
            {trans("tab.word")}
          </LinkTab>
          <LinkTab value="example" href={`/dictionary/${match?.params.identifier}/requests/sentences`}>
            <TabIconbag><GeneralIcon icon={faQuotes}/></TabIconbag>
            {trans("tab.example")}
          </LinkTab>
        </TabList>
        <Outlet/>
      </div>
    );

  }
);


function getTabValue(tabPath: string | undefined): string | null {
  if (tabPath === undefined || tabPath === "words") {
    return "word";
  } else if (tabPath === "sentences") {
    return "example";
  } else {
    return null;
  }
}
