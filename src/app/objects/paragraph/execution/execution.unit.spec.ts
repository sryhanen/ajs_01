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
import {Editor} from '../editor/editor';
import {Execution} from './execution';
import {ServerParagraphFakeImpl} from '../../../../test/fakes/server/paragraph/serverParagraphFakeImpl';
import {WebSocketPayloadImpl} from '../../webSocket/webSocketPayload/webSocketPayloadImpl';
import {EditorFake} from '../../../../test/fakes/app/paragraph/editor/editorFake';
import {ExecutionImpl} from './executionImpl';
import {ServerExecutionFakeImpl} from '../../../../test/fakes/server/execution/serverExecutionFakeImpl';
import {
  ServerExecutionFakeWithStatus
} from '../../../../test/fakes/server/execution/withStatus/serverExecutionFakeWithStatus';
import {
  ServerParagraphFakeWithExecution
} from '../../../../test/fakes/server/paragraph/withExecution/serverParagraphFakeWithExecution';
import {DateFakeImpl} from '../../../../test/fakes/server/date/dateFakeImpl';
import {
  ServerExecutionFakeWithDateStarted
} from '../../../../test/fakes/server/execution/withDateStarted/serverExecutionFakeWithDateStarted';
import {
  ServerExecutionFakeWithDateFinished
} from '../../../../test/fakes/server/execution/withDateFinished/serverExecutionFakeWithDateFinished';
import {
  ServerExecutionFakeWithUser
} from '../../../../test/fakes/server/execution/withUser/serverExecutionFakeWithUser';
import {
  ExecutionStatusServerResponse
} from '../../../../test/fakes/server/webSocketResponses/executionStatus/executionStatusServerResponse';

