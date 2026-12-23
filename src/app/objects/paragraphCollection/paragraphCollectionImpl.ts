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
import {Paragraph} from '../paragraph/paragraph';
import {ParagraphCollection} from './paragraphCollection';
import {ParagraphImpl} from '../paragraph/paragraphImpl';
import {computed, signal, Signal, WritableSignal} from '@angular/core';
import { RenderNode } from '../rendering/renderNode/renderNode';
import {WebSocketPayloadImpl} from '../webSocket/webSocketPayload/webSocketPayloadImpl';
import {WebSocketResponseImpl} from '../webSocket/response/webSocketResponseImpl';
import {WebSocketResponse} from '../webSocket/response/webSocketResponse';
import {RegisteredComponents} from '../../ui/angular2+/componentRegistry/registeredComponents';
import {RenderNodeImpl} from '../rendering/renderNode/renderNodeImpl';
import {Requestable} from '../channel/requestable';
import {WebSocketPayload} from '../webSocket/webSocketPayload/webSocketPayload';
import {WebSocketRequestImpl} from '../webSocket/request/webSocketRequestImpl';
import {WebSocketRequest} from '../webSocket/request/webSocketRequest';

export class ParagraphCollectionImpl implements ParagraphCollection {
  private readonly _requestable: Requestable;
  private readonly _paragraphs: WritableSignal<Map<string, Paragraph>>;
  private readonly _paragraphIds:Signal<string[]>;
  private readonly _paragraphsWithoutSparkParagraph: Signal<{id:string, renderNode:RenderNode}[]>;
  private readonly _renderNode: Signal<RenderNode>;
  private readonly _responseEvents:Readonly<Record<string, (webSocketResponse:WebSocketResponse) => void>>;
  private readonly _requestEvents:Readonly<Record<string, (webSocketRequest:WebSocketRequest) => void>>;

  constructor(requestable: Requestable, notebookState:WebSocketPayload) {
    this._requestable = requestable;
    this._paragraphs = signal(new Map(), {
      equal: () => false
    });
    this._paragraphsWithoutSparkParagraph = computed(() => {
      const paragraphsArray = Array.from(this._paragraphs().values());
      paragraphsArray.shift();
      const paragraphsInput:{id:string, renderNode:RenderNode}[] = [];
      paragraphsArray.forEach(paragraph => {
        paragraphsInput.push({
          id:paragraph.id(),
          renderNode:paragraph.print()()
        });
      });
      return paragraphsInput;
    });
    this._paragraphIds = computed(() =>
      this._paragraphsWithoutSparkParagraph().map(({id}) => id)
    );
    this.initializeParagraphs(notebookState, this._paragraphs);
    this._renderNode = signal(new RenderNodeImpl(RegisteredComponents.PARAGRAPH_COLLECTION_VIEW, computed(() => ({
      paragraphs: this._paragraphsWithoutSparkParagraph(),
      addParagraphCallback:(index:number) => this.insertParagraphRequest(index),
    }))));
    this._responseEvents = {
      'PARAGRAPH':(webSocketResponse) => this.handleParagraphResponse(webSocketResponse),
      'PARAGRAPH_ADDED': (webSocketResponse) => this.handleParagraphAddedResponse(webSocketResponse),
      'PARAGRAPH_REMOVED': (webSocketResponse) => this.handleParagraphRemovedResponse(webSocketResponse)
    };

    this._requestEvents = {
      'EXECUTE_PARAGRAPH': (webSocketRequest) => this.executeParagraphRequest(webSocketRequest),
      'MOVE_PARAGRAPH': (webSocketRequest) => this.moveParagraph(webSocketRequest)
    };
  }

  paragraphs(): Signal<string[]> {
    return this._paragraphIds;
  }

  print(): Signal<RenderNode> {
    return this._renderNode;
  }

  request(json: object): void {
    const webSocketRequest = new WebSocketRequestImpl(new WebSocketPayloadImpl(json));
    const eventName = webSocketRequest.operation();
    if(eventName in this._requestEvents) {
      this._requestEvents[eventName](webSocketRequest);
    }
    else{
      this._requestable.request(json);
    }
  }

  response(json: object): void {
    const webSocketResponse = new WebSocketResponseImpl(new WebSocketPayloadImpl(json));
    const eventName = webSocketResponse.operation();
    if(eventName in this._responseEvents) {
      this._responseEvents[eventName](webSocketResponse);
    }
    else{
      this._paragraphs().forEach(paragraph => paragraph.response(json));
    }
  }

