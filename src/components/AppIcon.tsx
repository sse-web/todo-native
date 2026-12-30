import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

export type IconName =
  | 'home'
  | 'home-outline'
  | 'checkbox'
  | 'checkbox-outline'
  | 'calendar'
  | 'calendar-outline'
  | 'bar-chart'
  | 'bar-chart-outline'
  | 'person'
  | 'person-outline'
  | 'add'
  | 'close'
  | 'close-circle'
  | 'arrow-forward'
  | 'arrow-back'
  | 'chevron-forward'
  | 'chevron-back'
  | 'chevron-down'
  | 'notifications-outline'
  | 'checkmark'
  | 'checkmark-circle-outline'
  | 'time-outline'
  | 'ribbon-outline'
  | 'alert-circle-outline'
  | 'document-text-outline'
  | 'flag-outline'
  | 'pencil'
  | 'pencil-outline'
  | 'search'
  | 'options-outline'
  | 'school-outline'
  | 'barbell-outline'
  | 'wallet-outline'
  | 'airplane-outline'
  | 'bulb-outline'
  | 'leaf-outline'
  | 'sparkles-outline'
  | 'sunny-outline'
  | 'moon-outline'
  | 'help-circle-outline'
  | 'settings-outline'
  | 'log-out-outline'
  | 'log-in-outline'
  | 'trash-outline'
  | 'list-outline'
  | 'reorder-three-outline'
  | 'shield-checkmark'
  | 'cloud-download-outline'
  | 'cloud-upload-outline'
  | 'refresh-outline';

