import { StyleSheet } from 'react-native';
import Svg, {
  Defs,
  Line,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { colors } from '../theme';

// Faint diagonal pinstripes with a soft gold spotlight behind the logo.
export function SplashBackground() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <Pattern
          id="stripes"
          width={48}
          height={48}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <Line
            x1={0}
            y1={0}
            x2={0}
            y2={48}
            stroke={colors.onSurface}
            strokeOpacity={0.05}
            strokeWidth={1}
          />
        </Pattern>
        <RadialGradient id="glow" cx="50%" cy="46%" rx="75%" ry="33%">
          <Stop offset="0" stopColor={colors.primary} stopOpacity={0.08} />
          <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={colors.surface} />
      <Rect width="100%" height="100%" fill="url(#stripes)" />
      <Rect width="100%" height="100%" fill="url(#glow)" />
    </Svg>
  );
}
