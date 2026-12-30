import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme';

export type FeatureIconName = 'scissors' | 'calendar' | 'clock';

export function FeatureIcon({ name }: { name: FeatureIconName }) {
  return (
    <Svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke={colors.primary}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'scissors' && (
        <>
          <Circle cx={6} cy={6} r={3} />
          <Circle cx={6} cy={18} r={3} />
          <Path d="M8.5 8 20 18M8.5 16 20 6" />
        </>
      )}
      {name === 'calendar' && (
        <>
          <Rect x={4} y={5} width={16} height={16} rx={2} />
          <Path d="M8 3v4M16 3v4M4 10h16M9 15.5l2 2 4-4" />
        </>
      )}
      {name === 'clock' && (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="M12 7v5l3.5 2" />
        </>
      )}
    </Svg>
  );
}
