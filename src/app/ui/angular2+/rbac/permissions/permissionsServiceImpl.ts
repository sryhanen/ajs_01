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
import {PermissionsService} from './permissionsService';
import {inject, Injectable, signal, Signal, WritableSignal} from '@angular/core';
import {PermissionKey} from './permissions';
import {AuthenticationServiceImpl} from '../../../../shared/services/authenticationServiceImpl';
import {HttpClient, HttpResponse} from '@angular/common/http';
import {AuthenticationService} from '../../../../shared/services/authenticationService';
import {lastValueFrom} from 'rxjs';

@Injectable({providedIn: 'root'})
export class PermissionsServiceImpl implements PermissionsService {
  private _http:HttpClient = inject(HttpClient);
  private _authenticationService:AuthenticationService = inject(AuthenticationServiceImpl);
  private readonly _permissions: WritableSignal<PermissionKey[]> = signal([]);

  async requestPermissions(noteId: string): Promise<void> {
    const url = `/api/notebook/${noteId}/permissions`;
    const principal = this._authenticationService.authentication().ticket().principal;
    const request = this._http.get<HttpResponse<Record<PermissionKey, string[]>>>(url);
    return await lastValueFrom(request).then(
      (response) => {
        Object.entries(response.body).forEach(([role, users]) => {
          if(users.includes(principal)){
            this._permissions.update(permissions => {
              permissions.push(role as PermissionKey);
              return permissions;
            });
          }
        });
      },
      (reason) => {
        console.error(`Failed to request permissions: ${JSON.stringify(reason)}`);
      }
    );
  }

  permissions(): Signal<PermissionKey[]> {
    return this._permissions;
  }
}