describe('Execution unit test', () => {
  let paragraphState:WebSocketPayload;
  let editor:Editor;
  let execution:Execution;

  it('Should have executionStatus', () => {
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    expect(execution.executionStatus().inputs()()['showLoader']).toBeDefined();
    expect(execution.executionStatus().inputs()()['statusText']).toBeDefined();
  });

  it('Should have statusText', () => {
    const status = 'READY';
    const executionState = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), status);
    const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    expect(execution.executionStatus().inputs()()['statusText']).toEqual(status);
  });

  it('Execution should not be ongoing if initial execution status is ready', () => {
    const executionState = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'READY');
    const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    expect(execution.executionIsOngoing()()).toBe(false);
  });

  it('Execution should not be ongoing initial execution status is finished', () => {
    const executionState = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'FINISHED');
    const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    expect(execution.executionIsOngoing()()).toBe(false);
  });

  it('Execution should be ongoing if initial execution status is pending', () => {
    const executionState = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'PENDING');
    const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    expect(execution.executionIsOngoing()()).toBe(true);
  });

  it('Execution should be ongoing if initial execution status is running', () => {
    const executionState = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'RUNNING');
    const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    expect(execution.executionIsOngoing()()).toBe(true);
  });

  it('ExecutionStatus should not show loader if initial execution status is ready', () => {
    const executionState = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'READY');
    const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    expect(execution.executionStatus().inputs()()['showLoader']).toBe(false);
  });

  it('ExecutionStatus should not show loader if initial execution status is finished', () => {
    const executionState = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'FINISHED');
    const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    expect(execution.executionStatus().inputs()()['showLoader']).toBe(false);
  });

  it('ExecutionStatus should show loader if initial execution status is pending', () => {
    const executionState = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'PENDING');
    const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    expect(execution.executionStatus().inputs()()['showLoader']).toBe(true);
  });

  it('ExecutionStatus should show loader if initial execution status is running', () => {
    const executionState = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'RUNNING');
    const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    expect(execution.executionStatus().inputs()()['showLoader']).toBe(true);
  });

  it('Should update timeInfoText on EXECUTION_STATUS response', () => {
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    const status = 'FINISHED';
    const user = 'user';
    const dateStarted = new DateFakeImpl(new Date(2026, 11, 3, 12, 0, 1).getTime());
    const dateFinished = new DateFakeImpl(new Date(2026, 11, 3, 12, 0, 2).getTime());
    const noteId = 'noteId';
    const paragraphId = 'paragraphId';
    const response = new ExecutionStatusServerResponse(status, user, dateStarted.toString(), dateFinished.toString(), noteId, paragraphId);
    execution.response(response.toObject());
    const expectedTimeInfoText = `Took a few seconds. Last updated by ${user} at December 03 2026, 12:00:02 PM`;
    expect(execution.executionStatus().inputs()()['timeInfoText']).toMatch(expectedTimeInfoText);
  });

  it('Should update statusText on EXECUTION_STATUS response', () => {
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    const status = 'FINISHED';
    const user = 'user';
    const dateStarted = new DateFakeImpl(new Date(2026, 11, 3, 12, 0, 1).getTime());
    const dateFinished = new DateFakeImpl(new Date(2026, 11, 3, 12, 0, 2).getTime());
    const noteId = 'noteId';
    const paragraphId = 'paragraphId';
    const response = new ExecutionStatusServerResponse(status, user, dateStarted.toString(), dateFinished.toString(), noteId, paragraphId);
    execution.response(response.toObject());
    expect(execution.executionStatus().inputs()()['statusText']).toMatch(status);
  });


  it('Should update showLoader on EXECUTION_STATUS response', () => {
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editor = new EditorFake();
    execution = new ExecutionImpl(paragraphState, editor);
    const status = 'RUNNING';
    const user = 'user';
    const dateStarted = new DateFakeImpl(new Date(2026, 11, 3, 12, 0, 1).getTime());
    const dateFinished = new DateFakeImpl(new Date(2026, 11, 3, 12, 0, 2).getTime());
    const noteId = 'noteId';
    const paragraphId = 'paragraphId';
    const response = new ExecutionStatusServerResponse(status, user, dateStarted.toString(), dateFinished.toString(), noteId, paragraphId);
    const loaderBeforeResponse = execution.executionStatus().inputs()()['showLoader'];
    execution.response(response.toObject());
    const loaderAfterResponse = execution.executionStatus().inputs()()['showLoader'];
    expect(loaderBeforeResponse).toBe(false);
    expect(loaderAfterResponse).toBe(true);
  });

  describe('Calculates time info text', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('Should calculate seconds elapsed', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 11, 3, 12, 0, 0));
      const date = new DateFakeImpl(new Date(2026, 11, 3, 12, 0, 1).getTime());
      const executionStateWithStatus = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'RUNNING');
      const executionStateWithDateStarted = new ServerExecutionFakeWithDateStarted(executionStateWithStatus, date.toString());
      const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionStateWithDateStarted);
      paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
      editor = new EditorFake();
      execution = new ExecutionImpl(paragraphState, editor);
      expect(execution.executionStatus().inputs()()['timeInfoText']).toMatch(/^started a few seconds ago$/i);
    });

    it('Should calculate minutes elapsed', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 11, 3, 12, 0, 0));
      const date = new DateFakeImpl(new Date(2026, 11, 3, 12, 1, 0).getTime());
      const executionStateWithStatus = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'RUNNING');
      const executionStateWithDateStarted = new ServerExecutionFakeWithDateStarted(executionStateWithStatus, date.toString());
      const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionStateWithDateStarted);
      paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
      editor = new EditorFake();
      execution = new ExecutionImpl(paragraphState, editor);
      expect(execution.executionStatus().inputs()()['timeInfoText']).toMatch(/^started a minute ago$/i);
    });

    it('Should calculate days elapsed', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 11, 3, 12, 0, 0));
      const date = new DateFakeImpl(new Date(2026, 11, 6, 12, 0, 0).getTime());
      const executionStateWithStatus = new ServerExecutionFakeWithStatus(new ServerExecutionFakeImpl(), 'RUNNING');
      const executionStateWithDateStarted = new ServerExecutionFakeWithDateStarted(executionStateWithStatus, date.toString());
      const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionStateWithDateStarted);
      paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
      editor = new EditorFake();
      execution = new ExecutionImpl(paragraphState, editor);
      expect(execution.executionStatus().inputs()()['timeInfoText']).toMatch(/^started 3 days ago$/i);
    });

    it('Should calculate seconds duration', () => {
      const dateStarted = new DateFakeImpl(new Date(2026, 11, 6, 12, 0, 0).getTime());
      const user = 'user';
      const executionStateWithUser = new ServerExecutionFakeWithUser(new ServerExecutionFakeImpl(), user);
      const executionStateWithStatus = new ServerExecutionFakeWithStatus(executionStateWithUser, 'READY');
      const executionStateWithDateStarted = new ServerExecutionFakeWithDateStarted(executionStateWithStatus, dateStarted.toString());
      const dateFinished = new DateFakeImpl(new Date(2026, 11, 6, 12, 0, 24).getTime());
      const executionStateWithDateFinished = new ServerExecutionFakeWithDateFinished(executionStateWithDateStarted, dateFinished.toString());
      const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionStateWithDateFinished);
      paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
      editor = new EditorFake();
      execution = new ExecutionImpl(paragraphState, editor);
      const expectedString = `Took a few seconds. Last updated by ${user} at December 06 2026, 12:00:24 PM`;
      expect(execution.executionStatus().inputs()()['timeInfoText']).toMatch(expectedString);
    });

    it('Should calculate minutes duration', () => {
      const dateStarted = new DateFakeImpl(new Date(2026, 11, 6, 12, 0, 0).getTime());
      const user = 'user';
      const executionStateWithUser = new ServerExecutionFakeWithUser(new ServerExecutionFakeImpl(), user);
      const executionStateWithStatus = new ServerExecutionFakeWithStatus(executionStateWithUser, 'READY');
      const executionStateWithDateStarted = new ServerExecutionFakeWithDateStarted(executionStateWithStatus, dateStarted.toString());
      const dateFinished = new DateFakeImpl(new Date(2026, 11, 6, 12, 16, 0).getTime());
      const executionStateWithDateFinished = new ServerExecutionFakeWithDateFinished(executionStateWithDateStarted, dateFinished.toString());
      const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionStateWithDateFinished);
      paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
      editor = new EditorFake();
      execution = new ExecutionImpl(paragraphState, editor);
      const expectedString = `Took 16 minutes. Last updated by ${user} at December 06 2026, 12:16:00 PM`;
      expect(execution.executionStatus().inputs()()['timeInfoText']).toMatch(expectedString);
    });

    it('Should calculate days duration', () => {
      const dateStarted = new DateFakeImpl(new Date(2026, 11, 6, 12, 0, 0).getTime());
      const user = 'user';
      const executionStateWithUser = new ServerExecutionFakeWithUser(new ServerExecutionFakeImpl(), user);
      const executionStateWithStatus = new ServerExecutionFakeWithStatus(executionStateWithUser, 'READY');
      const executionStateWithDateStarted = new ServerExecutionFakeWithDateStarted(executionStateWithStatus, dateStarted.toString());
      const dateFinished = new DateFakeImpl(new Date(2026, 11, 31, 12, 16, 0).getTime());
      const executionStateWithDateFinished = new ServerExecutionFakeWithDateFinished(executionStateWithDateStarted, dateFinished.toString());
      const paragraphWithExecution = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionStateWithDateFinished);
      paragraphState = new WebSocketPayloadImpl(paragraphWithExecution.paragraphState());
      editor = new EditorFake();
      execution = new ExecutionImpl(paragraphState, editor);
      const expectedString = `Took 25 days. Last updated by ${user} at December 31 2026, 12:16:00 PM`;
      expect(execution.executionStatus().inputs()()['timeInfoText']).toMatch(expectedString);
    });
  });

});
