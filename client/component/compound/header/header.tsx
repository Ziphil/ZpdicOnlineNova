//

import {faBinoculars, faBook, faQuotes, faSignInAlt} from "@fortawesome/sharp-regular-svg-icons";
import {Fragment, ReactElement} from "react";
import {AdditionalProps, GeneralIcon, LinkIconbag, useResponsiveDevice, useTrans} from "zographia";
import {Link} from "/client/component/atom/link";
import {Logo} from "/client/component/atom/logo";
import {SimpleLink} from "/client/component/atom/simple-link";
import {UserAvatar} from "/client/component/atom/user-avatar";
import {ChangeLocaleForm} from "/client/component/compound/change-locale-form";
import {TermsAgreementBanner} from "/client/component/compound/terms-agreement-banner";
import {create} from "/client/component/create";
import {useMe} from "/client/hook/auth";
import {ActivateMeBanner} from "./activate-me-banner";


export const Header = create(
  require("./header.scss"), "Header",
  function ({
    ...rest
  }: {
    className?: string
  } & AdditionalProps): ReactElement {

    const {trans} = useTrans("header");

    const me = useMe();
    const device = useResponsiveDevice();

    return (
      <Fragment>
        <header styleName="root" {...rest}>
          <div styleName="left">
            <SimpleLink styleName="logo" href="/">
              <Logo type={(device === "desktop") ? "full" : "symbol"}/>
            </SimpleLink>
            <nav styleName="navigation">
              <Link styleName="link" href="/dictionary" variant="unstyledUnderline" aria-label={(device !== "desktop") ? trans("link.dictionary") : undefined}>
                {(device === "desktop") ? (
                  <Fragment>
                    <LinkIconbag><GeneralIcon icon={faBook}/></LinkIconbag>
                    {trans("link.dictionary")}
                  </Fragment>
                ) : (
                  <GeneralIcon icon={faBook}/>
                )}
              </Link>
              <Link styleName="link" href="/all-words" variant="unstyledUnderline" aria-label={(device !== "desktop") ? trans("link.searchWordsGlobally") : undefined}>
                {(device === "desktop") ? (
                  <Fragment>
                    <LinkIconbag><GeneralIcon icon={faBinoculars}/></LinkIconbag>
                    {trans("link.searchWordsGlobally")}
                  </Fragment>
                ) : (
                  <GeneralIcon icon={faBinoculars}/>
                )}
              </Link>
              <Link styleName="link" href="/sentence" variant="unstyledUnderline" aria-label={(device !== "desktop") ? trans("link.exampleOffer") : undefined}>
                {(device === "desktop") ? (
                  <Fragment>
                    <LinkIconbag><GeneralIcon icon={faQuotes}/></LinkIconbag>
                    {trans("link.exampleOffer")}
                  </Fragment>
                ) : (
                  <GeneralIcon icon={faQuotes}/>
                )}
              </Link>
            </nav>
          </div>
          <div styleName="right">
            <div styleName="menu">
              <ChangeLocaleForm/>
            </div>
            <div styleName="rightmost">
              {(me !== null) ? (
                <SimpleLink styleName="avatar-link" href={`/user/${me.name}`}>
                  <UserAvatar styleName="avatar" user={me} insertAlt={true}/>
                </SimpleLink>
              ) : (
                <Link styleName="link" href="/login" variant="unstyledUnderline">
                  <LinkIconbag><GeneralIcon icon={faSignInAlt}/></LinkIconbag>
                  {trans("link.login")}
                </Link>
              )}
            </div>
          </div>
        </header>
        <TermsAgreementBanner/>
        <ActivateMeBanner me={me}/>
      </Fragment>
    );

  }
);