import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Unit, CalculationRequest } from '../models';

// MOCK DATA aligned with Backend Enum mapping
const UNITS_DB: { [type: string]: Unit[] } = {
  LengthUnit: [
    { id: 1, label: 'FEET', symbol: 'ft' },
    { id: 2, label: 'INCHES', symbol: 'in' },
    { id: 3, label: 'YARDS', symbol: 'yd' },
    { id: 4, label: 'CENTIMETERS', symbol: 'cm' }
  ],
  WeightUnit: [
    { id: 5, label: 'GRAMS', symbol: 'g' },
    { id: 6, label: 'KILOGRAMS', symbol: 'kg' },
    { id: 7, label: 'TONNES', symbol: 't' }
  ],
  VolumeUnit: [
    { id: 8, label: 'LITERS', symbol: 'l' },
    { id: 9, label: 'GALLONS', symbol: 'gal' },
    { id: 10, label: 'MILLILITERS', symbol: 'ml' }
  ],
  TemperatureUnit: [
    { id: 11, label: 'CELSIUS', symbol: '°C' },
    { id: 12, label: 'FAHRENHEIT', symbol: '°F' },
    { id: 13, label: 'KELVIN', symbol: 'K' }
  ]
};

@Injectable({
  providedIn: 'root'
})
export class ConversionService {
  private apiUrl = 'http://localhost:8080/api/v1/quantities';

  constructor(private http: HttpClient) { }

  // Temporarily kept client side until a strict GET `/units` endpoint is implemented on backend
  getUnits(type: string): Observable<Unit[]> {
    if (!type) return of([]);
    const units = UNITS_DB[type];
    if (units) {
      return of(units);
    }
    return throwError(() => new Error(`Units for type ${type} not found`));
  }

  processCalculation(type: string, req: CalculationRequest): Observable<string> {
    const payload = this.buildBackendPayload(type, req);

    if (req.actionType === 'conversion') {
      return this.http.post<any>(`${this.apiUrl}/convert`, payload).pipe(
        map(res => String(res.resultValue))
      );
    } else if (req.actionType === 'comparison') {
      return this.http.post<any>(`${this.apiUrl}/compare`, payload).pipe(
        map(res => {
          // Compare returns resultString "true" or "false"
          return res.resultString === 'true' ? 'equals' : 'not equals';
        })
      );
    } else if (req.actionType === 'arithmetic') {
      let endpoint = '';
      if (req.operator === '+') endpoint = '/add-with-target-unit'; // Assuming standard addition logic defaults back to thisUnit or targetUnit
      else if (req.operator === '-') endpoint = '/subtract-with-target-unit';
      else if (req.operator === '/') endpoint = '/divide';

      // Ensure we have a target unit for add/subtract
      if (!payload.targetQuantityDTO && req.operator !== '/') {
        payload.targetQuantityDTO = { value: 0, unit: req.fromUnit, measurementType: type };
      }

      return this.http.post<any>(`${this.apiUrl}${endpoint}`, payload).pipe(
        map(res => String(res.resultValue))
      );
    }

    return throwError(() => new Error(`Unknown action type: ${req.actionType}`));
  }

  private buildBackendPayload(type: string, req: CalculationRequest): any {
    return {
      thisQuantityDTO: {
        value: req.fromValue,
        unit: req.fromUnit,
        measurementType: type
      },
      thatQuantityDTO: {
        value: req.toValue || 0, // conversion logic uses thatQuantityDTO to pass unit mapping
        unit: req.toUnit,
        measurementType: type
      },
      targetQuantityDTO: req.actionType === 'arithmetic' ? {
        value: 0,
        unit: req.fromUnit, // Return arithmetic in base fromUnit logic
        measurementType: type
      } : null
    };
  }
}
