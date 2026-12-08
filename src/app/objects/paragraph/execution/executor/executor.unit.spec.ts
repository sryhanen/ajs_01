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
import {Execution} from '../execution';
import {Requestable} from '../../../channel/requestable';
import {Executor} from './executor';
import {FakeChannel} from '../../../channel/fakeChannel';
import {ExecutionFake} from '../../../../../test/fakes/app/paragraph/execution/executionFake';
import {ExecutorImpl} from './executorImpl';
import {RegisteredComponents} from '../../../../ui/angular2+/componentRegistry/registeredComponents';
import {WebSocketPayload} from '../../../webSocket/webSocketPayload/webSocketPayload';
import {WebSocketPayloadImpl} from '../../../webSocket/webSocketPayload/webSocketPayloadImpl';
import {ServerParagraphFakeImpl} from '../../../../../test/fakes/server/paragraph/serverParagraphFakeImpl';
import {
  ServerExecutionFakeWithEnabled
} from '../../../../../test/fakes/server/execution/withEnabled/serverExecutionFakeWithEnabled';
import {ServerExecutionFakeImpl} from '../../../../../test/fakes/server/execution/serverExecutionFakeImpl';
import {
  ServerParagraphFakeWithExecution
} from '../../../../../test/fakes/server/paragraph/withExecution/serverParagraphFakeWithExecution';
import {request} from 'node:http';

