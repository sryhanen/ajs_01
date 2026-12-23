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
import {DynamicForm} from './dynamicForm';
import {computed, signal, Signal, WritableSignal} from '@angular/core';
import {RenderNode} from '../../rendering/renderNode/renderNode';
import {RenderNodeImpl} from '../../rendering/renderNode/renderNodeImpl';
import {RegisteredComponents} from '../../../ui/angular2+/componentRegistry/registeredComponents';
import {Channel} from '../../channel/channel';
import {WebSocketResponseImpl} from '../../webSocket/response/webSocketResponseImpl';
import {WebSocketPayloadImpl} from '../../webSocket/webSocketPayload/webSocketPayloadImpl';

export class DynamicFormImpl implements DynamicForm {
  private readonly _channel:Channel;
  private readonly _renderNode:Signal<RenderNode>;
  private readonly _dynamicBindings: WritableSignal<Set<string>>;

  constructor(channel:Channel, paragraphs:Signal<string[]>) {
    this._channel = channel;
    this._dynamicBindings = signal(new Set(), {equal: () => false });
    this._renderNode = signal(new RenderNodeImpl(RegisteredComponents.DYNAMIC_FORM_VIEW, computed(() => ({
      paragraphs: paragraphs(),
      dynamicBindingNames: Array.from(this._dynamicBindings().values()),
      removeDynamicBindingCallback: (dynamicBindingName:string) => this.removeDynamicBinding(dynamicBindingName),
      addDynamicBindingCallback:(dynamicBindingName:string) => this.addDynamicBinding(dynamicBindingName),
      submitFormCallback: (dynamicBindings:Record<string, string>, paragraphId:string) => this.submitForm(dynamicBindings, paragraphId),
    }))));
  }

  print(): Signal<RenderNode> {
    return this._renderNode;
  }

  request(json: object): void {
    this._channel.request(json);
  }

  response(json: object): void {
    const response = new WebSocketResponseImpl(new WebSocketPayloadImpl(json));
    if(response.operation() === 'DYNAMIC_BINDINGS'){
      const newBindings = response.dataAsWebSocketPayload().arrayProperty<string>('bindings');
      this._dynamicBindings.set(new Set(newBindings));
    }
  }

  private addDynamicBinding(dynamicBindingName:string): void {
    const request = {
      op:'ADD_DYNAMIC_BINDING',
      data:{
        name:dynamicBindingName
      }
    };
    this._channel.request(request);
    this._dynamicBindings.update(bindings => bindings.add(dynamicBindingName));
  }

  private removeDynamicBinding(dynamicBindingName:string):void{
    const request = {
      op:'REMOVE_DYNAMIC_BINDING',
      data:{
        name:dynamicBindingName,
      }
    };
    this._channel.request(request);
    this._dynamicBindings.update(bindings => {
      bindings.delete(dynamicBindingName);
      return bindings;
    });
  }

  private submitForm(dynamicBindings:Record<string, string>, paragraphId:string):void{
    const request = {
      op:'SUBMIT_DYNAMIC_FORMS',
      data: {
        paragraphId: paragraphId,
        bindings: {...dynamicBindings},
      }
    };
    this._channel.request(request);
  }
}
