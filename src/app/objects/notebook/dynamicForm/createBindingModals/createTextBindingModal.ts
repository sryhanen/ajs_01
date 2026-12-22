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
import {Component, ElementRef, input, model, ModelSignal, output, ViewChild} from '@angular/core';
import {Modal} from 'bootstrap';
import {SelectBindingModal} from '../selectBindingModal/selectBindingModal';
import {DynamicBinding} from '../dynamicBinding';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'create-text-binding-modal',
  imports: [
    FormsModule
  ],
  template: `
    <div class="modal fade" #modal tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h1 class="modal-title fs-5 text-uppercase">add a new dynamic input</h1>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body d-grid gap-3">
            <div class="row align-items-center">
              <label for="linkedVar" class="col-4 col-form-label">Linked variable</label>
              <div class="col-8">
                <input id="linkedVar" type="text" class="form-control" placeholder="Variable name"
                       required
                       [class.is-invalid]="nameIsReserved()"
                       [(ngModel)]="variableName">
                @if(nameIsReserved()){
                  <div class="invalid-feedback">
                    Variable with name "{{variableName()}}" is reserved.
                  </div>
                }
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="goBackToSelectBindingModal()">
              go back
            </button>
            <button class="btn btn-primary" (click)="addBinding()" [disabled]="nameIsReserved()">
              add
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CreateTextBindingModal {
  dynamicBindings = input.required<DynamicBinding[]>();
  selectBindingModal = input.required<SelectBindingModal>();
  newDynamicBinding = output<DynamicBinding>();
  variableName:ModelSignal<string> = model('');

  @ViewChild('modal') modal!: ElementRef<HTMLDivElement>;

  goBackToSelectBindingModal():void{
    this.hideModal();
    this.selectBindingModal().open();
  }

  addBinding():void{
    if(!this.nameIsReserved()){
      this.newDynamicBinding.emit({
        name: this.variableName(),
        type: 'text',
        value: '',
      });
      this.variableName.set('');
      this.hideModal();
    }
  }

  open():void{
    const modal = new Modal(this.modal.nativeElement);
    modal.show();
  }

  protected nameIsReserved(): boolean{
    return this.dynamicBindings().find(binding => binding.name === this.variableName()) !== undefined;
  }

  private hideModal():void{
    const modal = Modal.getOrCreateInstance(this.modal.nativeElement);
    modal.hide();
  }
}
