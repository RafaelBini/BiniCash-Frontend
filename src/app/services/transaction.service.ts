import { Transaction } from './../models/transaction';

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Credit } from '../models/credit';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  constructor(
    private http: HttpClient
  ) { }

  getDebits() {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/debits`)
  }

  getSimilarDebits(sourceDescription: string) {
    const params = new URLSearchParams({
      sourceDescription: sourceDescription || '',
    });
    return this.http.get<any[]>(`${environment.apiHost}/transaction/similar-debits?${params.toString()}`);
  }

  getAnalytics(months: number) {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/analytics/${months}`)
  }

  getDebitsFrom(category: string, month: string) {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/debits-from?month=${month}&category=${category}`)
  }

  getAveragesByCategory() {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/averages-by-categories`)
  }

  getBalancesByCategories() {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/balances-by-categories`)
  }

  getBalancesByCurrencies() {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/balances-by-currencies`)
  }

  getTransactions() {
    return this.http.get<Transaction[]>(`${environment.apiHost}/transaction`)
  }

  getTransactionsByCategory(categoryId: number) {
    return this.http.get<Transaction[]>(`${environment.apiHost}/transaction?categoryId=${categoryId}`)
  }

  getTransactionsByCurrency(currencyId: number) {
    return this.http.get<Transaction[]>(`${environment.apiHost}/transaction?currencyId=${currencyId}`)
  }

  getTransactionsFrom(startDate: Date, endDate: Date) {
    const startDateStr = startDate.toISOString().substr(0, 10);
    const endDateStr = endDate.toISOString().substr(0, 10);
    return this.http.get<Transaction[]>(`${environment.apiHost}/transaction?startDate=${startDateStr}&endDate=${endDateStr}`)
  }

  getLastCreditDistribs() {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/last-credit-distribution-by-category`)
  }

  getCreditsFrom(startDate: Date, endDate: Date) {
    const startDateStr = startDate.toISOString().substr(0, 10);
    const endDateStr = endDate.toISOString().substr(0, 10);
    return this.http.get<Credit[]>(`${environment.apiHost}/credit?startDate=${startDateStr}&endDate=${endDateStr}`)
  }

  getAmountUntil(date: string) {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/amount-until/${date}`)
  }
  getSurvivingMonths() {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/surviving-months`)
  }

  getBalancesBySourceUntilDate(createdAt?: string) {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/balances-by-sources-until-date/${createdAt}`)
  }

  getBalancesBySources() {
    return this.http.get<any[]>(`${environment.apiHost}/transaction/balances-by-sources`)
  }

  getInvestingTithingDebits(startDate: Date, endDate: Date) {
    const start = startDate.toISOString().substring(0, 10);
    const end = endDate.toISOString().substring(0, 10);
    return this.http.get<any[]>(`${environment.apiHost}/transaction/investing-tithing-debits?startDate=${start}&endDate=${end}`);
  }

  consumeInvestingTithingBalance(items: Array<{ transactionId: number; value: number }>) {
    return this.http.post<any>(`${environment.apiHost}/transaction/consume-investing-tithing-balance`, { items });
  }

  getMigrations() {
    return this.http.get<any>(`${environment.apiHost}/transaction/migrations`)
  }

  getSavings(currencyId: number) {
    return this.http.get<any>(`${environment.apiHost}/transaction/savings-from-currency/${currencyId}`)
  }

  transferCategory(fromCategoryId: number, toCategoryId: number, value: number) {
    return this.http.post<any>(`${environment.apiHost}/transaction/transfer-category`, { fromCategoryId, toCategoryId, value })
  }

  finishMigration() {
    return this.http.post<any>(`${environment.apiHost}/transaction/finish-migration`, undefined)
  }

  getAllTransactions(filter: any) {
    return this.http.post<any>(`${environment.apiHost}/transaction/all-transactions`, filter)
  }

  update(transaction: any) {
    return this.http.post<any>(`${environment.apiHost}/transaction/update`, transaction)
  }
}
