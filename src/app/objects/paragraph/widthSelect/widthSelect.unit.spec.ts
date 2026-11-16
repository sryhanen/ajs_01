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
import {WebSocketPayload} from '../../webSocket/webSocketPayload/webSocketPayload';
import {Requestable} from '../../channel/requestable';
import {WidthSelect} from './widthSelect';
import {FakeChannel} from '../../channel/fakeChannel';
import {WebSocketPayloadImpl} from '../../webSocket/webSocketPayload/webSocketPayloadImpl';
import {ServerParagraphFakeImpl} from '../../../../test/fakes/server/paragraph/serverParagraphFakeImpl';
import {
  ServerParagraphFakeWithColWidth
} from '../../../../test/fakes/server/paragraph/withColWidth/serverParagraphFakeWithColWidth';
import {WidthSelectImpl} from './widthSelectImpl';
import {
  ParagraphWidthServerResponse
} from '../../../../test/fakes/server/webSocketResponses/paragraphWidth/paragraphWidthServerResponse';

describe('WidthSelect unit test', () => {
  let requestable:Requestable;
  let paragraphState:WebSocketPayload;
  let widthSelect:WidthSelect;

  it('Should have renderNode', () => {
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    widthSelect = new WidthSelectImpl(requestable, paragraphState);
    const renderNode = widthSelect.print()();
    expect(renderNode.inputs()()['currentWidth']).toBeDefined();
    expect(renderNode.inputs()()['selectWidthCallback']).toBeDefined();
  });

  it('RenderNode should have currentWidth', () => {
    requestable = new FakeChannel();
    const colWidth = 12;
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeWithColWidth(new ServerParagraphFakeImpl(), colWidth).paragraphState());
    widthSelect = new WidthSelectImpl(requestable, paragraphState);
    const renderNode = widthSelect.print()();
    expect(renderNode.inputs()()['currentWidth']).toEqual(colWidth);
  });

  it('Should have currentWidth', () => {
    requestable = new FakeChannel();
    const colWidth = 12;
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeWithColWidth(new ServerParagraphFakeImpl(), colWidth).paragraphState());
    widthSelect = new WidthSelectImpl(requestable, paragraphState);
    expect(widthSelect.currentWidth()()).toEqual(colWidth);
  });

  it('selectWidthCallback should create request', () => {
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    widthSelect = new WidthSelectImpl(requestable, paragraphState);
    const renderNode = widthSelect.print()();
    const requestSpy = vi.spyOn(requestable, 'request');
    const newWidth = 6;
    (renderNode.inputs()()['selectWidthCallback'] as (width:number) => void)(newWidth);
    const expectedRequest = {
      op:'PARAGRAPH_WIDTH',
      data:{
        colWidth:newWidth,
      }
    };
    expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
  });

  it('selectWidthCallback should change width', () => {
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    widthSelect = new WidthSelectImpl(requestable, paragraphState);
    const renderNode = widthSelect.print()();
    const newWidth = 6;
    (renderNode.inputs()()['selectWidthCallback'] as (width:number) => void)(newWidth);
    expect(renderNode.inputs()()['currentWidth']).toEqual(newWidth);
    expect(widthSelect.currentWidth()()).toEqual(newWidth);
  });

  it('PARAGRAPH_WIDTH response should update the width', () => {
    requestable = new FakeChannel();
    const initialWidth = 12;
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeWithColWidth(new ServerParagraphFakeImpl(), initialWidth).paragraphState());
    widthSelect = new WidthSelectImpl(requestable, paragraphState);
    const newWidth = 413;
    const response = new ParagraphWidthServerResponse(newWidth);
    const renderNode = widthSelect.print()();
    const currentWidthInputBefore = renderNode.inputs()()['currentWidth'];
    const currentWidthBefore = widthSelect.currentWidth()();
    widthSelect.response(response.toObject());
    const currentWidthInputAfter = renderNode.inputs()()['currentWidth'];
    const currentWidthAfter = widthSelect.currentWidth()();
    expect(currentWidthInputBefore).toEqual(initialWidth);
    expect(currentWidthBefore).toEqual(initialWidth);
    expect(currentWidthInputAfter).toEqual(newWidth);
    expect(currentWidthAfter).toEqual(newWidth);
  });
});
