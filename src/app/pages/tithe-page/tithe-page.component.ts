import { Source } from './../../models/source';
import { Component, OnInit } from '@angular/core';
import { Credit } from 'src/app/models/credit';
import { TransactionService } from 'src/app/services/transaction.service';
import { MatDialog } from '@angular/material/dialog';
import { YieldCalculationDialogComponent } from 'src/app/dialogs/yield-calculation-dialog/yield-calculation-dialog.component';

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
      const appliedPaid = debit.consider ? Math.min(paidRemaining[sourceId], grossYield) : 0;
      debit.paidTithingDeduction = appliedPaid;
      debit.calculatedYield = Math.max(0, grossYield - appliedPaid);
      if (debit.consider) paidRemaining[sourceId] -= appliedPaid;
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
