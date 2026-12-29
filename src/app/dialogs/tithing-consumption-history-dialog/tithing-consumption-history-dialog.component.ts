import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-tithing-consumption-history-dialog',
  templateUrl: './tithing-consumption-history-dialog.component.html',
  styleUrls: ['./tithing-consumption-history-dialog.component.css'],
})
export class TithingConsumptionHistoryDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { sourceName: string; rows: any[] },
    private dialogRef: MatDialogRef<TithingConsumptionHistoryDialogComponent>,
  ) { }

  close() {
    this.dialogRef.close();
  }
}
