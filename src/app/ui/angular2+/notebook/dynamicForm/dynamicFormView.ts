/*
 * Teragrep User Interface (ajs_01)
 * Copyright (C) 2019-2026 Suomen Kanuuna Oy
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 *
 * Additional permission under GNU Affero General Public License version 3
 * section 7
 *
 * If you modify this Program, or any covered work, by linking or combining it
 * with other code, such other code is not for that reason alone subject to any
 * of the requirements of the GNU Affero GPL version 3 as long as this Program
 * is the same Program as licensed from Suomen Kanuuna Oy without any additional
 * modifications.
 *
 * Supplemented terms under GNU Affero General Public License version 3
 * section 7
 *
 * Origin of the software must be attributed to Suomen Kanuuna Oy. Any modified
 * versions must be marked as "Modified version of" The Program.
 *
 * Names of the licensors and authors may not be used for publicity purposes.
 *
 * No rights are granted for use of trade names, trademarks, or service marks
 * which are in The Program if any.
 *
 * Licensee must indemnify licensors and authors for any liability that these
 * contractual assumptions impose on licensors and authors.
 *
 * To the extent this program is licensed as part of the Commercial versions of
 * Teragrep, the applicable Commercial License may apply to this file if you as
 * a licensee so wish it.
 */
import {Component, computed, ElementRef, input, linkedSignal, Signal, signal, ViewChild} from '@angular/core';
import {DynamicBinding} from '../../../../objects/notebook/dynamicForm/dynamicBinding';
import {Collapse} from 'bootstrap';
import {
  CreateTextBindingModal
} from './createTextBindingModal';
import {FormControl, FormRecord, FormsModule, ReactiveFormsModule} from '@angular/forms';

@Component({
  selector: 'dynamic-form',
  imports: [
    CreateTextBindingModal,
    ReactiveFormsModule,
    FormsModule,
  ],
  template: `
    <button class="btn btn-secondary" type="button" [aria-expanded]="collapseIsOpen()" (click)="toggleCollapse()">
      <i class="fa-solid" [class]="collapseIsOpen() ? 'fa-compress': 'fa-expand'"></i>
      Dynamic forms
    </button>
    <div class="collapse" #collapse>
      <div class="card card-body">
        <div class="row">
          <p class="d-inline-flex gap-1 mb-0">
            <button class="btn btn-secondary" (click)="createTextBindingModal.open()">
              <i class="fa-solid fa-plus"></i>
              Add
            </button>
            @if(dynamicBindings().length > 0){
              <button class="btn btn-secondary" (click)="toggleEdit()">
                @if(!isEditing()){
                  <i class="fa-solid fa-pen-to-square"></i>edit
                }
                @else{
                  <i class="fa-solid fa-xmark"></i>close
                }
              </button>
            }
            @if(dynamicBindings().length > 0){
              <select class="ms-5 form-select w-auto" [(ngModel)]="selectedParagraph">
                <option value="" disabled>Choose a paragraph to execute</option>
                @for(paragraph of paragraphs();track paragraph){
                    <option [value]="paragraph">{{paragraph}}</option>
                }
              </select>
              <button class="ms-1 btn btn-primary"
                      [disabled]="isEditing() || selectedParagraph() === ''"
                      (click)="submitDynamicForm()">
                submit
              </button>
            }
          </p>
        </div>
        <create-text-binding-modal #createTextBindingModal
                                   [dynamicBindings]="dynamicBindings()"
                                   (newDynamicBinding)="newDynamicBinding($event)">
        </create-text-binding-modal>
        <form [formGroup]="dynamicForm()">
          <div class="d-flex flex-wrap gap-5 p-2">
            @for(name of controlNames(); track name){
              <div class="d-flex flex-column">
                <label class="form-label mb-1" [for]="name">{{name}}</label>
                <div class="d-flex align-items-center gap-1">
                  <input class="form-control" [id]="name" [formControlName]="name" placeholder="Insert value">
                  @if(isEditing()){
                    <button class="btn btn-link-secondary btn-sm"><i class="fa-solid fa-circle-xmark" (click)="removeDynamicBindingCallback()(name)"></i></button>
                  }
                </div>
              </div>
            }
          </div>
        </form>
      </div>
    </div>
  `
})
export class DynamicFormView {
  paragraphs = input.required<string[]>();
  dynamicBindingNames = input.required<string[]>();
  dynamicBindings:Signal<DynamicBinding[]> = computed(() => Array.from(this.dynamicBindingNames()).map(binding => {
    return {
      name:binding, value:''
    };
  }));
  removeDynamicBindingCallback = input.required<(bindingName:string) => void>();
  addDynamicBindingCallback = input.required<(dynamicBindingName:string) => void>();
  submitFormCallback  = input.required<(dynamicBindings:Record<string, string>, paragraphId:string) => void>();

  dynamicForm = linkedSignal<DynamicBinding[], FormRecord<FormControl<string>>>({
    source: this.dynamicBindings,
    computation: (bindings, previous) => {
      const prevForm = previous?.value;
      const nextForm = new FormRecord<FormControl<string>>({});
      for (const binding of bindings) {
        const existingControl = prevForm.controls[binding.name];
        nextForm.addControl(
          binding.name,
          existingControl ?? new FormControl(binding.value)
        );
      }
      return nextForm;
    },
  });
  controlNames = computed(() => Object.keys(this.dynamicForm().controls));
  selectedParagraph = signal<string>('');

  @ViewChild('collapse') collapse!: ElementRef<HTMLDivElement>;

  readonly collapseIsOpen = signal(false);

  isEditing = signal(false);

  toggleEdit():void{
    this.isEditing.update(isEditing => !isEditing);
  }

  submitDynamicForm():void{
    const dynamicBindings:Record<string, string> = this.dynamicForm().getRawValue();
    const paragraphId:string = this.selectedParagraph();
    this.submitFormCallback()(dynamicBindings, paragraphId);
  }

  newDynamicBinding(dynamicBinding:DynamicBinding):void{
    this.addDynamicBindingCallback()(dynamicBinding.name);
  }

  toggleCollapse():void {
    const collapse = new Collapse(this.collapse.nativeElement);
    if(this.collapseIsOpen()){
      collapse.show();
    }
    else{
      collapse.hide();
    }
    this.collapseIsOpen.update(collapseIsOpen => !collapseIsOpen);
  }
}
