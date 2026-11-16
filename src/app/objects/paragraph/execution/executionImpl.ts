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
import {Execution} from './execution';
import {computed, signal, Signal, WritableSignal} from '@angular/core';
import {RenderNode} from '../../rendering/renderNode/renderNode';
import {RegisteredComponents} from '../../../ui/angular2+/componentRegistry/registeredComponents';
import {RenderNodeImpl} from '../../rendering/renderNode/renderNodeImpl';
import {WebSocketPayload} from '../../webSocket/webSocketPayload/webSocketPayload';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import duration from 'dayjs/plugin/duration';
import {WebSocketResponseImpl} from '../../webSocket/response/webSocketResponseImpl';
import {WebSocketPayloadImpl} from '../../webSocket/webSocketPayload/webSocketPayloadImpl';
import {Editor} from '../editor/editor';
dayjs.extend(relativeTime);
dayjs.extend(duration);

export class ExecutionImpl implements Execution {
  private readonly _executionState:WritableSignal<WebSocketPayload>;
  private readonly _executionStatus:Signal<string>;
  private readonly _executionIsOngoing:Signal<boolean>;
  private readonly _timeInfoText:Signal<string>;
  private readonly _editor:Editor;
  private readonly _executionStatusView:RenderNode;

  constructor(paragraphState:WebSocketPayload, editor:Editor) {
    this._executionState = signal(paragraphState.objectPropertyAsPayload('execution'));
    this._executionStatus = computed(() => this._executionState().stringProperty('status'));
    this._executionIsOngoing = computed(() =>  this._executionStatus() === 'RUNNING' || this._executionStatus() === 'PENDING');
    this._timeInfoText = computed(() => this.timeInfoText());
    this._editor = editor;
    this._executionStatusView = new RenderNodeImpl(RegisteredComponents.EXECUTION_STATUS_VIEW, computed(() => ({
      showLoader:this._executionIsOngoing(),
      timeInfoText:this._timeInfoText(),
      statusText:this._executionStatus(),
    })));
  }

  executionStatus(): RenderNode {
    return this._executionStatusView;
  }

  executionIsOngoing(): Signal<boolean> {
    return this._executionIsOngoing;
  }

  response(json: object): void {
    const webSocketResponse = new WebSocketResponseImpl(new WebSocketPayloadImpl(json));
    if(webSocketResponse.operation() === 'EXECUTION_STATUS'){
      this._executionState.set(webSocketResponse.dataAsWebSocketPayload());
      this._editor.configureReadonly(this._executionIsOngoing());
    }
  }

  private calculateElapsedTime(startDate:string):string{
    return `Started ${dayjs(startDate).toNow()}`;
  }

  private calculateExecutionTime(startDate:string, endDate:string, user:string):string{
    const diffMs = dayjs(endDate).diff(startDate);
    const duration = dayjs.duration(diffMs).humanize();
    const formattedEndDate = dayjs(endDate).format('MMMM DD YYYY, h:mm:ss A');
    return `Took ${duration}. Last updated by ${user} at ${formattedEndDate}`;
  }

  private timeInfoText():string{
    let timeInfoText:string;
    const startDate = this._executionState().stringProperty('dateStarted');
    if(this._executionIsOngoing()) {
      timeInfoText = this.calculateElapsedTime(startDate);
    }
    else{
      const endDate = this._executionState().stringProperty('dateFinished');
      const user = this._executionState().stringProperty('user');
      timeInfoText = this.calculateExecutionTime(startDate, endDate, user);
    }
    return timeInfoText;
  }
}
