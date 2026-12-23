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
import {Notebook} from './notebook';
import {Channel} from '../channel/channel';
import {WebSocketPayloadImpl} from '../webSocket/webSocketPayload/webSocketPayloadImpl';
import {WebSocketPayload} from '../webSocket/webSocketPayload/webSocketPayload';
import {ParagraphCollectionImpl} from '../paragraphCollection/paragraphCollectionImpl';
import {ParagraphCollection} from '../paragraphCollection/paragraphCollection';
import {signal, Signal} from '@angular/core';
import {RenderNode} from '../rendering/renderNode/renderNode';
import {WebSocketResponseFilter} from '../webSocket/response/webSocketResponseFilter/webSocketResponseFilter';
import {WebSocketRequestWithField} from '../webSocket/request/webSocketRequestWithField/webSocketRequestWithField';
import {WebSocketResponsePropertyEqualsFilter} from '../webSocket/response/webSocketResponseFilter/webSocketResponsePropertyEqualsFilter';
import {WebSocketResponseImpl} from '../webSocket/response/webSocketResponseImpl';
import {RenderNodeImpl} from '../rendering/renderNode/renderNodeImpl';
import {RegisteredComponents} from '../../ui/angular2+/componentRegistry/registeredComponents';
import {DynamicFormImpl} from './dynamicForm/dynamicFormImpl';
import {DynamicForm} from './dynamicForm/dynamicForm';

export class NotebookImpl implements Notebook {
  private readonly _channel: Channel;
  private readonly _notebookState: WebSocketPayload;
  private readonly _paragraphCollection: ParagraphCollection;
  private readonly _renderNode: Signal<RenderNode>;
  private readonly _noteIdFilter:WebSocketResponseFilter;
  private readonly _dynamicForm:DynamicForm;

  constructor(channel: Channel,
              notebookState: WebSocketPayload,
              paragraphCollection:ParagraphCollection = new ParagraphCollectionImpl(this, notebookState),
              dynamicForm:DynamicForm = new DynamicFormImpl(this, paragraphCollection.paragraphs())
  ) {
    this._channel = channel;
    this._notebookState = notebookState;
    this._paragraphCollection = paragraphCollection;
    this._noteIdFilter = new WebSocketResponsePropertyEqualsFilter('noteId', this.id());
    this._dynamicForm = dynamicForm;
    this._renderNode = signal(new RenderNodeImpl(RegisteredComponents.NOTEBOOK_VIEW, signal({
      paragraphCollection: this._paragraphCollection.print()(),
      dynamicForm: this._dynamicForm.print()()
    })));
  }

  print(): Signal<RenderNode> {
    return this._renderNode;
  }

  id(): string {
    return this._notebookState.stringProperty('id');
  }

  request(json: object): void {
    const message = new WebSocketResponseImpl(new WebSocketPayloadImpl(json));
    const noteIdDecoratedRequest = new WebSocketRequestWithField(message, 'noteId', this.id());
    this._channel.request({
      op:noteIdDecoratedRequest.operation(),
      data:noteIdDecoratedRequest.data()
    });
  }

  response(json: object): void {
    const message = new WebSocketResponseImpl(new WebSocketPayloadImpl(json));
    const filteredMessage = this._noteIdFilter.filterResponse(message);
    if(!filteredMessage.isStub()){
      const response = {
        op:filteredMessage.operation(),
        data:filteredMessage.data()
      };
      this._paragraphCollection.response(response);
      this._dynamicForm.response(response);
    }
  }

  isStub(): boolean {
    return false;
  }
}
