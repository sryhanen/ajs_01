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
import {Requestable} from '../../channel/requestable';
import {WebSocketPayload} from '../../webSocket/webSocketPayload/webSocketPayload';
import {Title} from './title';
import {WebSocketPayloadImpl} from '../../webSocket/webSocketPayload/webSocketPayloadImpl';
import {ServerParagraphFakeImpl} from '../../../../test/fakes/server/paragraph/serverParagraphFakeImpl';
import {FakeChannel} from '../../channel/fakeChannel';
import {TitleImpl} from './titleImpl';
import {
  ServerParagraphFakeWithTitle
} from '../../../../test/fakes/server/paragraph/withTitle/serverParagraphFakeWithTitle';
import {
  ParagraphTitleServerResponse
} from '../../../../test/fakes/server/webSocketResponses/paragraphTitle/paragraphTitleServerResponse';
import {request} from 'node:http';

describe('Title unit test', () => {
  let paragraphState:WebSocketPayload;
  let requestable:Requestable;
  let title:Title;

  it('Should have RenderNode', () => {
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    requestable = new FakeChannel();
    title = new TitleImpl(paragraphState, requestable);
    const renderNode = title.print()();
    expect(renderNode.inputs()()['titleText']).toBeDefined();
    expect(renderNode.inputs()()['updateTitleCallback']).toBeDefined();
  });

  it('Should initialize title value', () => {
    const defaultTitle = 'default title';
    const paragraphWithTitle = new ServerParagraphFakeWithTitle(new ServerParagraphFakeImpl(), defaultTitle);
    paragraphState = new WebSocketPayloadImpl(paragraphWithTitle.paragraphState());
    requestable = new FakeChannel();
    title = new TitleImpl(paragraphState, requestable);
    const renderNode = title.print()();
    expect(renderNode.inputs()()['titleText']).toEqual(defaultTitle);
  });

  it('PARAGRAPH_TITLE response should update title value', () => {
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    requestable = new FakeChannel();
    title = new TitleImpl(paragraphState, requestable);
    const newTitleValue = 'some title';
    const response = new ParagraphTitleServerResponse(newTitleValue);
    title.response(response.toObject());
    const renderNode = title.print()();
    expect(renderNode.inputs()()['titleText']).toEqual(newTitleValue);
  });

  it('updateTitleCallback should create request', () => {
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    requestable = new FakeChannel();
    title = new TitleImpl(paragraphState, requestable);
    const requestSpy = vi.spyOn(requestable, 'request');
    const renderNode = title.print()();
    const newTitle = 'new title';
    (renderNode.inputs()()['updateTitleCallback'] as (title:string) => void)(newTitle);
    const expectedRequest = {
      op:'PARAGRAPH_TITLE',
      data:{
        title:newTitle,
      }
    };
    expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
  });

  it('updateTitleCallback should update the title', () => {
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    requestable = new FakeChannel();
    title = new TitleImpl(paragraphState, requestable);
    const renderNode = title.print()();
    const newTitle = 'new title';
    (renderNode.inputs()()['updateTitleCallback'] as (title:string) => void)(newTitle);
    expect(renderNode.inputs()()['titleText']).toEqual(newTitle);
  });
});
