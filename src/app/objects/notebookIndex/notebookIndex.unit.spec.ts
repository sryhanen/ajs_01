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
import {NotebookIndexImpl} from './notebookIndexImpl';
import {RenderNode} from '../rendering/renderNode/renderNode';
import {FakeChannel} from '../channel/fakeChannel';
import {ServerNotebookFakeImpl} from '../../../test/fakes/server/notebook/serverNotebookFakeImpl';
import {IdFakeImpl} from '../../../test/fakes/server/id/idFakeImpl';
import {WebSocketPayloadImpl} from '../webSocket/webSocketPayload/webSocketPayloadImpl';
import {NoteServerResponse} from '../../../test/fakes/server/webSocketResponses/note/noteServerResponse';
import {ServerNotebookFakeWithMode} from '../../../test/fakes/server/notebook/withMode/serverNotebookFakeWithMode';
import {RegisteredComponents} from '../../ui/angular2+/componentRegistry/registeredComponents';
import {
  NoteUpdatedServerResponse
} from '../../../test/fakes/server/webSocketResponses/noteUpdated/noteUpdatedServerResponse';
import {NotebookFake} from '../../../test/fakes/app/notebook/notebookFake';

describe('NotebookIndex', () => {
  it('Should have id', () => {
    const notebookId = 'notebookId';
    const id = new IdFakeImpl(notebookId);
    const notebookState = new WebSocketPayloadImpl(new ServerNotebookFakeImpl(id).notebookState());
    const channel = new FakeChannel();
    const notebookIndex = new NotebookIndexImpl(channel, notebookState);
    expect(notebookIndex.id()).toEqual(notebookId);
  });

  it('Should have renderNode', () => {
    const notebookState = new WebSocketPayloadImpl(new ServerNotebookFakeImpl().notebookState());
    const channel = new FakeChannel();
    const notebookIndex = new NotebookIndexImpl(channel, notebookState);
    const inputs = notebookIndex.print()().inputs()();
    expect(inputs['notebook']).toBeDefined();
  });

  it('Should request channel', () => {
    const notebookState = new WebSocketPayloadImpl(new ServerNotebookFakeImpl().notebookState());
    const channel = new FakeChannel();
    const notebookIndex = new NotebookIndexImpl(channel, notebookState);
    const channelSpy = vi.spyOn(channel, 'request');
    const fakeMessage = {
      op:'test',
      data:{}
    };
    notebookIndex.request(fakeMessage);
    expect(channelSpy).toHaveBeenCalledExactlyOnceWith(fakeMessage);
  });

  it('Should have notebookStub initially', () => {
    const notebookState = new WebSocketPayloadImpl(new ServerNotebookFakeImpl().notebookState());
    const channel = new FakeChannel();
    const notebookIndex = new NotebookIndexImpl(channel, notebookState);
    const inputs = notebookIndex.print()().inputs()();
    const notebook = inputs['notebook'] as RenderNode;
    expect(notebook.isStub()).toBe(true);
  });

  it('Should render note after NOTE response', () => {
    const notebookId = 'notebookId';
    const id = new IdFakeImpl(notebookId);
    const serverNotebookState = new ServerNotebookFakeImpl(id);
    const notebookState = new WebSocketPayloadImpl(serverNotebookState.notebookState());
    const channel = new FakeChannel();
    const notebookIndex = new NotebookIndexImpl(channel, notebookState);
    const response = new NoteServerResponse(serverNotebookState.notebookState());
    notebookIndex.response(response.toObject());
    const inputs = notebookIndex.print()().inputs()();
    const notebook = inputs['notebook'] as RenderNode;
    expect(notebook.isStub()).toBe(false);
  });

  it('Should render default note after NOTE response', () => {
    const notebookId = 'notebookId';
    const id = new IdFakeImpl(notebookId);
    const mode = 'default-mode';
    const serverNotebookState = new ServerNotebookFakeWithMode(new ServerNotebookFakeImpl(id), mode);
    const notebookState = new WebSocketPayloadImpl(serverNotebookState.notebookState());
    const channel = new FakeChannel();
    const notebookIndex = new NotebookIndexImpl(channel, notebookState);
    const response = new NoteServerResponse(serverNotebookState.notebookState());
    notebookIndex.response(response.toObject());
    const inputs = notebookIndex.print()().inputs()();
    const notebook = inputs['notebook'] as RenderNode;
    expect(notebook.componentView()).toEqual(RegisteredComponents.NOTEBOOK_VIEW);
  });

  it('Should render report note after NOTE response', () => {
    const notebookId = 'notebookId';
    const id = new IdFakeImpl(notebookId);
    const mode = 'report-mode';
    const serverNotebookState = new ServerNotebookFakeWithMode(new ServerNotebookFakeImpl(id), mode);
    const notebookState = new WebSocketPayloadImpl(serverNotebookState.notebookState());
    const channel = new FakeChannel();
    const notebookIndex = new NotebookIndexImpl(channel, notebookState);
    const response = new NoteServerResponse(serverNotebookState.notebookState());
    notebookIndex.response(response.toObject());
    const inputs = notebookIndex.print()().inputs()();
    const notebook = inputs['notebook'] as RenderNode;
    expect(notebook.componentView()).toEqual(RegisteredComponents.REPORT_NOTEBOOK_VIEW);
  });

  it('Should not render default note after NOTE response if id does not match', () => {
    const notebookId = 'notebookId';
    const id = new IdFakeImpl(notebookId);
    const mode = 'default-mode';
    const serverNotebookState = new ServerNotebookFakeWithMode(new ServerNotebookFakeImpl(id), mode);
    const notebookState = new WebSocketPayloadImpl(serverNotebookState.notebookState());
    const channel = new FakeChannel();
    const notebookIndex = new NotebookIndexImpl(channel, notebookState);
    const wrongId = 'wrong-notebookId';
    const responseId = new IdFakeImpl(wrongId);
    const serverNotebookStateWithWrongId = new ServerNotebookFakeWithMode(new ServerNotebookFakeImpl(responseId ), mode);
    const response = new NoteServerResponse(serverNotebookStateWithWrongId.notebookState());
    notebookIndex.response(response.toObject());
    const inputs = notebookIndex.print()().inputs()();
    const notebook = inputs['notebook'] as RenderNode;
    expect(notebook.isStub()).toBe(true);
  });

  it('Should have report note after NOTE_UPDATED response', () => {
    const channel = new FakeChannel();
    const notebookId = 'notebookId';
    const id = new IdFakeImpl(notebookId);
    const defaultMode = 'default-mode';
    const serverNotebookStateWithDefaultMode = new ServerNotebookFakeWithMode(new ServerNotebookFakeImpl(id), defaultMode);
    const notebookStateWithDefaultMode = new WebSocketPayloadImpl(serverNotebookStateWithDefaultMode.notebookState());
    const notebookIndex = new NotebookIndexImpl(channel, notebookStateWithDefaultMode);
    const noteResponse = new NoteServerResponse(serverNotebookStateWithDefaultMode.notebookState());
    notebookIndex.response(noteResponse.toObject());
    const notebookRenderNodeInitially = notebookIndex.print()().inputs()()['notebook'] as RenderNode;
    const reportMode = 'report-mode';
    const serverNotebookStateWithReportMode = new ServerNotebookFakeWithMode(new ServerNotebookFakeImpl(id), reportMode);
    const noteUpdatedResponse = new NoteUpdatedServerResponse(serverNotebookStateWithReportMode.notebookState());
    notebookIndex.response(noteUpdatedResponse.toObject());
    const notebookRenderNodeAfterUpdate = notebookIndex.print()().inputs()()['notebook'] as RenderNode;
    expect(notebookRenderNodeInitially.componentView()).toEqual(RegisteredComponents.NOTEBOOK_VIEW);
    expect(notebookRenderNodeAfterUpdate.componentView()).toEqual(RegisteredComponents.REPORT_NOTEBOOK_VIEW);
  });

  it('Should have default note after NOTE_UPDATED response', () => {
    const channel = new FakeChannel();
    const notebookId = 'notebookId';
    const id = new IdFakeImpl(notebookId);
    const reportMode = 'report-mode';
    const serverNotebookStateWithReportMode = new ServerNotebookFakeWithMode(new ServerNotebookFakeImpl(id), reportMode);
    const notebookStateWithReportMode = new WebSocketPayloadImpl(serverNotebookStateWithReportMode.notebookState());
    const notebookIndex = new NotebookIndexImpl(channel, notebookStateWithReportMode);
    const noteResponse = new NoteServerResponse(serverNotebookStateWithReportMode.notebookState());
    notebookIndex.response(noteResponse.toObject());
    const notebookRenderNodeInitially = notebookIndex.print()().inputs()()['notebook'] as RenderNode;
    const defaultMode = 'default-mode';
    const serverNotebookStateWithDefaultMode = new ServerNotebookFakeWithMode(new ServerNotebookFakeImpl(id), defaultMode);
    const noteUpdatedResponse = new NoteUpdatedServerResponse(serverNotebookStateWithDefaultMode.notebookState());
    notebookIndex.response(noteUpdatedResponse.toObject());
    const notebookRenderNodeAfterUpdate = notebookIndex.print()().inputs()()['notebook'] as RenderNode;
    expect(notebookRenderNodeInitially.componentView()).toEqual(RegisteredComponents.REPORT_NOTEBOOK_VIEW);
    expect(notebookRenderNodeAfterUpdate.componentView()).toEqual(RegisteredComponents.NOTEBOOK_VIEW);
  });

  it('Should respond notebook if response noteId matches', () => {
    const notebookId = 'notebookId';
    const id = new IdFakeImpl(notebookId);
    const notebook = new NotebookFake(id);
    const notebookState = new WebSocketPayloadImpl(new ServerNotebookFakeImpl(id).notebookState());
    const channel = new FakeChannel();
    const notebookIndex = new NotebookIndexImpl(channel, notebookState, notebook);
    const response = {
      op:'',
      data:{
        noteId:notebookId,
      }
    };
    const notebookSpy = vi.spyOn(notebook, 'response');
    notebookIndex.response(response);
    expect(notebookSpy).toHaveBeenCalledExactlyOnceWith(response);
  });

  it('Should not respond notebook if response noteId does not match', () => {
    const notebookId = 'notebookId';
    const id = new IdFakeImpl(notebookId);
    const notebook = new NotebookFake(id);
    const notebookState = new WebSocketPayloadImpl(new ServerNotebookFakeImpl(id).notebookState());
    const channel = new FakeChannel();
    const notebookIndex = new NotebookIndexImpl(channel, notebookState, notebook);
    const wrongId = 'wrongId';
    const response = {
      op:'',
      data:{
        noteId:wrongId,
      }
    };
    const notebookSpy = vi.spyOn(notebook, 'response');
    notebookIndex.response(response);
    expect(notebookSpy).toHaveBeenCalledTimes(0);
  });
});