interface AppIconProps {
  name: IconName | string;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Pure react-native-svg icon renderer (24x24 Lucide-style strokes).
 * Eliminates Ionicons.ttf font-loading failures in Android release APKs.
 */
export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size = 20,
  color = '#111827',
  style,
}) => {
  const sw = 2;
  const props = {
    stroke: color,
    strokeWidth: sw,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  const renderPaths = () => {
    switch (name) {
      case 'home':
      case 'home-outline':
        return (
          <>
            <Path d="M3 10.5L12 3l9 7.5" {...props} />
            <Path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" {...props} />
          </>
        );
      case 'checkbox':
      case 'checkbox-outline':
        return (
          <>
            <Rect x="3.5" y="3.5" width="17" height="17" rx="4" {...props} />
            <Polyline points="8 12.2 10.8 15 16 9.5" {...props} />
          </>
        );
      case 'calendar':
      case 'calendar-outline':
        return (
          <>
            <Rect x="3" y="5" width="18" height="16" rx="3" {...props} />
            <Line x1="8" y1="3" x2="8" y2="7" {...props} />
            <Line x1="16" y1="3" x2="16" y2="7" {...props} />
            <Line x1="3" y1="10" x2="21" y2="10" {...props} />
          </>
        );
      case 'bar-chart':
      case 'bar-chart-outline':
        return (
          <>
            <Line x1="6" y1="19" x2="6" y2="12" {...props} />
            <Line x1="12" y1="19" x2="12" y2="6" {...props} />
            <Line x1="18" y1="19" x2="18" y2="9" {...props} />
            <Line x1="3" y1="19" x2="21" y2="19" {...props} />
          </>
        );
      case 'person':
      case 'person-outline':
        return (
          <>
            <Circle cx="12" cy="8" r="4" {...props} />
            <Path d="M5 20a7 7 0 0 1 14 0" {...props} />
          </>
        );
      case 'add':
        return (
          <>
            <Line x1="12" y1="5" x2="12" y2="19" {...props} strokeWidth={2.4} />
            <Line x1="5" y1="12" x2="19" y2="12" {...props} strokeWidth={2.4} />
          </>
        );
      case 'close':
        return (
          <>
            <Line x1="6" y1="6" x2="18" y2="18" {...props} />
            <Line x1="18" y1="6" x2="6" y2="18" {...props} />
          </>
        );
      case 'close-circle':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...props} />
            <Line x1="9" y1="9" x2="15" y2="15" {...props} />
            <Line x1="15" y1="9" x2="9" y2="15" {...props} />
          </>
        );
      case 'arrow-forward':
        return (
          <>
            <Line x1="5" y1="12" x2="19" y2="12" {...props} />
            <Polyline points="13 6 19 12 13 18" {...props} />
          </>
        );
      case 'arrow-back':
        return (
          <>
            <Line x1="19" y1="12" x2="5" y2="12" {...props} />
            <Polyline points="11 6 5 12 11 18" {...props} />
          </>
        );
      case 'chevron-forward':
        return <Polyline points="9 6 15 12 9 18" {...props} />;
      case 'chevron-back':
        return <Polyline points="15 6 9 12 15 18" {...props} />;
      case 'chevron-down':
        return <Polyline points="6 9 12 15 18 9" {...props} />;
      case 'notifications-outline':
        return (
          <>
            <Path d="M18 9a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" {...props} />
            <Path d="M10 20a2 2 0 0 0 4 0" {...props} />
          </>
        );
      case 'checkmark':
        return <Polyline points="5 12.5 10 17.5 19 7" {...props} strokeWidth={2.5} />;
      case 'checkmark-circle-outline':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...props} />
            <Polyline points="8.5 12.2 11 14.8 16 9.5" {...props} />
          </>
        );
      case 'time-outline':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...props} />
            <Polyline points="12 7 12 12 15.5 14" {...props} />
          </>
        );
      case 'ribbon-outline':
        return (
          <>
            <Circle cx="12" cy="9" r="5" {...props} />
            <Polyline points="8.5 13 7 21 12 18.2 17 21 15.5 13" {...props} />
          </>
        );
      case 'alert-circle-outline':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...props} />
            <Line x1="12" y1="8" x2="12" y2="12.5" {...props} />
            <Circle cx="12" cy="16" r="0.8" fill={color} stroke="none" />
          </>
        );
      case 'document-text-outline':
        return (
          <>
            <Path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" {...props} />
            <Polyline points="14 3 14 8 19 8" {...props} />
            <Line x1="9" y1="13" x2="15" y2="13" {...props} />
            <Line x1="9" y1="16.5" x2="14" y2="16.5" {...props} />
          </>
        );
      case 'flag-outline':
        return (
          <>
            <Line x1="6" y1="21" x2="6" y2="4" {...props} />
            <Path d="M6 5h12l-2.5 4.2L18 13.5H6" {...props} />
          </>
        );
      case 'pencil':
      case 'pencil-outline':
        return (
          <>
            <Path d="M4 20h4l10.5-10.5a2 2 0 0 0-2.8-2.8L5.2 17.2 4 20z" {...props} />
            <Line x1="13.5" y1="8.5" x2="16.5" y2="11.5" {...props} />
          </>
        );
      case 'search':
        return (
          <>
            <Circle cx="11" cy="11" r="6.5" {...props} />
            <Line x1="16" y1="16" x2="20" y2="20" {...props} />
          </>
        );
      case 'options-outline':
        return (
          <>
            <Line x1="4" y1="7" x2="20" y2="7" {...props} />
            <Circle cx="9" cy="7" r="2" fill={color} stroke="none" />
            <Line x1="4" y1="12" x2="20" y2="12" {...props} />
            <Circle cx="15" cy="12" r="2" fill={color} stroke="none" />
            <Line x1="4" y1="17" x2="20" y2="17" {...props} />
            <Circle cx="10" cy="17" r="2" fill={color} stroke="none" />
          </>
        );
      case 'school-outline':
        return (
          <>
            <Path d="M2 10l10-5 10 5-10 5-10-5z" {...props} />
            <Path d="M6 12.2V17c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4.8" {...props} />
          </>
        );
      case 'barbell-outline':
        return (
          <>
            <Line x1="5" y1="12" x2="19" y2="12" {...props} />
            <Rect x="3" y="8" width="3" height="8" rx="1" {...props} />
            <Rect x="18" y="8" width="3" height="8" rx="1" {...props} />
          </>
        );
      case 'wallet-outline':
        return (
          <>
            <Rect x="3" y="6" width="18" height="13" rx="3" {...props} />
            <Path d="M16 11h5v4h-5a2 2 0 1 1 0-4z" {...props} />
          </>
        );
      case 'airplane-outline':
        return (
          <Path
            d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
            {...props}
            strokeWidth={1.7}
          />
        );
      case 'bulb-outline':
        return (
          <>
            <Path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" {...props} />
          </>
        );
      case 'leaf-outline':
        return (
          <>
            <Path d="M19 5c-7 0-12 4-12 11a4 4 0 0 0 4 4c7 0 11-5 11-12 0-2-1-3-3-3z" {...props} />
            <Path d="M7 17c2-3 5-5.5 9-7.5" {...props} />
          </>
        );
      case 'sparkles-outline':
        return (
          <>
            <Path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" {...props} />
            <Path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" {...props} />
          </>
        );
      case 'sunny-outline':
        return (
          <>
            <Circle cx="12" cy="12" r="4.5" {...props} />
            <Line x1="12" y1="2.5" x2="12" y2="5" {...props} />
            <Line x1="12" y1="19" x2="12" y2="21.5" {...props} />
            <Line x1="2.5" y1="12" x2="5" y2="12" {...props} />
            <Line x1="19" y1="12" x2="21.5" y2="12" {...props} />
            <Line x1="5.2" y1="5.2" x2="7" y2="7" {...props} />
            <Line x1="17" y1="17" x2="18.8" y2="18.8" {...props} />
            <Line x1="5.2" y1="18.8" x2="7" y2="17" {...props} />
            <Line x1="17" y1="7" x2="18.8" y2="5.2" {...props} />
          </>
        );
      case 'moon-outline':
        return <Path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" {...props} />;
      case 'help-circle-outline':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...props} />
            <Path d="M9.6 9.5a2.4 2.4 0 1 1 3.7 2c-.9.5-1.3 1-1.3 2" {...props} />
            <Circle cx="12" cy="16.8" r="0.8" fill={color} stroke="none" />
          </>
        );
      case 'settings-outline':
        return (
          <>
            <Circle cx="12" cy="12" r="3.2" {...props} />
            <Path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
              {...props}
              strokeWidth={1.7}
            />
          </>
        );
      case 'log-out-outline':
        return (
          <>
            <Path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" {...props} />
            <Polyline points="15 8 20 12 15 16" {...props} />
            <Line x1="20" y1="12" x2="9" y2="12" {...props} />
          </>
        );
      case 'log-in-outline':
        return (
          <>
            <Path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" {...props} />
            <Polyline points="10 8 15 12 10 16" {...props} />
            <Line x1="15" y1="12" x2="4" y2="12" {...props} />
          </>
        );
      case 'trash-outline':
        return (
          <>
            <Polyline points="4 7 20 7" {...props} />
            <Path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" {...props} />
            <Path d="M6 7l1 13a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 20l1-13" {...props} />
          </>
        );
      case 'list-outline':
        return (
          <>
            <Circle cx="5" cy="7" r="1" fill={color} stroke="none" />
            <Line x1="9" y1="7" x2="20" y2="7" {...props} />
            <Circle cx="5" cy="12" r="1" fill={color} stroke="none" />
            <Line x1="9" y1="12" x2="20" y2="12" {...props} />
            <Circle cx="5" cy="17" r="1" fill={color} stroke="none" />
            <Line x1="9" y1="17" x2="20" y2="17" {...props} />
          </>
        );
      case 'reorder-three-outline':
        return (
          <>
            <Line x1="5" y1="7" x2="19" y2="7" {...props} />
            <Line x1="5" y1="12" x2="19" y2="12" {...props} />
            <Line x1="5" y1="17" x2="19" y2="17" {...props} />
          </>
        );
      case 'shield-checkmark':
        return (
          <>
            <Path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" {...props} />
            <Polyline points="9 12 11 14.2 15.5 9.5" {...props} />
          </>
        );
      case 'cloud-download-outline':
        return (
          <>
            <Path d="M7 18a4 4 0 0 1-.8-7.9A5.5 5.5 0 0 1 17 9a3.5 3.5 0 0 1 .5 7" {...props} />
            <Line x1="12" y1="12" x2="12" y2="20" {...props} />
            <Polyline points="9 17 12 20 15 17" {...props} />
          </>
        );
      case 'cloud-upload-outline':
        return (
          <>
            <Path d="M7 18a4 4 0 0 1-.8-7.9A5.5 5.5 0 0 1 17 9a3.5 3.5 0 0 1 .5 7" {...props} />
            <Line x1="12" y1="20" x2="12" y2="12" {...props} />
            <Polyline points="9 15 12 12 15 15" {...props} />
          </>
        );
      case 'refresh-outline':
        return (
          <>
            <Path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.5" {...props} />
            <Polyline points="20 3.5 20 8.5 15 8.5" {...props} />
          </>
        );
      default:
        return <Circle cx="12" cy="12" r="7" {...props} />;
    }
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style}>
      {renderPaths()}
    </Svg>
  );
};
