import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const rawData = localStorage.getItem('qm_user');
    let token = '';
    
    if (rawData) {
        try {
            const parsed = JSON.parse(rawData);
            token = parsed.token;
        } catch { } // If plain text mapping was used temporarily
        
        if (!token) {
            token = rawData; // backend auth endpoint currently returns raw token body
        }
    }

    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(request);
  }
}
