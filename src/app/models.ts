export interface Unit {
  id: number;
  label: string;
  symbol: string;
}

export interface Conversion {
  id: number;
  from: string;
  to: string;
  formula: string; // Used for frontend calculations (e.g. "val * 1000") or we can just mock conversions
}

export interface HistoryRecord {
  id: number;
  type: string;
  action: string;
  result: string;
  timestamp: string;
}

export interface CalculationRequest {
  fromValue: number;
  toValue?: number;
  fromUnit: string;
  toUnit?: string;
  actionType: string;
  operator?: string;
}
