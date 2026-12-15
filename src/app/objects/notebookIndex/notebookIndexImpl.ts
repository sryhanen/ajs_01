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
import {RenderNode} from '../rendering/renderNode/renderNode';
import {NotebookIndex} from './notebookIndex';
import {Notebook} from '../notebook/notebook';
import {RenderNodeImpl} from '../rendering/renderNode/renderNodeImpl';
import {RegisteredComponents} from '../../ui/angular2+/componentRegistry/registeredComponents';
import {NotebookStub} from '../notebook/notebookStub';
import {Channel} from '../channel/channel';
import {WebSocketPayloadImpl} from '../webSocket/webSocketPayload/webSocketPayloadImpl';
import {WebSocketPayload} from '../webSocket/webSocketPayload/webSocketPayload';
import {WebSocketResponseImpl} from '../webSocket/response/webSocketResponseImpl';
import {WebSocketResponse} from '../webSocket/response/webSocketResponse';
import {NotebookImpl} from '../notebook/notebookImpl';
import {ReportNotebook} from '../reportMode/notebook/reportNotebook';
import {WebSocketResponseFilter} from '../webSocket/response/webSocketResponseFilter/webSocketResponseFilter';
import {
  WebSocketResponsePropertyEqualsFilter
} from '../webSocket/response/webSocketResponseFilter/webSocketResponsePropertyEqualsFilter';
import {RenderNodeStub} from '../rendering/renderNode/renderNodeStub';

export class NotebookIndexImpl implements NotebookIndex {
  private readonly _channel: Channel;
  private readonly _notebookIndexState:WebSocketPayload;
  private readonly _renderNode: Signal<RenderNode>;
  private readonly _notebook: WritableSignal<Notebook>;
  private readonly _reportNotebook: WritableSignal<Notebook>;
  private readonly _printedNotebook:Signal<RenderNode>;
  private readonly _responseEvents:Readonly<Record<string, (webSocketResponse:WebSocketResponse) => void>>;
  private readonly _noteIdFilter:WebSocketResponseFilter;
  private readonly _notebookMode:WritableSignal<string>;

  constructor(channel: Channel,
              notebookIndexState:WebSocketPayload,
              notebook:Notebook = new NotebookStub()
  ) {
    this._channel = channel;
    this._notebookIndexState = notebookIndexState;
    this._notebook = signal(notebook);
    this._renderNode = signal(new RenderNodeImpl(RegisteredComponents.NOTEBOOK_INDEX_VIEW, computed(() => ({
      notebook: this._printedNotebook()
    }))));
    this._responseEvents = {
      'NOTE': (webSocketResponse:WebSocketResponse) => this.noteEvent(webSocketResponse),
      'NOTE_UPDATED': (webSocketResponse:WebSocketResponse) => this.noteUpdatedEvent(webSocketResponse),
    };
    this._noteIdFilter = new WebSocketResponsePropertyEqualsFilter('noteId', this.id());
    this._notebookMode = signal('default-mode');
    this._reportNotebook = signal(new NotebookStub());
    this._printedNotebook = computed(() => {
      let printed:RenderNode;
      if(this._notebookMode() === 'default-mode' && !this._notebook().isStub()){
        printed = this._notebook().print()();
      }
      else if(this._notebookMode() === 'report-mode' && !this._reportNotebook().isStub()){
        printed = this._reportNotebook().print()();
      }
      else{
        printed = new RenderNodeStub();
      }
      return printed;
    });
  }

  request(json: object): void {
    this._channel.request(json);
  }

  response(json: object): void {
    const webSocketResponse = new WebSocketResponseImpl(new WebSocketPayloadImpl(json));
    const filteredResponse = this._noteIdFilter.filterResponse(webSocketResponse);
    if(!filteredResponse.isStub()){
      const eventName = filteredResponse.operation();
      if(eventName in this._responseEvents) {
        this._responseEvents[eventName](filteredResponse);
      }
      else if(!this._notebook().isStub()){
        this._notebook().response(json);
      }
    }
  }

  id():string {
    return this._notebookIndexState.stringProperty('id');
  }

  print(): Signal<RenderNode> {
    return this._renderNode;
  }

  private noteEvent(webSocketResponse: WebSocketResponse): void {
    const notebookId = webSocketResponse.dataAsWebSocketPayload().stringProperty('id');
    if(notebookId === this.id()){
      const notebookState = webSocketResponse.dataAsWebSocketPayload();
      const notebook = new NotebookImpl(this, notebookState);
      this._notebook.set(notebook);
      const reportNotebook = new ReportNotebook(notebook);
      this._reportNotebook.set(reportNotebook);
      this.updateNotebookMode(notebookState);
    }
  }

  private noteUpdatedEvent(webSocketResponse: WebSocketResponse): void {
    this.updateNotebookMode(webSocketResponse.dataAsWebSocketPayload());
  }

  private updateNotebookMode(notebookState: WebSocketPayload): void {
    const mode = notebookState.objectPropertyAsPayload('config').stringProperty('bodyClassName');
    this._notebookMode.set(mode);
  }
}
