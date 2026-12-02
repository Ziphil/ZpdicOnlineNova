//

import {atom, useAtomValue, useSetAtom} from "jotai";
import {useCallback} from "react";
import {ColorDefinitions, PartialStyleDefinitions, useChangeTheme, useTheme} from "zographia";
import {Appearance, AppearanceFontUtil, AppearanceSchemeUtil, COLOR_DEFINITIONS, STYLE_DEFINITIONS, ThemeUtil} from "/client/constant/appearance";


const appearanceAtom = atom<Omit<Appearance, "theme">>({
  scheme: AppearanceSchemeUtil.cast(localStorage.getItem("zp-appearance") ?? "normal"),
  font: AppearanceFontUtil.cast(localStorage.getItem("zp-font") ?? "sans")
});

export function useColorDefinitions(): ColorDefinitions {
  const appearance = useAtomValue(appearanceAtom);
  return COLOR_DEFINITIONS[appearance.scheme];
}

export function useStyleDefinitions(): PartialStyleDefinitions {
  const appearance = useAtomValue(appearanceAtom);
  return STYLE_DEFINITIONS[appearance.font];
}

export function useAppearance(): Appearance {
  const appearance = useAtomValue(appearanceAtom);
  const theme = ThemeUtil.cast(useTheme());
  return {...appearance, theme};
}

export function useChangeAppearance(): (appearance: Appearance) => void {
  const setAppearance = useSetAtom(appearanceAtom);
  const chageTheme = useChangeTheme();
  const changeAppearance = useCallback(function (appearance: Appearance): void {
    setAppearance(appearance);
    chageTheme(appearance.theme);
    localStorage.setItem("zp-appearance", appearance.scheme);
    localStorage.setItem("zp-font", appearance.font);
  }, [setAppearance, chageTheme]);
  return changeAppearance;
}