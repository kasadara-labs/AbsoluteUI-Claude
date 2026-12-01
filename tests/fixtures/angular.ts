// Compile-only synthetic fixture; not a generated or browser-tested application.
import {Component} from '@angular/core';
import {FormControl, ReactiveFormsModule, Validators} from '@angular/forms';
import {bootstrapApplication} from '@angular/platform-browser';
import {provideAbsoluteUI} from '@absoluteui/angular';
import {AuiButton} from '@absoluteui/angular/button';
import {AuiTextInput} from '@absoluteui/angular/text-input';

@Component({
  selector: 'aui-fixture-root',
  standalone: true,
  imports: [ReactiveFormsModule, AuiButton, AuiTextInput],
  template: `
    <form (ngSubmit)="save()">
      <aui-text-input label="Employee name" [description]="'Your legal name > nickname'" [formControl]="employeeName" [required]="true"></aui-text-input>
      <button auiButton type="submit" variant="primary" [disabled]="employeeName.invalid">Save employee</button>
    </form>
  `,
})
export class EmployeeForm {
  readonly employeeName = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(100)],
  });
  savedName = '';
  save(): void {
    if (this.employeeName.valid) this.savedName = this.employeeName.value;
  }
}

void bootstrapApplication(EmployeeForm, {providers: [provideAbsoluteUI()]});
