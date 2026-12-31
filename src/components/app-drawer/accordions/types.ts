import type { Theme } from "@mui/material";
import type { ThemeCustomization } from "../../../themes/themeCustomization";

export interface AccordionProps {
  profileDefaults: Partial<ThemeCustomization>;
  isEffectProfile: boolean;
  isDarkMode: boolean;
  getAccordionSummarySx: (
    name: string,
  ) => (theme: Theme) => Record<string, string | number | boolean>;
  tempSliderValues: Record<string, number>;
  createSliderHandler: (key: keyof ThemeCustomization) => {
    onChange: (event: Event, value: number | number[]) => void;
    onChangeCommitted: (
      event: React.SyntheticEvent | Event,
      value: number | number[],
    ) => void;
  };
}
