import { colors, hexToRGBA } from "../colors";

export default {
  borderBottomColor: colors.secondary.base,
  detailsBackgroundColor: colors.white,
  focusOutlineColor: colors.primary.base,
  rowBackgroundColor: colors.secondary.lighter,
  rowHoverColor: hexToRGBA(colors.primary.lightest, 0.25),
};
