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
import {Component, ElementRef, input, signal, ViewChild} from '@angular/core';
import {DynamicBinding} from '../../../../objects/notebook/dynamicForm/dynamicBinding';
import {Collapse, Modal} from 'bootstrap';

@Component({
  selector: 'dynamic-form',
  template: `
    <button class="btn btn-secondary" type="button" [aria-expanded]="collapseIsOpen()" (click)="toggleCollapse()">
      <i class="fa-solid" [class]="collapseIsOpen() ? 'fa-compress': 'fa-expand'"></i>
        Dynamic forms
    </button>
    <div class="collapse" #collapse>
      <div class="card card-body">
        <p class="d-inline-flex gap-1 mb-0">
        <button type="button" class="btn btn-secondary" (click)="openSelectBindingModal()">
          <i class="fa-solid fa-plus"></i>
          Add
        </button>
        </p>
        <div class="modal fade" #selectBindingModal tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <h1 class="modal-title fs-5 text-uppercase">add a new dynamic input</h1>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body d-flex justify-content-evenly align-items-center">
                <button class="btn btn-secondary btn-large p-4" (click)="openCreateBindingModal()">
                  <i class="fa-solid fa-font"></i>
                  Text input
                </button>
                <button class="btn btn-secondary btn-large p-4" (click)="openCreateBindingModal()">
                  <i class="fa-solid fa-chevron-down"></i>
                  Select
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="modal fade" #createBindingModal tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <h1 class="modal-title fs-5 text-uppercase">add a new dynamic input</h1>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body d-grid gap-3">
                <div class="row align-items-center">
                  <label for="linkedVar" class="col-4 col-form-label">Linked variable*</label>
                  <div class="col-8">
                    <select id="linkedVar" class="form-select">
                      <option selected disabled hidden value="">Choose variable...</option>
                    </select>
                  </div>
                </div>

                <div class="row align-items-center">
                  <label for="inputLabel" class="col-4 col-form-label">Label</label>
                  <div class="col-8">
                    <input id="inputLabel" type="text" class="form-control" placeholder="Write label for the input">
                  </div>
                </div>

                <div class="row align-items-center">
                  <label for="defaultVal" class="col-4 col-form-label">Default value</label>
                  <div class="col-8">
                    <input id="defaultVal" type="text" class="form-control">
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <button class="btn btn-secondary" (click)="goBackToSelectBindingModal()">
                  go back
                </button>
                <button class="btn btn-primary" (click)="addBinding()">
                  add
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DynamicFormView {
  dynamicBindings = input.required<DynamicBinding[]>();
  updateBindingsCallback  = input.required<(dynamicBindings:DynamicBinding[]) => void>;
  submitFormCallback  = input.required<(dynamicBindings:DynamicBinding[]) => void>;

  @ViewChild('collapse') collapse!: ElementRef<HTMLDivElement>;
  @ViewChild('selectBindingModal') selectBindingModal!: ElementRef<HTMLDivElement>;
  @ViewChild('createBindingModal') createBindingModal!: ElementRef<HTMLDivElement>;


  readonly collapseIsOpen = signal(false);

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

  openSelectBindingModal():void{
    const modal = new Modal(this.selectBindingModal.nativeElement);
    modal.show();
  }

  openCreateBindingModal():void{
    const openSelectBindingModal = Modal.getOrCreateInstance(this.selectBindingModal.nativeElement);
    openSelectBindingModal.hide();
    const createBindingModal = new Modal(this.createBindingModal.nativeElement);
    createBindingModal.show();
  }

  goBackToSelectBindingModal():void{
    const createBindingModal = Modal.getOrCreateInstance(this.createBindingModal.nativeElement);
    createBindingModal.hide();
    const modal = new Modal(this.selectBindingModal.nativeElement);
    modal.show();
  }

  addBinding():void{
    const createBindingModal = Modal.getOrCreateInstance(this.createBindingModal.nativeElement);
    createBindingModal.hide();
  }
}
