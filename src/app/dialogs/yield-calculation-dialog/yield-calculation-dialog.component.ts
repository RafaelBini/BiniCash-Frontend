import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-yield-calculation-dialog',
  templateUrl: './yield-calculation-dialog.component.html',
  styleUrls: ['./yield-calculation-dialog.component.css'],
})
export class YieldCalculationDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<YieldCalculationDialogComponent>,
  ) { }

  close() {
    this.dialogRef.close();
  }
}
