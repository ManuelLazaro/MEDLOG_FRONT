import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface Message {
  text: string;
  type: 'success' | 'error' | 'info' | 'warning';
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class DynamicMessageService {
  private messageSubject = new Subject<Message>();
  public messages$: Observable<Message> = this.messageSubject.asObservable();

  addMessage(text: string, type: 'success' | 'error' | 'info' | 'warning' = 'info'): void {
    this.messageSubject.next({
      text,
      type,
      timestamp: new Date()
    });
  }

  success(text: string): void {
    this.addMessage(text, 'success');
  }

  error(text: string): void {
    this.addMessage(text, 'error');
  }

  info(text: string): void {
    this.addMessage(text, 'info');
  }

  warning(text: string): void {
    this.addMessage(text, 'warning');
  }
}