describe('Executor', () => {
  let requestable: Requestable;
  let paragraphState:WebSocketPayload;
  let execution:Execution;
  let executor:Executor;

  it('Should have toggler', () => {
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    execution = new ExecutionFake();
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const toggler = executor.toggler();
    expect(toggler.inputs()()['isDisabled']).toBeDefined();
    expect(toggler.inputs()()['enableCallback']).toBeDefined();
    expect(toggler.inputs()()['disableCallback']).toBeDefined();
  });

  it('Toggler should be enabled', () => {
    requestable = new FakeChannel();
    const executionState = new ServerExecutionFakeWithEnabled(new ServerExecutionFakeImpl(), true);
    const paragraphWithExecutionState = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecutionState.paragraphState());
    execution = new ExecutionFake();
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const toggler = executor.toggler();
    expect(toggler.inputs()()['isDisabled']).toBe(false);
  });

  it('Toggler should be disabled', () => {
    requestable = new FakeChannel();
    const executionState = new ServerExecutionFakeWithEnabled(new ServerExecutionFakeImpl(), false);
    const paragraphWithExecutionState = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecutionState.paragraphState());
    execution = new ExecutionFake();
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const toggler = executor.toggler();
    expect(toggler.inputs()()['isDisabled']).toBe(true);
  });

  it('Toggler enableCallback should create request', () => {
    requestable = new FakeChannel();
    const executionState = new ServerExecutionFakeWithEnabled(new ServerExecutionFakeImpl(), false);
    const paragraphWithExecutionState = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecutionState.paragraphState());
    execution = new ExecutionFake();
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const toggler = executor.toggler();
    const requestSpy = vi.spyOn(requestable, 'request');
    (toggler.inputs()()['enableCallback'] as () => void)();
    const expectedRequest = {
      op:'EXECUTION_CONFIG',
      data:{
        enabled:true
      }
    };
    expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
  });

  it('Toggler disableCallback should disable execution', () => {
    requestable = new FakeChannel();
    const executionState = new ServerExecutionFakeWithEnabled(new ServerExecutionFakeImpl(), true);
    const paragraphWithExecutionState = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecutionState.paragraphState());
    execution = new ExecutionFake();
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const toggler = executor.toggler();
    const togglerDisabledBefore =toggler.inputs()()['isDisabled'];
    const startExecutionDisabledBefore = executor.executor()().inputs()()['disable'];
    (toggler.inputs()()['disableCallback'] as () => void)();
    const togglerDisabledAfter = toggler.inputs()()['isDisabled'];
    const startExecutionDisabledAfter = executor.executor()().inputs()()['disable'];
    expect(togglerDisabledBefore).toBe(false);
    expect(startExecutionDisabledBefore).toBe(false);
    expect(togglerDisabledAfter).toBe(true);
    expect(startExecutionDisabledAfter).toBe(true);
  });

  it('Toggler disableCallback should create request', () => {
    requestable = new FakeChannel();
    const executionState = new ServerExecutionFakeWithEnabled(new ServerExecutionFakeImpl(), false);
    const paragraphWithExecutionState = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecutionState.paragraphState());
    execution = new ExecutionFake();
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const toggler = executor.toggler();
    const requestSpy = vi.spyOn(requestable, 'request');
    (toggler.inputs()()['disableCallback'] as () => void)();
    const expectedRequest = {
      op:'EXECUTION_CONFIG',
      data:{
        enabled:false
      }
    };
    expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
  });

  it('Toggler enableCallback should enable execution', () => {
    requestable = new FakeChannel();
    const executionState = new ServerExecutionFakeWithEnabled(new ServerExecutionFakeImpl(), false);
    const paragraphWithExecutionState = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecutionState.paragraphState());
    execution = new ExecutionFake();
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const toggler = executor.toggler();
    const togglerDisabledBefore = toggler.inputs()()['isDisabled'];
    const startExecutionDisabledBefore = executor.executor()().inputs()()['disable'];
    (toggler.inputs()()['enableCallback'] as () => void)();
    const togglerDisabledAfter = toggler.inputs()()['isDisabled'];
    const startExecutionDisabledAfter = executor.executor()().inputs()()['disable'];
    expect(togglerDisabledBefore).toBe(true);
    expect(startExecutionDisabledBefore).toBe(true);
    expect(togglerDisabledAfter).toBe(false);
    expect(startExecutionDisabledAfter).toBe(false);
  });

  it('Should have START_EXECUTION_VIEW', () => {
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    execution = new ExecutionFake(false);
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const executorView = executor.executor()();
    expect(executorView.componentView()).toEqual(RegisteredComponents.START_EXECUTION_VIEW);
    expect(executorView.inputs()()['disable']).toBeDefined();
    expect(executorView.inputs()()['startExecutionCallback']).toBeDefined();
  });

  it('START_EXECUTION_VIEW should be disabled', () => {
    requestable = new FakeChannel();
    const executionState = new ServerExecutionFakeWithEnabled(new ServerExecutionFakeImpl(), false);
    const paragraphWithExecutionState = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecutionState.paragraphState());
    execution = new ExecutionFake();
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const executorView = executor.executor()();
    expect(executorView.componentView()).toEqual(RegisteredComponents.START_EXECUTION_VIEW);
    expect(executorView.inputs()()['disable']).toBe(true);
  });

  it('START_EXECUTION_VIEW should be enabled', () => {
    requestable = new FakeChannel();
    const executionState = new ServerExecutionFakeWithEnabled(new ServerExecutionFakeImpl(), true);
    const paragraphWithExecutionState = new ServerParagraphFakeWithExecution(new ServerParagraphFakeImpl(), executionState);
    paragraphState = new WebSocketPayloadImpl(paragraphWithExecutionState.paragraphState());
    execution = new ExecutionFake();
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const executorView = executor.executor()();
    expect(executorView.componentView()).toEqual(RegisteredComponents.START_EXECUTION_VIEW);
    expect(executorView.inputs()()['disable']).toBe(false);
  });

  it('Should have CANCEL_EXECUTION_VIEW', () => {
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    execution = new ExecutionFake(true);
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const executorView = executor.executor()();
    expect(executorView.componentView()).toEqual(RegisteredComponents.CANCEL_EXECUTION_VIEW);
    expect(executorView.inputs()()['cancelExecutionCallback']).toBeDefined();
  });

  it('startExecutionCallback should create request', () => {
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    execution = new ExecutionFake(false);
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const executorView = executor.executor()();
    const requestSpy = vi.spyOn(requestable, 'request');
    (executorView.inputs()()['startExecutionCallback'] as  () => void)();
    const expectedRequest = {
      op:'START_EXECUTION',
      data:{}
    };
    expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
  });

  it('cancelExecutionCallback should create request', () => {
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    execution = new ExecutionFake(true);
    executor = new ExecutorImpl(requestable, paragraphState, execution);
    const executorView = executor.executor()();
    const requestSpy = vi.spyOn(requestable, 'request');
    (executorView.inputs()()['cancelExecutionCallback'] as  () => void)();
    const expectedRequest = {
      op:'CANCEL_EXECUTION',
      data:{}
    };
    expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
  });
});
