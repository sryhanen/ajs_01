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
import {computed, signal, Signal, WritableSignal} from '@angular/core';
import {RenderNode} from '../../../rendering/renderNode/renderNode';
import {Execution} from '../execution';
import {RenderNodeImpl} from '../../../rendering/renderNode/renderNodeImpl';
import {RegisteredComponents} from '../../../../ui/angular2+/componentRegistry/registeredComponents';
import {Requestable} from '../../../channel/requestable';
import {Executor} from './executor';
import {WebSocketResponseImpl} from '../../../webSocket/response/webSocketResponseImpl';
import {WebSocketPayloadImpl} from '../../../webSocket/webSocketPayload/webSocketPayloadImpl';
import {WebSocketPayload} from '../../../webSocket/webSocketPayload/webSocketPayload';

export class ExecutorImpl implements Executor {
  private readonly _requestable:Requestable;
  private readonly _executionIsEnabled:WritableSignal<boolean>;
  private readonly _executor:Signal<RenderNode>;
  private readonly _toggler:RenderNode;

  constructor(requestable:Requestable, paragraphState:WebSocketPayload, execution: Execution) {
    this._requestable = requestable;
    const executionIsEnabled = paragraphState.objectPropertyAsPayload('execution').booleanProperty('enabled');
    this._executionIsEnabled = signal(executionIsEnabled);
    const startExecutionView = new RenderNodeImpl(RegisteredComponents.START_EXECUTION_VIEW,
      computed(() => ({
        startExecutionCallback:() => this.startExecution(),
        disable:!this._executionIsEnabled()
      })));
    const cancelExecutionView = new RenderNodeImpl(RegisteredComponents.CANCEL_EXECUTION_VIEW,
      computed(() => ({
        cancelExecutionCallback:() => this.cancelExecution()
      })));
    this._executor = computed(() => execution.executionIsOngoing()() ? cancelExecutionView : startExecutionView);
    this._toggler = new RenderNodeImpl(RegisteredComponents.TOGGLER_VIEW, computed(() => ({
      isDisabled: !this._executionIsEnabled(),
      enableCallback: () => this.enableExecution(),
      disableCallback: () => this.disableExecution()
    })));
  }

  toggler(): RenderNode {
    return this._toggler;
  }

  executor(): Signal<RenderNode> {
    return this._executor;
  }

  response(json: object): void {
    const webSocketResponse = new WebSocketResponseImpl(new WebSocketPayloadImpl(json));
    if(webSocketResponse.operation() === 'EXECUTION_CONFIG'){
      this._executionIsEnabled.set(webSocketResponse.dataAsWebSocketPayload().booleanProperty('enabled'));
    }
  }

  private startExecution():void {
    this._requestable.request({
      op:'START_EXECUTION',
      data:{}
    });
  }

  private cancelExecution():void {
    this._requestable.request({
      op:'CANCEL_EXECUTION',
      data:{}
    });
  }

  private enableExecution():void{
    this._requestable.request({
      op:'EXECUTION_CONFIG',
      data:{
        enabled:true
      }
    });
    this._executionIsEnabled.set(true);
  }

  private disableExecution():void{
    this._requestable.request({
      op:'EXECUTION_CONFIG',
      data:{
        enabled:false
      }
    });
    this._executionIsEnabled.set(false);
  }
}
