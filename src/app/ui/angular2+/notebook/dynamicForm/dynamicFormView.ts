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
import {Collapse} from 'bootstrap';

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
        <button type="button" class="btn btn-secondary" data-bs-toggle="modal" data-bs-target="#addDynamicBindingModal">
          <i class="fa-solid fa-plus"></i>
          Add
        </button>
        </p>
        <div class="modal fade" id="addDynamicBindingModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <h1 class="modal-title fs-5">ADD A NEW DYNAMIC INPUT</h1>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body d-flex justify-content-evenly align-items-center">
                <button class="btn btn-secondary btn-large p-4">
                  <i class="fa-solid fa-font"></i>
                  Text input
                </button>
                <button class="btn btn-secondary btn-large p-4">
                  <i class="fa-solid fa-chevron-down"></i>
                  Select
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
}
