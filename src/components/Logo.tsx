import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { colors } from '../theme';

// BarberBook mark: crossed scissors inside a ring, on a rounded tile.
export function Logo({ size = 96 }: { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="61 48 167 167"
      accessibilityLabel="BarberBook logo"
    >
      <Rect
        x={62}
        y={49}
        width={165}
        height={165}
        rx={41}
        fill={colors.surfaceLow}
        stroke={colors.outlineSubtle}
        strokeWidth={2}
      />
      <Circle
        cx={145}
        cy={132}
        r={40}
        fill="none"
        stroke={colors.primary}
        strokeOpacity={0.4}
        strokeWidth={2.5}
      />
      <Line
        x1={136}
        y1={103}
        x2={153}
        y2={103}
        stroke={colors.primary}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Line
        x1={131}
        y1={112}
        x2={158}
        y2={150}
        stroke={colors.primary}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <Line
        x1={159}
        y1={112}
        x2={132}
        y2={150}
        stroke={colors.primaryLight}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <Circle
        cx={127.5}
        cy={154.5}
        r={6.5}
        fill="none"
        stroke={colors.primary}
        strokeWidth={3}
      />
      <Circle
        cx={162}
        cy={154.5}
        r={6.5}
        fill="none"
        stroke={colors.primaryLight}
        strokeWidth={3}
      />
    </Svg>
  );
}
