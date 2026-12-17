//

import {faUser} from "@fortawesome/sharp-regular-svg-icons";
import {useQuery} from "@tanstack/react-query";
import {ReactElement} from "react";
import {AdditionalProps, Avatar, AvatarFallbackIconContainer, GeneralIcon} from "zographia";
import {Link} from "/client/component/atom/link";
import {create} from "/client/component/create";


export const SupporterList = create(
  require("./supporter-list.scss"), "SupporterList",
  function ({
    supporters,
    ...rest
  }: {
    supporters: Array<Supporter>,
    className?: string
  } & AdditionalProps): ReactElement {

    const {data: resolvedSupporters} = useQuery({
      ...RESPONSE_CONFIG,
      queryKey: ["supporters", supporters],
      queryFn: async () => {
        const resolvedSupporters = await Promise.all(supporters.map(async (supporter) => {
          const name = supporter.name;
          const linkUrl = await resolveLinkUrl(supporter.linkUrl);
          const avatarUrl = await resolveAvatarUrl(supporter.avatarUrl);
          return {name, linkUrl, avatarUrl};
        }));
        return resolvedSupporters;
      }
    });

    return (
      <ul styleName="root" {...rest}>
        {resolvedSupporters?.map((resolvedSupporter) => (
          <li styleName="item" key={resolvedSupporter.name}>
            <Avatar styleName="avatar" url={resolvedSupporter.avatarUrl} inline={true}>
              <AvatarFallbackIconContainer hue={30}><GeneralIcon icon={faUser}/></AvatarFallbackIconContainer>
            </Avatar>
            {(resolvedSupporter.linkUrl !== undefined) ? (
              <Link href={resolvedSupporter.linkUrl} variant="unstyledSimple" target="_blank">{resolvedSupporter.name}</Link>
            ) : (
              <span>{resolvedSupporter.name}</span>
            )}
          </li>
        ))}
      </ul>
    );

  }
);


async function resolveAvatarUrl(rawAvatarUrl?: SupporterAvatarUrl): Promise<string | undefined> {
  if (rawAvatarUrl !== undefined) {
    if (typeof rawAvatarUrl === "string") {
      return rawAvatarUrl;
    } else if (rawAvatarUrl.type === "github") {
      const response = await fetch(`https://api.github.com/users/${rawAvatarUrl.name}`);
      if (response.status === 200) {
        const data = await response.json() as Record<string, unknown>;
        const avatarUrl = data["avatar_url"] as string | undefined;
        return avatarUrl;
      } else {
        return undefined;
      }
    } else {
      return undefined;
    }
  } else {
    return undefined;
  }
}

async function resolveLinkUrl(rawUrl?: SupporterLinkUrl): Promise<string | undefined> {
  if (rawUrl !== undefined) {
    if (typeof rawUrl === "string") {
      return rawUrl;
    } else if (rawUrl.type === "github") {
      return "https://github.com/" + rawUrl.name;
    } else if (rawUrl.type === "twitter") {
      return "https://twitter.com/" + rawUrl.name;
    } else {
      return undefined;
    }
  } else {
    return undefined;
  }
}


export type Supporter = {name: string, linkUrl?: SupporterLinkUrl, avatarUrl?: SupporterAvatarUrl};
export type SupporterLinkUrl = string | {type: "github", name: string} | {type: "twitter", name: string};
export type SupporterAvatarUrl = string | {type: "github", name: string};

const RESPONSE_CONFIG = {
  gcTime: 1 / 0,
  staleTime: 1 / 0,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  refetchOnReconnect: false
};