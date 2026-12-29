import { Source } from './../../models/source';
import { Component, OnInit } from '@angular/core';
import { Credit } from 'src/app/models/credit';
import { TransactionService } from 'src/app/services/transaction.service';
import { MatDialog } from '@angular/material/dialog';
import { YieldCalculationDialogComponent } from 'src/app/dialogs/yield-calculation-dialog/yield-calculation-dialog.component';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-tithe-page',
  templateUrl: './tithe-page.component.html',
  styleUrls: ['./tithe-page.component.css']
})
export class TithePageComponent implements OnInit {

  credits: Array<any> = [];
  investingDebits: Array<any> = [];
  tday = new Date();
  startDate: string = `${this.tday.getFullYear()}-${this.tday.getMonth().toString().padStart(2, '0')}-01`;
  endDate: string = `${this.tday.getFullYear()}-${(this.tday.getMonth() + 1).toString().padStart(2, '0')}-01`;

  constructor(
    private transactionService: TransactionService,
    private dialog: MatDialog,
    private snack: MatSnackBar,
  ) { }

  async ngOnInit() {
    this.loadData()

  }

  async loadData() {
    var startDate = new Date(this.startDate);
    var endDate = new Date(new Date(this.endDate).getTime() - 1)
    this.credits = await this.transactionService.getCreditsFrom(startDate, endDate).toPromise()
    this.credits = this.credits.filter(c => !c.isTransference && !c.Source.isInvestingSource && c.Source.Currency.symbol == 'R$').map(c => ({ ...c, consider: true })).sort((a, b) => b.value > a.value ? 1 : -1)
    this.investingDebits = await this.transactionService.getInvestingTithingDebits(startDate, endDate).toPromise() || [];
    this.recalculateInvestingYields();
  }

  recalculateInvestingYields() {
    const paidRemaining: Record<string, number> = {};
    for (const debit of this.investingDebits) {
      const sourceId = String(debit.sourceId);
      if (paidRemaining[sourceId] === undefined) paidRemaining[sourceId] = Number(debit.sourceAlreadyPaidTithingValue) || 0;
      const grossYield = Number(debit.grossYield) || 0;
      const appliedPaid = debit.tithingBalanceConsumed
        ? Number(debit.alreadyConsumedTithingValue) || 0
        : debit.consider ? Math.min(paidRemaining[sourceId], grossYield) : 0;
      debit.paidTithingDeduction = appliedPaid;
      debit.calculatedYield = Math.max(0, grossYield - appliedPaid);
      if (debit.consider && !debit.tithingBalanceConsumed) paidRemaining[sourceId] -= appliedPaid;
    }
  }

  async consumeAlreadyPaidBalance() {
    const selected = this.investingDebits.filter(debit => debit.consider);
    if (!selected.length) {
      this.snack.open('Marque pelo menos um saque em Consider.', undefined, { duration: 3500 });
      return;
    }
    const previouslyConsumed = selected.find(debit => debit.tithingBalanceConsumed);
    if (previouslyConsumed) {
      this.snack.open(`O saldo do dízimo da transação ${previouslyConsumed.id} já foi consumido.`, undefined, { duration: 4500 });
      return;
    }
    const items = selected
      .map(debit => ({ transactionId: Number(debit.id), value: Math.round((Number(debit.paidTithingDeduction) || 0) * 100) / 100 }))
      .filter(item => item.value > 0);
    if (!items.length) {
      this.snack.open('Não há saldo de dízimo já pago disponível para consumir nesses saques.', undefined, { duration: 4000 });
      return;
    }
    try {
      const considerByTransactionId = new Map(this.investingDebits.map(debit => [String(debit.id), debit.consider]));
      const result = await this.transactionService.consumeInvestingTithingBalance(items).toPromise();
      this.snack.open(`Saldo consumido em ${result.consumedCount} saque(s).`, undefined, { duration: 3500 });
      await this.loadData();
      for (const debit of this.investingDebits) {
        if (considerByTransactionId.has(String(debit.id))) debit.consider = considerByTransactionId.get(String(debit.id));
      }
      this.recalculateInvestingYields();
    } catch (error: any) {
      this.snack.open(error.error?.msg || 'Não foi possível consumir o saldo do dízimo.', undefined, { duration: 4500 });
    }
  }

  showYieldCalculation(debit: any) {
    this.dialog.open(YieldCalculationDialogComponent, {
      width: '760px',
      maxWidth: '95vw',
      data: debit,
    });
  }

  getFormula() {
    const values = [
      ...this.credits.filter(c => c.consider).map(c => Number(c.value)),
      ...this.investingDebits.filter(d => d.consider).map(d => Number(d.calculatedYield)),
    ];
    return '=' + values.map(v => v.toFixed(2).replace('.', ',')).join(' + ');
  }

  getTotal() {
    return this.credits.filter(c => c.consider).reduce((p, c) => p + Number(c.value), 0)
      + this.investingDebits.filter(d => d.consider).reduce((p, d) => p + Number(d.calculatedYield), 0);
  }

}
