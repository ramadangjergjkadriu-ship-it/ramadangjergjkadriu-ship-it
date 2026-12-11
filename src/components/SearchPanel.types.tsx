export interface SearchPanelProps {
  city: string;
  units: Units;
  onCityChange: (city: string) => void;
  onUnitsChange: (units: Units) => void;
}