  private initializeParagraphs(notebookState:WebSocketPayload, paragraphs: WritableSignal<Map<string,  Paragraph>>): void {
    const notebookParagraphs = notebookState.arrayProperty<object>('paragraphs');
    const paragraphMap = new Map<string, Paragraph>();
    notebookParagraphs.forEach(paragraphData => {
      const paragraphState = new WebSocketPayloadImpl(paragraphData);
      const paragraph = new ParagraphImpl(this, paragraphState);
      paragraphMap.set(paragraph.id(), paragraph);
    });
    paragraphs.set(paragraphMap);
  }

  private executeParagraphRequest(webSocketRequest:WebSocketRequest):void {
    const executableParagraphId = new WebSocketPayloadImpl(webSocketRequest.data()).stringProperty('paragraphId');
    this._requestable.request({
      op:'START_EXECUTION',
      data:{
        paragraphId:executableParagraphId,
      }
    });
  }

  private handleParagraphResponse(webSocketResponse:WebSocketResponse):void{
    const paragraphState = webSocketResponse.dataAsWebSocketPayload();
    const paragraph = new ParagraphImpl(this, paragraphState);
    this._paragraphs.update(paragraphs => paragraphs.set(paragraph.id(), paragraph));
  }

  private handleParagraphAddedResponse(webSocketResponse:WebSocketResponse):void{
    const responseData = webSocketResponse.dataAsWebSocketPayload();
    const index = responseData.numberProperty('index');
    if(index < 0 || index > this._paragraphs().size){
      throw new Error(`Invalid index "${index}" provided.`);
    }
    const paragraph = new ParagraphImpl(this, responseData.objectPropertyAsPayload('paragraph'));
    const paragraphsAsArray = Array.from(this._paragraphs().values());
    paragraphsAsArray.splice(index, 0, paragraph);
    this._paragraphs.set(new Map(paragraphsAsArray.map(paragraph => [paragraph.id(), paragraph])));
  }

  private handleParagraphRemovedResponse(webSocketResponse:WebSocketResponse):void{
    const paragraphId = webSocketResponse.dataAsWebSocketPayload().stringProperty('paragraphId');
    if(!this._paragraphs().has(paragraphId)){
      throw new Error(`Paragraph "${paragraphId}" does not exist.`);
    }
    this._paragraphs.update(paragraphs => {
      paragraphs.delete(paragraphId);
      return paragraphs;
    });
  }

  private insertParagraphRequest(index:number) {
    this._requestable.request({
      op: 'INSERT_PARAGRAPH',
      data: {index: index}
    });
  }

  private moveParagraph(webSocketRequest:WebSocketRequest):void {
    const requestData = new WebSocketPayloadImpl(webSocketRequest.data());
    const paragraphId = requestData.stringProperty('paragraphId');
    const position = requestData.stringProperty('position');
    if(this.shouldMove(position, Array.from(this._paragraphs().values()), paragraphId)){
      const TARGET_INDEX_RESOLVERS: Record<string, (fromIndex: number, length: number) => number> = {
        'top': () => 1,
        'bottom': (_fromIndex, length) => length - 1,
        'up': (fromIndex) => fromIndex - 1,
        'down': (fromIndex) => fromIndex + 1,
      };
      const targetIndexResolver = TARGET_INDEX_RESOLVERS[position];
      let newIndex:number;
      this._paragraphs.update((paragraphs) => {
        const movedParagraphs = this.moveItemById(
          Array.from(paragraphs.values()),
          (p) => p.id(),
          paragraphId,
          targetIndexResolver,
        );
        newIndex = movedParagraphs.newIndex;
        return new Map(movedParagraphs.items.map((p) => [p.id(), p]));
      });
      this._requestable.request({
        op: 'MOVE_PARAGRAPH',
        data: {
          paragraphId: paragraphId,
          index: newIndex
        }
      });
    }
  }

  private shouldMove(position:string, paragraphs:Paragraph[], paragraphId:string):boolean{
    const currentIndex = paragraphs.findIndex(p => p.id() === paragraphId);
    return !(position === 'top' && currentIndex === 1) &&
      !(position === 'up' && currentIndex === 1) &&
      !(position === 'down' && currentIndex === paragraphs.length-1) &&
      !(position === 'bottom' && currentIndex === paragraphs.length-1);
  }

  private moveItemById<T>(
    items: readonly T[],
    getId: (item: T) => string,
    id: string,
    resolveTargetIndex: (fromIndex: number, length: number) => number,
  ): {items: T[], newIndex:number } {
    const fromIndex = items.findIndex((item) => getId(item) === id);
    const toIndex = Math.max(1, resolveTargetIndex(fromIndex, items.length));
    const copy = [...items];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    return {items:copy, newIndex:toIndex};
  }
}
